const User = require('../models/User');
const Channel = require('../models/Channel');

module.exports = (bot) => {
    // دستورات ادمین
    bot.command('admin', async (ctx) => {
        const userId = ctx.from.id;
        
        // بررسی ادمین بودن
        if (userId.toString() !== process.env.ADMIN_ID) {
            return ctx.reply('❌ دسترسی denied.');
        }
        
        ctx.reply('👨‍💼 پنل مدیریت:', 
            require('../utils/keyboards').adminKeyboard()
        );
    });
    
    // آمار ربات
    bot.hears('📊 آمار ربات', async (ctx) => {
        if (ctx.from.id.toString() !== process.env.ADMIN_ID) return;
        
        try {
            const totalUsers = await User.countDocuments();
            const onlineUsers = await User.countDocuments({ isOnline: true });
            const chattingUsers = await User.countDocuments({ isChatting: true });
            const subscribedUsers = await User.countDocuments({ isSubscribed: true });
            
            const stats = `
📊 آمار ربات:

👥 کل کاربران: ${totalUsers}
🟢 کاربران آنلاین: ${onlineUsers}
💬 کاربران در حال چت: ${chattingUsers}
✅ کاربران عضو شده: ${subscribedUsers}

⏰ آخرین آپدیت: ${new Date().toLocaleString('fa-IR')}
            `;
            
            ctx.reply(stats);
        } catch (error) {
            console.error('Error getting stats:', error);
            ctx.reply('⚠️ خطایی در دریافت آمار رخ داد.');
        }
    });
    
    // ارسال پیام همگانی
    bot.hears('📢 ارسال پیام همگانی', async (ctx) => {
        if (ctx.from.id.toString() !== process.env.ADMIN_ID) return;
        
        ctx.reply('لطفا پیام همگانی را وارد کنید:');
        // ذخیره وضعیت برای دریافت پیام
        require('../utils/helpers').setAdminState(ctx.from.id, 'broadcast');
    });
    
    // تغییر کانال‌ها
    bot.hears('🔗 تغییر کانال‌ها', async (ctx) => {
        if (ctx.from.id.toString() !== process.env.ADMIN_ID) return;
        
        ctx.reply('لطفا یوزرنیم کانال‌ها را به فرمت زیر وارد کنید:\n@channel1 @channel2');
        require('../utils/helpers').setAdminState(ctx.from.id, 'change_channels');
    });
    
    // دریافت پیام‌های ادمین
    bot.on('text', async (ctx) => {
        if (ctx.from.id.toString() !== process.env.ADMIN_ID) return;
        
        const adminState = require('../utils/helpers').getAdminState(ctx.from.id);
        const text = ctx.message.text;
        
        if (adminState === 'broadcast') {
            await broadcastMessage(ctx, text);
            require('../utils/helpers').clearAdminState(ctx.from.id);
        } else if (adminState === 'change_channels') {
            await updateChannels(ctx, text);
            require('../utils/helpers').clearAdminState(ctx.from.id);
        }
    });
};

async function broadcastMessage(ctx, message) {
    try {
        ctx.reply('⏳ در حال ارسال پیام همگانی...');
        
        const users = await User.find({ isSubscribed: true });
        let successCount = 0;
        let failCount = 0;
        
        for (const user of users) {
            try {
                await ctx.telegram.sendMessage(user.userId, `📢 پیام همگانی:\n\n${message}`);
                successCount++;
                // تاخیر برای جلوگیری از محدودیت تلگرام
                await new Promise(resolve => setTimeout(resolve, 100));
            } catch (error) {
                failCount++;
            }
        }
        
        ctx.reply(`✅ ارسال پیام همگانی完成:\n\n✅ موفق: ${successCount}\n❌ ناموفق: ${failCount}`);
    } catch (error) {
        console.error('Error broadcasting:', error);
        ctx.reply('⚠️ خطایی در ارسال پیام همگانی رخ داد.');
    }
}

async function updateChannels(ctx, channelsText) {
    try {
        const channels = channelsText.split(' ').filter(channel => channel.startsWith('@'));
        
        // حذف کانال‌های قبلی
        await Channel.deleteMany({});
        
        // اضافه کردن کانال‌های جدید
        for (const channelUsername of channels) {
            await Channel.create({
                username: channelUsername,
                name: channelUsername.replace('@', ''),
                required: true
            });
        }
        
        ctx.reply(`✅ کانال‌ها با موفقیت بروزرسانی شدند:\n${channels.join('\n')}`);
    } catch (error) {
        console.error('Error updating channels:', error);
        ctx.reply('⚠️ خطایی در بروزرسانی کانال‌ها رخ داد.');
    }
}