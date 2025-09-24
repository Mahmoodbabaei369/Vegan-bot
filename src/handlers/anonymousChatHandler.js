const { Markup } = require('telegraf');
const User = require('../models/User');
const Chat = require('../models/Chat');
const { anonymousMenuKeyboard, mainMenuKeyboard } = require('../utils/keyboards');

// وضعیت چت‌های فعال
const activeChats = new Map();

module.exports = (bot) => {
  // منوی چت ناشناس
  bot.hears('🔗 به یک ناشناس وصلم کن', (ctx) => {
    ctx.reply('نوع جستجو را انتخاب کنید:', anonymousMenuKeyboard());
  });
  
  // جستجوی شانسی
  bot.hears('🎲 جستجوی شانسی', async (ctx) => {
    const userId = ctx.from.id;
    
    try {
      // بررسی آنلاین بودن کاربر
      const user = await User.findOne({ userId: userId, isOnline: true });
      if (!user) {
        return ctx.reply('⚠️ لطفا ابتدا آنلاین شوید.');
      }
      
      if (user.isChatting) {
        return ctx.reply('⚠️ شما در حال حاضر در چت هستید.');
      }
      
      ctx.reply('🔍 در حال جستجوی کاربر آنلاین...');
      
      // پیدا کردن پارتنر
      const partner = await User.findOne({
        userId: { $ne: userId },
        isOnline: true,
        isChatting: false,
        isSubscribed: true
      }).sort({ lastSeen: -1 });
      
      if (partner) {
        // ایجاد چت
        const chat = new Chat({
          user1: userId,
          user2: partner.userId
        });
        await chat.save();
        
        // آپدیت وضعیت کاربران
        await User.updateMany(
          { userId: { $in: [userId, partner.userId] } },
          { isChatting: true }
        );
        
        // ذخیره در حافظه
        activeChats.set(userId, partner.userId);
        activeChats.set(partner.userId, userId);
        
        ctx.reply('✅ اتصال برقرار شد! گفتگو شروع شد.', 
          Markup.keyboard([
            ['👤 نمایش پروفایل کاربر', '❌ قطع اتصال']
          ]).resize()
        );
        
        // اطلاع به کاربر مقابل
        bot.telegram.sendMessage(partner.userId, '✅ اتصال برقرار شد! گفتگو شروع شد.', 
          Markup.keyboard([
            ['👤 نمایش پروفایل کاربر', '❌ قطع اتصال']
          ]).resize()
        );
      } else {
        ctx.reply('⚠️ کاربر آنلاینی یافت نشد. لطفا稍后再试.');
      }
    } catch (error) {
      console.error('Error in random search:', error);
      ctx.reply('⚠️ خطایی در جستجو رخ داد.');
    }
  });
  
  // نمایش پروفایل در حین چت
  bot.hears('👤 نمایش پروفایل کاربر', async (ctx) => {
    const userId = ctx.from.id;
    const partnerId = activeChats.get(userId);
    
    if (!partnerId) {
      return ctx.reply('⚠️ چت فعالی پیدا نشد.');
    }
    
    try {
      const partner = await User.findOne({ userId: partnerId });
      if (partner) {
        let profileText = `👤 پروفایل کاربر:\n\n`;
        profileText += `نام: ${partner.firstName || 'نامشخص'}\n`;
        profileText += `جنسیت: ${partner.gender === 'male' ? 'مرد' : partner.gender === 'female' ? 'زن' : 'نامشخص'}\n`;
        profileText += `سن: ${partner.age || 'نامشخص'}\n`;
        profileText += `استان: ${partner.province || 'نامشخص'}\n`;
        profileText += `شهر: ${partner.city || 'نامشخص'}\n`;
        
        if (partner.photo) {
          await ctx.replyWithPhoto(partner.photo, { caption: profileText });
        } else {
          await ctx.reply(profileText);
        }
      }
    } catch (error) {
      console.error('Error showing profile:', error);
      ctx.reply('⚠️ خطایی در نمایش پروفایل رخ داد.');
    }
  });
  
  // قطع اتصال
  bot.hears('❌ قطع اتصال', async (ctx) => {
    const userId = ctx.from.id;
    const partnerId = activeChats.get(userId);
    
    if (!partnerId) {
      return ctx.reply('⚠️ چت فعالی پیدا نشد.');
    }
    
    ctx.reply('آیا مطمئنید می‌خواهید چت را قطع کنید؟', 
      Markup.keyboard([
        ['🔙 ادامه چت', '⏹️ اتمام چت']
      ]).resize()
    );
  });
  
  // اتمام چت
  bot.hears('⏹️ اتمام چت', async (ctx) => {
    const userId = ctx.from.id;
    const partnerId = activeChats.get(userId);
    
    if (partnerId) {
      // آپدیت وضعیت چت
      await Chat.findOneAndUpdate(
        { 
          $or: [
            { user1: userId, user2: partnerId, status: 'active' },
            { user1: partnerId, user2: userId, status: 'active' }
          ]
        },
        { 
          status: 'ended',
          endedAt: new Date()
        }
      );
      
      // آپدیت وضعیت کاربران
      await User.updateMany(
        { userId: { $in: [userId, partnerId] } },
        { isChatting: false }
      );
      
      // حذف از حافظه
      activeChats.delete(userId);
      activeChats.delete(partnerId);
      
      ctx.reply(`✅ چت شما با کاربر ${partnerId} قطع شد.`, mainMenuKeyboard());
      
      // اطلاع به کاربر مقابل
      bot.telegram.sendMessage(partnerId, `✅ چت شما با کاربر ${userId} قطع شد.`, mainMenuKeyboard());
    }
  });
  
  // ادامه چت
  bot.hears('🔙 ادامه چت', (ctx) => {
    ctx.reply('✅ چت ادامه پیدا می‌کند...');
  });
  
  // هندلر پیام‌های معمولی در حالت چت
  bot.on('text', async (ctx) => {
    const userId = ctx.from.id;
    const partnerId = activeChats.get(userId);
    
    if (partnerId && ctx.message.text !== '❌ قطع اتصال' && ctx.message.text !== '👤 نمایش پروفایل کاربر') {
      try {
        // ارسال پیام به پارتنر
        await bot.telegram.sendMessage(partnerId, `👤 کاربر: ${ctx.message.text}`);
        
        // ذخیره پیام در دیتابیس
        await Chat.findOneAndUpdate(
          { 
            $or: [
              { user1: userId, user2: partnerId, status: 'active' },
              { user1: partnerId, user2: userId, status: 'active' }
            ]
          },
          { 
            $push: {
              messages: {
                from: userId,
                text: ctx.message.text,
                timestamp: new Date()
              }
            }
          }
        );
      } catch (error) {
        console.error('Error sending message:', error);
        ctx.reply('⚠️ خطایی در ارسال پیام رخ داد.');
      }
    }
  });
};