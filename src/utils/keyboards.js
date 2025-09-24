const { Markup } = require('telegraf');
const Channel = require('../models/Channel');

// کیبورد عضویت در کانال
const subscriptionKeyboard = async () => {
    const Channel = require('../models/Channel');
    const channels = await Channel.find({ required: true });
    
    const buttons = channels.map(channel => [
        Markup.button.url(`کانال ${channel.name}`, `https://t.me/${channel.username}`)
    ]);
    
    buttons.push([Markup.button.callback('✅ بررسی عضویت و فعالسازی', 'check_subscription')]);
    
    return Markup.inlineKeyboard(buttons);
};

// منوی اصلی
const mainMenuKeyboard = () => {
    return Markup.keyboard([
        ['🔗 به یک ناشناس وصلم کن', '📍 افراد نزدیک'],
        ['🔍 جستجوی کاربران', 'ℹ️ راهنما'],
        ['👤 پروفایل', '🪙 سکه', '📢 معرفی']
    ]).resize();
};

// منوی چت ناشناس
const anonymousMenuKeyboard = () => {
    return Markup.keyboard([
        ['🎲 جستجوی شانسی', '👩 جستجوی دختر', '👨 جستجوی پسر'],
        ['🔙 بازگشت به منوی اصلی']
    ]).resize();
};

// منوی افراد نزدیک
const nearbyMenuKeyboard = () => {
    return Markup.keyboard([
        ['👩 فقط دخترها', '👨 فقط پسرها'],
        ['👥 همه رو نشون بده', '🔙 بازگشت']
    ]).resize();
};

// منوی جستجو
const searchMenuKeyboard = () => {
    return Markup.keyboard([
        ['🏙️ هم استانی ها', '🎂 هم سن ها'],
        ['🔎 جستجوی پیشرفته', '🆕 کاربران جدید'],
        ['💬 بدون چت ها', '🔙 بازگشت']
    ]).resize();
};

// منوی پروفایل
const profileMenuKeyboard = () => {
    return Markup.keyboard([
        ['✏️ تغییر نام', '🏙️ تغییر استان', '🏘️ تغییر شهر'],
        ['🚻 تغییر جنسیت', '🎂 تغییر سن', '🖼️ تغییر عکس'],
        ['📍 تغییر موقعیت مکانی', '🔙 بازگشت']
    ]).resize();
};

// منوی ادمین
const adminKeyboard = () => {
    return Markup.keyboard([
        ['📊 آمار ربات', '📢 ارسال پیام همگانی'],
        ['🔗 تغییر کانال‌ها', '🔄 ربات رو ریستارت کن'],
        ['🔙 بازگشت به منوی اصلی']
    ]).resize();
};

// کیبورد تایید/لغو
const confirmKeyboard = () => {
    return Markup.keyboard([
        ['✅ تایید', '❌ لغو']
    ]).resize();
};

// کیبورد بله/خیر
const yesNoKeyboard = () => {
    return Markup.keyboard([
        ['✅ بله', '❌ خیر']
    ]).resize();
};

// کیبورد جنسیت
const genderKeyboard = () => {
    return Markup.keyboard([
        ['👨 مرد', '👩 زن'],
        ['🔙 بازگشت']
    ]).resize();
};

module.exports = {
    subscriptionKeyboard,
    mainMenuKeyboard,
    anonymousMenuKeyboard,
    nearbyMenuKeyboard,
    searchMenuKeyboard,
    profileMenuKeyboard,
    adminKeyboard,
    confirmKeyboard,
    yesNoKeyboard,
    genderKeyboard
};