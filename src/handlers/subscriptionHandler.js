const { Markup } = require('telegraf');
const User = require('../models/User');
const Channel = require('../models/Channel');
const { subscriptionKeyboard, mainMenuKeyboard } = require('../utils/keyboards');

module.exports = (bot) => {
  // بررسی عضویت
  bot.action('check_subscription', async (ctx) => {
    try {
      const userId = ctx.from.id;
      const channels = await Channel.find({ required: true });
      
      let allSubscribed = true;
      const checkResults = [];
      
      for (const channel of channels) {
        try {
          const member = await ctx.telegram.getChatMember(channel.username, userId);
          const isSubscribed = member.status !== 'left' && member.status !== 'kicked';
          checkResults.push({ channel: channel.name, subscribed: isSubscribed });
          
          if (!isSubscribed) allSubscribed = false;
        } catch (error) {
          console.error(`Error checking channel ${channel.username}:`, error);
          allSubscribed = false;
        }
      }
      
      if (allSubscribed) {
        await User.findOneAndUpdate(
          { userId: userId },
          { isSubscribed: true }
        );
        
        await ctx.editMessageText('✅ عضویت شما تایید شد!');
        ctx.reply('🎉 اکنون می‌توانید از تمام امکانات ربات استفاده کنید:', mainMenuKeyboard());
      } else {
        let message = '❌ هنوز در برخی کانال‌ها عضو نشده‌اید:\n\n';
        checkResults.forEach(result => {
          message += `${result.channel}: ${result.subscribed ? '✅' : '❌'}\n`;
        });
        
        await ctx.editMessageText(message + '\nلطفا در کانال‌ها عضو شوید و دوباره بررسی کنید.');
      }
    } catch (error) {
      console.error('Error in subscription check:', error);
      ctx.answerCbQuery('⚠️ خطایی در بررسی عضویت رخ داد.');
    }
  });
};