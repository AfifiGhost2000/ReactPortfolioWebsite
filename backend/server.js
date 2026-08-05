const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();

// CORS configuration - Allow all origins in development
const corsOptions = {
  origin: true, // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposedHeaders: ['Content-Length', 'Content-Type'],
  preflightContinue: false,
  optionsSuccessStatus: 204
};

// Apply CORS middleware before other middleware
app.use(cors(corsOptions));

// Logging middleware for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - Origin: ${req.headers.origin}`);
  next();
});

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('MongoDB connected successfully');
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
  console.error('Please make sure MongoDB is running and the connection string is correct');
});

// Models
const Subscriber = require('./models/Subscriber');
const Contact = require('./models/Contact');

// Routes
app.use('/api/subscribe', require('./routes/subscribe'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/articles', require('./routes/articles'));
app.use('/api/books', require('./routes/books'));

// Scheduled job to check for new articles
const { checkAndNotifyNewArticles } = require('./utils/scheduler');

// Check for new articles every 6 hours (21600000 ms)
const CHECK_INTERVAL = process.env.ARTICLE_CHECK_INTERVAL || 6 * 60 * 60 * 1000; // Default: 6 hours

// Run immediately on startup (optional - comment out if you don't want this)
// checkAndNotifyNewArticles();

// Then run on schedule
setInterval(() => {
  checkAndNotifyNewArticles();
}, CHECK_INTERVAL);

console.log(`Article check scheduled to run every ${CHECK_INTERVAL / 1000 / 60} minutes`);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});