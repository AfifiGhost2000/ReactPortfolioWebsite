const fetch = require('node-fetch');
const { sendArticleNotification } = require('./emailService');
const Article = require('../models/Article');
const Subscriber = require('../models/Subscriber');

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

// Check for new articles and send notifications
const checkAndNotifyNewArticles = async () => {
  try {
    console.log('Checking for new articles...');
    
    const response = await fetch(MEDIUM_RSS_URL);
    const data = await response.json();
    
    if (!data.items || !Array.isArray(data.items)) {
      console.error('Invalid RSS feed response');
      return { success: false, error: 'Invalid RSS feed response' };
    }

    const articles = data.items.map((item) => ({
      ...item,
      slug: generateSlug(item.title) || item.guid.split('/').pop(),
    }));

    const activeSubscribers = await Subscriber.find({ isActive: true });
    
    if (activeSubscribers.length === 0) {
      console.log('No active subscribers');
      return { success: true, newArticles: 0, message: 'No active subscribers' };
    }

    let newArticlesCount = 0;

    for (const article of articles) {
      // Check if article was already notified
      const existingArticle = await Article.findOne({ guid: article.guid });
      
      if (!existingArticle) {
        // New article found
        newArticlesCount++;
        console.log(`New article found: ${article.title}`);
        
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
        
        console.log(`Notified ${successCount} out of ${activeSubscribers.length} subscribers about: ${article.title}`);
      }
    }

    if (newArticlesCount === 0) {
      console.log('No new articles found');
    }

    return { 
      success: true, 
      newArticles: newArticlesCount,
      message: newArticlesCount > 0 
        ? `Found ${newArticlesCount} new article(s) and sent notifications`
        : 'No new articles found'
    };
  } catch (error) {
    console.error('Error checking for new articles:', error);
    return { 
      success: false, 
      error: error.message 
    };
  }
};

module.exports = {
  checkAndNotifyNewArticles
};

