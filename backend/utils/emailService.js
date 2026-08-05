const nodemailer = require('nodemailer');

// Create reusable transporter object using SMTP transport
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Strip HTML tags and get plain text preview
const stripHtml = (html) => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .trim();
};

// Get preview text (first N characters)
const getPreview = (content, maxLength = 300) => {
  const text = stripHtml(content);
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Send article notification email
const sendArticleNotification = async (subscriberEmail, article, websiteUrl) => {
  try {
    const transporter = createTransporter();
    
    const articleUrl = `${websiteUrl}/articles/${article.slug}`;
    const preview = getPreview(article.description || article.content, 300);
    const formattedDate = new Date(article.pubDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME || 'Your Portfolio'}" <${process.env.EMAIL_USER}>`,
      to: subscriberEmail,
      subject: `New Article: ${article.title}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f4f4f4;
            }
            .container {
              background-color: #ffffff;
              border-radius: 8px;
              padding: 30px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            h1 {
              color: #2c3e50;
              margin-top: 0;
              font-size: 24px;
            }
            .date {
              color: #7f8c8d;
              font-size: 14px;
              margin-bottom: 20px;
            }
            .preview {
              color: #555;
              font-size: 16px;
              line-height: 1.8;
              margin: 20px 0;
              padding: 15px;
              background-color: #f8f9fa;
              border-left: 4px solid #3498db;
              border-radius: 4px;
            }
            .button {
              display: inline-block;
              padding: 12px 30px;
              background-color: #3498db;
              color: #ffffff;
              text-decoration: none;
              border-radius: 5px;
              font-weight: 600;
              margin: 20px 0;
              transition: background-color 0.3s;
            }
            .button:hover {
              background-color: #2980b9;
            }
            .footer {
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e0e0e0;
              font-size: 12px;
              color: #95a5a6;
            }
            .unsubscribe {
              margin-top: 20px;
              font-size: 12px;
              color: #95a5a6;
            }
            .unsubscribe a {
              color: #3498db;
              text-decoration: none;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>${article.title}</h1>
            <div class="date">Published on ${formattedDate}</div>
            
            <div class="preview">
              ${preview}
            </div>
            
            <a href="${articleUrl}" class="button">Read More</a>
            
            <div class="footer">
              <p>You're receiving this email because you subscribed to article notifications.</p>
              <div class="unsubscribe">
                <a href="${websiteUrl}/unsubscribe?email=${encodeURIComponent(subscriberEmail)}">Unsubscribe</a>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
New Article: ${article.title}

Published on ${formattedDate}

${preview}

Read the full article: ${articleUrl}

---
You're receiving this email because you subscribed to article notifications.
      `.trim()
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${subscriberEmail}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Error sending email to ${subscriberEmail}:`, error);
    throw error;
  }
};

// Send welcome email after subscription
const sendWelcomeEmail = async (subscriberEmail, websiteUrl) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME || 'Your Portfolio'}" <${process.env.EMAIL_USER}>`,
      to: subscriberEmail,
      subject: 'Welcome! You\'re subscribed to article notifications',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background-color: #ffffff;
              border-radius: 8px;
              padding: 30px;
            }
            h1 {
              color: #2c3e50;
            }
            .button {
              display: inline-block;
              padding: 12px 30px;
              background-color: #3498db;
              color: #ffffff;
              text-decoration: none;
              border-radius: 5px;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Thanks for subscribing!</h1>
            <p>You'll now receive email notifications whenever I publish a new article.</p>
            <a href="${websiteUrl}" class="button">Visit My Website</a>
            <p style="margin-top: 30px; font-size: 12px; color: #95a5a6;">
              You can unsubscribe at any time by clicking the link in any notification email.
            </p>
          </div>
        </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${subscriberEmail}`);
  } catch (error) {
    console.error(`Error sending welcome email to ${subscriberEmail}:`, error);
    // Don't throw - welcome email failure shouldn't break subscription
  }
};

module.exports = {
  sendArticleNotification,
  sendWelcomeEmail
};

