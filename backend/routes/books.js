const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const upload = require('../utils/upload');

// GET all books
router.get('/', async (req, res) => {
  try {
    const books = await Book.find().sort({ dateRead: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET a single book by ID
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findOne({ id: parseInt(req.params.id) });
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create a new book (with optional image upload)
router.post('/', upload.single('coverImg'), async (req, res) => {
  try {
    const { id, title, author, rating, dateRead, comment } = req.body;
    
    // Handle image upload
    let coverImgUrl = '';
    if (req.file) {
      // Construct the URL to access the uploaded image
      coverImgUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.coverImg) {
      // If coverImg is provided as a URL string (for external images)
      coverImgUrl = req.body.coverImg;
    } else {
      return res.status(400).json({ error: 'Cover image is required' });
    }

    const book = new Book({
      id: parseInt(id),
      title,
      author,
      coverImg: coverImgUrl,
      rating: rating ? parseFloat(rating) : null,
      dateRead: dateRead ? new Date(dateRead) : new Date(),
      comment: comment || ''
    });

    const savedBook = await book.save();
    res.status(201).json(savedBook);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: 'Book with this ID already exists' });
    } else {
      res.status(400).json({ error: error.message });
    }
  }
});

// PUT update a book
router.put('/:id', upload.single('coverImg'), async (req, res) => {
  try {
    const { title, author, rating, dateRead, comment } = req.body;
    const book = await Book.findOne({ id: parseInt(req.params.id) });
    
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    // Update fields
    if (title) book.title = title;
    if (author) book.author = author;
    if (rating !== undefined) book.rating = rating ? parseFloat(rating) : null;
    if (dateRead) book.dateRead = new Date(dateRead);
    if (comment !== undefined) book.comment = comment;

    // Handle image upload if new file is provided
    if (req.file) {
      book.coverImg = `/uploads/${req.file.filename}`;
    } else if (req.body.coverImg) {
      book.coverImg = req.body.coverImg;
    }

    const updatedBook = await book.save();
    res.json(updatedBook);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE a book
router.delete('/:id', async (req, res) => {
  try {
    const book = await Book.findOneAndDelete({ id: parseInt(req.params.id) });
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

