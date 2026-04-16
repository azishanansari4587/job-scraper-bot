const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Zis4587860@',
    name: process.env.DB_NAME || 'job_bot_db',
  },
  api: {
    port: parseInt(process.env.API_PORT || '3000'),
  },
  scheduler: {
    cron: process.env.CRON_SCHEDULE || '0 9 * * *',
  },
  scraper: {
    headless: process.env.SCRAPER_HEADLESS === 'true',
    defaultKeyword: process.env.DEFAULT_KEYWORD || 'Node.js',
    defaultLocation: process.env.DEFAULT_LOCATION || 'Remote',
  },
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    to: process.env.EMAIL_TO || '',
  },
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    chatId: process.env.TELEGRAM_CHAT_ID || '',
  },
  ollama: {
    apiKey: process.env.OLLAMA_API_KEY || 'bc0dc0b473534b5dae739351ef74e1bc.Jw0jXzRbmW1GnDfAaVUsK7ag',
    baseUrl: process.env.OLLAMA_BASE_URL || 'https://api.ollama.ai/v1',
    model: process.env.OLLAMA_MODEL || 'llama2',
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
  }
};
