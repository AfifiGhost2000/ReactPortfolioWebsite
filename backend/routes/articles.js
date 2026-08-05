const express = require('express');
const fetch = require('node-fetch');
const router = express.Router();
const Article = require('../models/Article');
const Subscriber = require('../models/Subscriber');
const { sendArticleNotification } = require('../utils/emailService');

const MEDIUM_RSS_URL = 'https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/@abdulrahmanafifi33';
const WEBSITE_URL = process.env.WEBSITE_URL || 'http://localhost:5173';

// Generate slug from title
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/gi, '')
    .replace(/\s+/g, '-')
    .slice(0, 50);
};

// Fetch articles from Medium RSS
const fetchArticles = async () => {
  try {
    const response = await fetch(MEDIUM_RSS_URL);
    const data = await response.json();
    
    if (!data.items || !Array.isArray(data.items)) {
      throw new Error('Invalid RSS feed response');
    }

    return data.items.map((item) => ({
      ...item,
      slug: generateSlug(item.title) || item.guid.split('/').pop(),
    }));
  } catch (error) {
    console.error('Error fetching articles:', error);
    throw error;
  }
};

// Check for new articles and send notifications
router.post('/check-new', async (req, res) => {
  try {
    const articles = await fetchArticles();
    const activeSubscribers = await Subscriber.find({ isActive: true });
    
    if (activeSubscribers.length === 0) {
      return res.json({ 
        success: true, 
        message: 'No active subscribers', 
        newArticles: 0 
      });
    }

    let newArticlesCount = 0;
    const notifications = [];

    for (const article of articles) {
      // Check if article was already notified
      const existingArticle = await Article.findOne({ guid: article.guid });
      
      if (!existingArticle) {
        // New article found
        newArticlesCount++;
        
        // Save article to database
        const newArticle = new Article({
          guid: article.guid,
          title: article.title,
          slug: article.slug,
          pubDate: new Date(article.pubDate),
          notifiedAt: new Date()
        });
        await newArticle.save();

        // Send notifications to all active subscribers
        const emailPromises = activeSubscribers.map(subscriber => 
          sendArticleNotification(subscriber.email, article, WEBSITE_URL)
            .catch(error => {
              console.error(`Failed to notify ${subscriber.email}:`, error);
              return { success: false, email: subscriber.email, error: error.message };
            })
        );

        const results = await Promise.allSettled(emailPromises);
        const successCount = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
        
        notifications.push({
          article: article.title,
          slug: article.slug,
          subscribersNotified: successCount,
          totalSubscribers: activeSubscribers.length
        });
      }
    }

    res.json({
      success: true,
      newArticles: newArticlesCount,
      notifications: notifications,
      message: newArticlesCount > 0 
        ? `Found ${newArticlesCount} new article(s) and sent notifications`
        : 'No new articles found'
    });
  } catch (error) {
    console.error('Error checking for new articles:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to check for new articles', 
      error: error.message 
    });
  }
});

// Get all articles (for admin/testing)
router.get('/', async (req, res) => {
  try {
    const articles = await Article.find().sort({ pubDate: -1 });
    res.json({ success: true, articles });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch articles' 
    });
  }
});

module.exports = router;

