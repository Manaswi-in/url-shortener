const express = require('express');
const router = express.Router();

const Url = require('../models/Url');
const { client } = require('../config/redis');

//@routes   GET /:code
//@desc     Redorect to long/original URL
router.get('/:code', async (req, res) => {
  const code = req.params.code;
  try {
    // 1. Try the cache first
    let cachedUrl = null;
    try {
      if (client.isReady) cachedUrl = await client.get(`url:${code}`);
    } catch (e) {
      console.error('Redis read failed:', e.message);
    }

    if (cachedUrl) {
      console.log('Cache HIT:', code);
      // still count the click, without making the user wait
      Url.updateOne({ urlCode: code }, { $inc: { clicks: 1 } })
        .catch((e) => console.error(e.message));
      return res.redirect(cachedUrl);
    }

    // 2. Cache miss: ask MongoDB and count the click
    console.log('Cache MISS:', code);
    const url = await Url.findOneAndUpdate(
      { urlCode: code },
      { $inc: { clicks: 1 } }
    );
    if (!url) return res.status(404).json('No url found');

    // 3. Save in cache for 1 hour
    try {
      if (client.isReady) {
        await client.set(`url:${code}`, url.longUrl, { EX: 3600 });
      }
    } catch (e) {
      console.error('Redis write failed:', e.message);
    }

    return res.redirect(url.longUrl);
  } catch (err) {
    console.error(err);
    res.status(500).json('Server error');
  }
});


module.exports = router;