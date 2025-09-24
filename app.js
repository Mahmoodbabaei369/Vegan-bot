require('dotenv').config();
const bot = require('./bot');
const { connectDB } = require('./src/config/database');

// اتصال به دیتابیس
connectDB();

// راه‌اندازی ربات با Polling (ساده‌ترین روش)
bot.launch().then(() => {
  console.log('🤖 ربات فارسی راه‌اندازی شد');
  console.log('📡 روش: Polling (نیاز به Webhook نیست)');
}).catch((error) => {
  console.error('❌ خطا در راه‌اندازی ربات:', error);
});

// مدیریت graceful shutdown
process.once('SIGINT', () => {
  console.log('🛑 shutting down...');
  bot.stop('SIGINT');
});

process.once('SIGTERM', () => {
  console.log('🛑 shutting down...');
  bot.stop('SIGTERM');
});



/*


require('dotenv').config();
const bot = require('./bot');
const { connectDB } = require('./src/config/database');

// اتصال به دیتابیس
connectDB();

// تنظیم Webhook برای localtunnel
const WEBHOOK_URL = 'https://major-lizards-sneeze.loca.lt';

bot.launch({
  webhook: {
    domain: WEBHOOK_URL,
    port: 3000
  }
}).then(() => {
  console.log('🤖 ربات فارسی با localtunnel راه‌اندازی شد');
  console.log('🌐 آدرس: ' + WEBHOOK_URL);
});

// مدیریت graceful shutdown
process.once('SIGINT', () => {
  console.log('🛑 shutting down...');
  bot.stop('SIGINT');
  process.exit();
});

process.once('SIGTERM', () => {
  console.log('🛑 shutting down...');
  bot.stop('SIGTERM');
  process.exit();
});


*/