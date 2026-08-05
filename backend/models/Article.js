const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  guid: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  slug: {
    type: String,
    required: true
  },
  pubDate: {
    type: Date,
    required: true
  },
  notifiedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Article', articleSchema);

