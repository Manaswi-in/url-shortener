const express = require('express');
const router = express.Router();

const Url = require('../models/Url');

//@routes   GET /:code
//@desc     Redorect to long/original URL
router.get('/:code', async (req, res) => {
    try {
    const url = await Url.findOneAndUpdate(
      { urlCode: req.params.code },
      { $inc: { clicks: 1 } }
    );

        if(url) {
            return res.redirect(url.longUrl);
        } else {
            return res.status(404).json({ msg: 'No url found for that code' });
        }
    } catch(err) {
        console.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
});




module.exports = router;