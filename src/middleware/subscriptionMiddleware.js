const Channel = require('../models/Channel');
const User = require('../models/User');

// بررسی عضویت کاربر در کانال‌ها
async function checkSubscription(userId, ctx) {
    try {
        const channels = await Channel.find({ required: true });
        
        if (channels.length === 0) {
            return true; // اگر کانالی تنظیم نشده، نیاز به بررسی نیست
        }
        
        for (const channel of channels) {
            try {
                const member = await ctx.telegram.getChatMember(channel.username, userId);
                if (member.status === 'left' || member.status === 'kicked') {
                    return false;
                }
            } catch (error) {
                console.error(`Error checking channel ${channel.username}:`, error);
                return false;
            }
        }
        
        // آپدیت وضعیت عضویت کاربر
        await User.findOneAndUpdate(
            { userId: userId },
            { isSubscribed: true }
        );
        
        return true;
    } catch (error) {
        console.error('Error in subscription check:', error);
        return false;
    }
}

// میدلور بررسی عضویت
const subscriptionMiddleware = async (ctx, next) => {
    // اگر کاربر از دستور /start استفاده کرده یا در حال بررسی عضویت است، عبور دهید
    if (ctx.message?.text === '/start' || ctx.callbackQuery?.data === 'check_subscription') {
        return next();
    }
    
    // اگر کاربر ادمین است، عبور دهید
    if (ctx.from.id.toString() === process.env.ADMIN_ID) {
        return next();
    }
    
    try {
        const user = await User.findOne({ userId: ctx.from.id });
        
        // اگر کاربر عضو شده است، عبور دهید
        if (user && user.isSubscribed) {
            return next();
        }
        
        // بررسی عضویت
        const isSubscribed = await checkSubscription(ctx.from.id, ctx);
        
        if (isSubscribed) {
            return next();
        } else {
            // نمایش پیام عضویت
            const channels = await Channel.find({ required: true });
            const buttons = channels.map(channel => 
                [{ text: `کانال ${channel.name}`, url: `https://t.me/${channel.username}` }]
            );
            
            buttons.push([{ text: '✅ بررسی عضویت و فعالسازی', callback_data: 'check_subscription' }]);
            
            if (ctx.message) {
                await ctx.reply(
                    '🔒 برای استفاده از این قابلیت باید در کانال‌های زیر عضو شوید:',
                    {
                        reply_markup: {
                            inline_keyboard: buttons
                        }
                    }
                );
            }
            return; // توقف اجرای سایر میدلورها
        }
    } catch (error) {
        console.error('Error in subscription middleware:', error);
        return next();
    }
};

module.exports = {
    checkSubscription,
    subscriptionMiddleware
};