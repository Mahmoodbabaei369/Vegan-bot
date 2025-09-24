const { Markup } = require('telegraf');
const User = require('../models/User');
const { mainMenuKeyboard } = require('../utils/keyboards');

module.exports = (bot) => {
  // منوی افراد نزدیک
  bot.hears('📍 افراد نزدیک', async (ctx) => {
    const userId = ctx.from.id;
    
    try {
      const user = await User.findOne({ userId: userId });
      
      if (!user || !user.location || user.location.coordinates[0] === 0) {
        return ctx.reply(
          '📍 انتظار نداری وقتی لوکیشنت رو نمیدونم به افراد نزدیک وصلت کنم!',
          Markup.keyboard([
            ['📍 ثبت موقعیت من']
          ]).resize()
        );
      }
      
      ctx.reply('👥 چه افرادی را نشان دهم؟', 
        Markup.keyboard([
          ['👩 فقط دخترها', '👨 فقط پسرها'],
          ['👥 همه رو نشون بده', '🔙 بازگشت']
        ]).resize()
      );
    } catch (error) {
      console.error('Error in nearby menu:', error);
      ctx.reply('⚠️ خطایی رخ داد.');
    }
  });
  
  // ثبت موقعیت
  bot.hears('📍 ثبت موقعیت من', (ctx) => {
    ctx.reply(
      '📍 لطفا جی پی اس گوشی خودتون رو روشن کنید و روی دکمه ارسال موقعیت مکانی کلیک کنید:',
      Markup.keyboard([
        Markup.button.locationRequest('📍 ارسال موقعیت مکانی')
      ]).resize()
    );
  });
  
  // دریافت موقعیت
  bot.on('location', async (ctx) => {
    const userId = ctx.from.id;
    const location = ctx.message.location;
    
    try {
      await User.findOneAndUpdate(
        { userId: userId },
        {
          location: {
            type: 'Point',
            coordinates: [location.longitude, location.latitude]
          }
        }
      );
      
      ctx.reply('✅ تغییر موقعیت مکانی با موفقیت انجام شد!', mainMenuKeyboard());
    } catch (error) {
      console.error('Error saving location:', error);
      ctx.reply('⚠️ خطایی در ثبت موقعیت رخ داد.');
    }
  });
  
  // نمایش افراد نزدیک
  bot.hears('👥 همه رو نشون بده', async (ctx) => {
    await showNearbyUsers(ctx, {});
  });
  
  bot.hears('👩 فقط دخترها', async (ctx) => {
    await showNearbyUsers(ctx, { gender: 'female' });
  });
  
  bot.hears('👨 فقط پسرها', async (ctx) => {
    await showNearbyUsers(ctx, { gender: 'male' });
  });
};

async function showNearbyUsers(ctx, filters) {
  const userId = ctx.from.id;
  
  try {
    const user = await User.findOne({ userId: userId });
    if (!user.location || user.location.coordinates[0] === 0) {
      return ctx.reply('⚠️ لطفا ابتدا موقعیت خود را ثبت کنید.');
    }
    
    const query = {
      userId: { $ne: userId },
      isOnline: true,
      isSubscribed: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: user.location.coordinates
          },
          $maxDistance: 10000 // 10 کیلومتر
        }
      }
    };
    
    if (filters.gender) {
      query.gender = filters.gender;
    }
    
    const nearbyUsers = await User.find(query).limit(20);
    
    if (nearbyUsers.length === 0) {
      return ctx.reply('⚠️ کاربری در نزدیکی شما یافت نشد.');
    }
    
    let message = '👥 افراد نزدیک به شما:\n\n';
    const buttons = [];
    
    nearbyUsers.forEach((nearbyUser, index) => {
      const distance = calculateDistance(
        user.location.coordinates[1], user.location.coordinates[0],
        nearbyUser.location.coordinates[1], nearbyUser.location.coordinates[0]
      );
      
      message += `${index + 1}. ${nearbyUser.firstName} (@${nearbyUser.username || 'بدون یوزرنیم'})\n`;
      message += `   📍 فاصله: ${distance.toFixed(1)} کیلومتر\n`;
      message += `   ⏰ آخرین بازدید: ${formatDate(nearbyUser.lastSeen)}\n\n`;
      
      buttons.push([Markup.button.callback(
        `👤 ${nearbyUser.firstName} (${distance.toFixed(1)}km)`, 
        `view_user_${nearbyUser.userId}`
      )]);
    });
    
    await ctx.reply(message, Markup.inlineKeyboard(buttons));
    
  } catch (error) {
    console.error('Error showing nearby users:', error);
    ctx.reply('⚠️ خطایی در نمایش افراد نزدیک رخ داد.');
  }
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // شعاع زمین در کیلومتر
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function formatDate(date) {
  return new Date(date).toLocaleString('fa-IR');
}