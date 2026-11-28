const dotenv = require('dotenv');
dotenv.config();

const llmProvider = (process.env.LLM_PROVIDER || 'gemini').trim().toLowerCase();

const config = {
  db: {
    host: process.env.DB_HOST || '',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD ?? '',
    name: process.env.DB_NAME || '',
  },
  api: {
    port: parseInt(process.env.API_PORT || '3000', 10),
  },
  clerk: {
    publishableKey: process.env.CLERK_PUBLISHABLE_KEY || '',
    secretKey: process.env.CLERK_SECRET_KEY || '',
  },
  scheduler: {
    cron: process.env.CRON_SCHEDULE || '0 */4 * * *',
    tzName: process.env.TZ_NAME || 'Asia/Dubai',
    ownerUserId: process.env.SYSTEM_OWNER_USER_ID || 'system',
  },
  scraper: {
    headless: process.env.SCRAPER_HEADLESS === 'true',
    defaultKeyword: process.env.DEFAULT_KEYWORD || 'Node.js Developer',
    defaultLocation: process.env.DEFAULT_LOCATION || 'Dubai, UAE',
    maxPages: parseInt(process.env.MAX_PAGES || '3', 10),
    maxAnalysisPerRun: parseInt(process.env.MAX_ANALYSIS_PER_RUN || '25', 10),
  },
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    to: process.env.EMAIL_TO || '',
  },
  mailer: {
    autoSend: process.env.AUTO_SEND === 'true',
    dryRun: process.env.DRY_RUN === 'true',
    minScore: parseInt(process.env.AUTO_SEND_MIN_SCORE || '70', 10),
    dailyCap: parseInt(process.env.DAILY_SEND_CAP || '15', 10),
  },
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    chatId: process.env.TELEGRAM_CHAT_ID || '',
  },
  llm: {
    provider: llmProvider,
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  },
  ollama: {
    apiKey: process.env.OLLAMA_API_KEY || '',
    baseUrl: process.env.OLLAMA_BASE_URL || 'https://api.ollama.ai/v1',
    model: process.env.OLLAMA_MODEL || 'llama3.1',
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
  },
};

/**
 * Validate required environment variables for startup.
 * Never logs secret values.
 */
function getMissingEnvVars(envObj = process.env, options = {}) {
  const { requireClerk = true, requireLlm = true } = options;
  const required = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];

  if (requireClerk) {
    required.push('CLERK_SECRET_KEY');
  }

  if (requireLlm) {
    const provider = (envObj.LLM_PROVIDER || 'gemini').trim().toLowerCase();
    if (provider === 'ollama') {
      required.push('OLLAMA_API_KEY');
    } else {
      required.push('GEMINI_API_KEY');
    }
  }

  return required.filter((key) => {
    const val = envObj[key];
    return val === undefined || String(val).trim() === '';
  });
}

function assertRequiredEnv(options = {}, envObj = process.env) {
  const missing = getMissingEnvVars(envObj, options);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`
    );
  }
}

module.exports = {
  ...config,
  getMissingEnvVars,
  assertRequiredEnv,
};
