const User = require('../models/User');

// میدلور به‌روزرسانی وضعیت کاربر
const userMiddleware = async (ctx, next) => {
    if (!ctx.from) return next();
    
    const userId = ctx.from.id;
    
    try {
        // به‌روزرسانی آخرین فعالیت کاربر
        await User.findOneAndUpdate(
            { userId: userId },
            {
                userId: userId,
                username: ctx.from.username,
                firstName: ctx.from.first_name,
                lastName: ctx.from.last_name,
                lastSeen: new Date(),
                isOnline: true
            },
            { upsert: true, new: true }
        );
        
        // آپدیت وضعیت آنلاین هر 5 دقیقه
        setTimeout(async () => {
            await User.findOneAndUpdate(
                { userId: userId },
                { isOnline: false }
            );
        }, 5 * 60 * 1000);
        
    } catch (error) {
        console.error('Error in user middleware:', error);
    }
    
    return next();
};

module.exports = { userMiddleware };