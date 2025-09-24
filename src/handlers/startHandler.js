const User = require('../models/User');
const { mainMenuKeyboard } = require('../utils/keyboards');

module.exports = (bot) => {
  bot.start(async (ctx) => {
    const userId = ctx.from.id;
    
    try {
      // ذخیره یا آپدیت کاربر
      await User.findOneAndUpdate(
        { userId: userId },
        {
          userId: userId,
          username: ctx.from.username,
          firstName: ctx.from.first_name,
          lastName: ctx.from.last_name,
          isOnline: true,
          lastSeen: new Date()
        },
        { upsert: true, new: true }
      );
      
      ctx.reply(
        `👋 سلام ${ctx.from.first_name}!\n\nبه ربات چت ناشناس فارسی خوش آمدید!`,
        mainMenuKeyboard()
      );
      
    } catch (error) {
      console.error('Error in start handler:', error);
      ctx.reply('⚠️ خطایی در ثبت اطلاعات رخ داد.');
    }
  });
};