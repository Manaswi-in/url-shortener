const mongoose = require('mongoose');

const UrlSchema = new mongoose.Schema({
    urlCode: String,
    longUrl: String,
    shortUrl: String,
    clicks: { type: Number, default: 0 },
    date: { type: String, default: Date.now }
});

module.exports = mongoose.model('Url', UrlSchema);