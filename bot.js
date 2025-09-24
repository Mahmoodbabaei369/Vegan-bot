const { Telegraf, session } = require('telegraf');
const bot = new Telegraf(process.env.BOT_TOKEN);

// ایمپورت میدلورها
const { subscriptionMiddleware } = require('./src/middleware/subscriptionMiddleware');
const { sessionMiddleware } = require('./src/middleware/sessionMiddleware');
const { userMiddleware } = require('./src/middleware/userMiddleware');

// استفاده از میدلورها
bot.use(sessionMiddleware);
bot.use(userMiddleware);
bot.use(subscriptionMiddleware);

// ایمپورت هندلرها
require('./src/handlers/startHandler')(bot);
require('./src/handlers/subscriptionHandler')(bot);
require('./src/handlers/menuHandler')(bot);
require('./src/handlers/anonymousChatHandler')(bot);
require('./src/handlers/nearbyHandler')(bot);
require('./src/handlers/searchHandler')(bot);
require('./src/handlers/profileHandler')(bot);
require('./src/handlers/adminHandler')(bot);

// هندلر خطا
bot.catch((err, ctx) => {
  console.error(`Error for ${ctx.updateType}:`, err);
  ctx.reply('⚠️ خطایی رخ داد. لطفا稍后再试.');
});

module.exports = bot;