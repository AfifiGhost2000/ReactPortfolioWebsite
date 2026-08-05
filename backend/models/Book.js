const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  author: {
    type: String,
    required: true
  },
  coverImg: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    required: false
  },
  dateRead: {
    type: Date,
    default: Date.now
  },
  comment: {
    type: String,
    required: false
  },

});

module.exports = mongoose.model('Book', bookSchema);

