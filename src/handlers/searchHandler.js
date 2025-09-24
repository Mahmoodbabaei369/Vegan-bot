const { Markup } = require('telegraf');
const User = require('../models/User');
const { mainMenuKeyboard } = require('../utils/keyboards');

module.exports = (bot) => {
  // منوی جستجو
  bot.hears('🔍 جستجوی کاربران', (ctx) => {
    ctx.reply('🔍 چه کسانی رو نشونت بدم؟', 
      Markup.keyboard([
        ['🏙️ هم استانی ها', '🎂 هم سن ها'],
        ['🔎 جستجوی پیشرفته', '🆕 کاربران جدید'],
        ['💬 بدون چت ها', '🔙 بازگشت']
      ]).resize()
    );
  });
  
  // هم استانی ها
  bot.hears('🏙️ هم استانی ها', async (ctx) => {
    const userId = ctx.from.id;
    
    try {
      const user = await User.findOne({ userId: userId });
      if (!user || !user.province) {
        return ctx.reply('⚠️ لطفا ابتدا استان خود را در پروفایل تنظیم کنید.');
      }
      
      ctx.reply(`👥 چه کسانی رو از استان ${user.province} بهت نشون بدم؟`, 
        Markup.keyboard([
          ['👩 فقط دخترها', '👨 فقط پسرها'],
          ['👥 همه رو نشون بده', '🔙 بازگشت']
        ]).resize()
      );
    } catch (error) {
      console.error('Error in province search:', error);
      ctx.reply('⚠️ خطایی رخ داد.');
    }
  });
  
  // نمایش لیست کاربران هم استانی
  bot.hears('👥 همه رو نشون بده', async (ctx) => {
    await showProvinceUsers(ctx, {});
  });
  
  // سایر هندلرهای جستجو...
};

async function showProvinceUsers(ctx, filters) {
  const userId = ctx.from.id;
  
  try {
    const user = await User.findOne({ userId: userId });
    if (!user.province) {
      return ctx.reply('⚠️ لطفا ابتدا استان خود را تنظیم کنید.');
    }
    
    const query = {
      userId: { $ne: userId },
      isSubscribed: true,
      province: user.province
    };
    
    if (filters.gender) {
      query.gender = filters.gender;
    }
    
    const users = await User.find(query).limit(50);
    
    if (users.length === 0) {
      return ctx.reply('⚠️ کاربری در استان شما یافت نشد.');
    }
    
    // نمایش لیست با پیجینیشن
    await showUsersList(ctx, users, 0, 'province');
  } catch (error) {
    console.error('Error showing province users:', error);
    ctx.reply('⚠️ خطایی در نمایش کاربران رخ داد.');
  }
}

// تابع نمایش لیست با پیجینیشن
async function showUsersList(ctx, users, page, type) {
  const pageSize = 5;
  const start = page * pageSize;
  const end = start + pageSize;
  const pageUsers = users.slice(start, end);
  
  if (pageUsers.length === 0) {
    return ctx.reply('⚠️ کاربری یافت نشد.');
  }
  
  let message = `👥 نتایج جستجو (صفحه ${page + 1}):\n\n`;
  const buttons = [];
  
  pageUsers.forEach((user, index) => {
    const globalIndex = start + index + 1;
    message += `${globalIndex}. ${user.firstName} (@${user.username || 'بدون یوزرنیم'})\n`;
    message += `   👤 جنسیت: ${user.gender === 'male' ? 'مرد' : 'زن'}\n`;
    message += `   🎂 سن: ${user.age || 'نامشخص'}\n`;
    message += `   📍 استان: ${user.province || 'نامشخص'}\n`;
    message += `   ⏰ آخرین بازدید: ${formatDate(user.lastSeen)}\n\n`;
    
    buttons.push([Markup.button.callback(
      `👤 ${user.firstName}`, 
      `view_user_${user.userId}`
    )]);
  });
  
  // دکمه‌های ناوبری
  const navButtons = [];
  if (page > 0) {
    navButtons.push(Markup.button.callback('◀️ صفحه قبل', `page_${type}_${page-1}`));
  }
  if (end < users.length) {
    navButtons.push(Markup.button.callback('▶️ صفحه بعد', `page_${type}_${page+1}`));
  }
  
  if (navButtons.length > 0) {
    buttons.push(navButtons);
  }
  
  buttons.push([Markup.button.callback('🔙 بازگشت', 'back_to_search')]);
  
  await ctx.reply(message, Markup.inlineKeyboard(buttons));
}

function formatDate(date) {
  return new Date(date).toLocaleString('fa-IR');
}