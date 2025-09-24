const { Markup } = require('telegraf');
const User = require('../models/User');

// وضعیت ویرایش کاربران
const editStates = new Map();

// تابع کمکی برای فرمت تاریخ
function formatDate(date) {
  if (!date) return 'نامشخص';
  return new Date(date).toLocaleDateString('fa-IR');
}

// تابع کمکی برای آپدیت کاربر
async function updateUserField(ctx, field, value) {
  try {
    await User.findOneAndUpdate(
      { userId: ctx.from.id },
      { [field]: value }
    );
    ctx.reply(`✅ ${field === 'gender' ? 'جنسیت' : field} با موفقیت به روز شد!`);
  } catch (error) {
    console.error(`Error updating ${field}:`, error);
    ctx.reply('⚠️ خطایی در به روزرسانی رخ داد.');
  }
}

module.exports = (bot) => {
  // نمایش پروفایل
  bot.hears('👤 پروفایل', async (ctx) => {
    const userId = ctx.from.id;
    
    try {
      const user = await User.findOne({ userId: userId });
      if (!user) {
        return ctx.reply('⚠️ کاربری یافت نشد.');
      }
      
      let profileText = `👤 پروفایل شما:\n\n`;
      profileText += `🆔 آیدی: ${user.userId}\n`;
      profileText += `👤 نام: ${user.firstName || 'تعیین نشده'}\n`;
      profileText += `🚻 جنسیت: ${user.gender === 'male' ? 'مرد' : user.gender === 'female' ? 'زن' : 'تعیین نشده'}\n`;
      profileText += `🎂 سن: ${user.age || 'تعیین نشده'}\n`;
      profileText += `🏙️ استان: ${user.province || 'تعیین نشده'}\n`;
      profileText += `🏘️ شهر: ${user.city || 'تعیین نشده'}\n`;
      profileText += `🪙 سکه: ${user.coins || 0}\n`;
      profileText += `⏰ آخرین بازدید: ${formatDate(user.lastSeen)}\n`;
      
      const keyboard = Markup.keyboard([
        ['✏️ تغییر نام', '🏙️ تغییر استان', '🏘️ تغییر شهر'],
        ['🚻 تغییر جنسیت', '🎂 تغییر سن', '🖼️ تغییر عکس'],
        ['📍 تغییر موقعیت مکانی', '🔙 بازگشت']
      ]).resize();
      
      if (user.photo) {
        await ctx.replyWithPhoto(user.photo, {
          caption: profileText,
          ...keyboard
        });
      } else {
        await ctx.reply(profileText, keyboard);
      }
      
    } catch (error) {
      console.error('Error showing profile:', error);
      ctx.reply('⚠️ خطایی در نمایش پروفایل رخ داد.');
    }
  });
  
  // تغییر نام
  bot.hears('✏️ تغییر نام', (ctx) => {
    editStates.set(ctx.from.id, { action: 'change_name' });
    ctx.reply('لطفا نام جدید خود را وارد کنید:');
  });
  
  // تغییر استان
  bot.hears('🏙️ تغییر استان', (ctx) => {
    editStates.set(ctx.from.id, { action: 'change_province' });
    ctx.reply('لطفا استان جدید خود را وارد کنید:');
  });
  
  // تغییر شهر
  bot.hears('🏘️ تغییر شهر', (ctx) => {
    editStates.set(ctx.from.id, { action: 'change_city' });
    ctx.reply('لطفا شهر جدید خود را وارد کنید:');
  });
  
  // تغییر جنسیت
  bot.hears('🚻 تغییر جنسیت', (ctx) => {
    ctx.reply('لطفا جنسیت خود را انتخاب کنید:', 
      Markup.keyboard([
        ['👨 مرد', '👩 زن'],
        ['🔙 بازگشت']
      ]).resize()
    );
  });
  
  bot.hears('👨 مرد', async (ctx) => {
    await updateUserField(ctx, 'gender', 'male');
  });
  
  bot.hears('👩 زن', async (ctx) => {
    await updateUserField(ctx, 'gender', 'female');
  });
  
  // تغییر سن
  bot.hears('🎂 تغییر سن', (ctx) => {
    editStates.set(ctx.from.id, { action: 'change_age' });
    ctx.reply('لطفا سن جدید خود را وارد کنید (بین 10 تا 100):');
  });
  
  // تغییر عکس
  bot.hears('🖼️ تغییر عکس', (ctx) => {
    editStates.set(ctx.from.id, { action: 'change_photo' });
    ctx.reply('لطفا عکس جدید خود را ارسال کنید:');
  });
  
  // تغییر موقعیت
  bot.hears('📍 تغییر موقعیت مکانی', (ctx) => {
    ctx.reply(
      'لطفا موقعیت مکانی جدید خود را ارسال کنید:',
      Markup.keyboard([
        Markup.button.locationRequest('📍 ارسال موقعیت مکانی')
      ]).resize()
    );
  });
  
  // دریافت عکس
  bot.on('photo', async (ctx) => {
    const userId = ctx.from.id;
    const state = editStates.get(userId);
    
    if (state && state.action === 'change_photo') {
      try {
        const photo = ctx.message.photo[ctx.message.photo.length - 1];
        const file = await ctx.telegram.getFile(photo.file_id);
        const photoUrl = `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${file.file_path}`;
        
        await User.findOneAndUpdate(
          { userId: userId },
          { photo: photoUrl }
        );
        
        editStates.delete(userId);
        ctx.reply('✅ عکس پروفایل با موفقیت تغییر کرد!');
      } catch (error) {
        console.error('Error updating photo:', error);
        ctx.reply('⚠️ خطایی در تغییر عکس رخ داد.');
      }
    }
  });
  
  // دریافت متن‌های ویرایش
  bot.on('text', async (ctx) => {
    const userId = ctx.from.id;
    const state = editStates.get(userId);
    const text = ctx.message.text;
    
    if (!state) return;
    
    try {
      switch (state.action) {
        case 'change_name':
          await User.findOneAndUpdate(
            { userId: userId },
            { firstName: text }
          );
          ctx.reply('✅ نام با موفقیت تغییر کرد!');
          break;
          
        case 'change_province':
          await User.findOneAndUpdate(
            { userId: userId },
            { province: text }
          );
          ctx.reply('✅ استان با موفقیت تغییر کرد!');
          break;
          
        case 'change_city':
          await User.findOneAndUpdate(
            { userId: userId },
            { city: text }
          );
          ctx.reply('✅ شهر با موفقیت تغییر کرد!');
          break;
          
        case 'change_age':
          const age = parseInt(text);
          if (age >= 10 && age <= 100) {
            await User.findOneAndUpdate(
              { userId: userId },
              { age: age }
            );
            ctx.reply('✅ سن با موفقیت تغییر کرد!');
          } else {
            ctx.reply('❌ سن باید بین 10 تا 100 باشد!');
          }
          break;
      }
      
      editStates.delete(userId);
    } catch (error) {
      console.error('Error updating user:', error);
      ctx.reply('⚠️ خطایی در به روزرسانی رخ داد.');
    }
  });
  
  // بازگشت به منوی اصلی
  bot.hears('🔙 بازگشت', (ctx) => {
    ctx.reply('منوی اصلی:', Markup.keyboard([
      ['👤 پروفایل', '💬 چت ناشناس'],
      ['🔍 جستجو', '🌐 کاربران نزدیک']
    ]).resize());
  });

  console.log('✅ Profile handler loaded');
};