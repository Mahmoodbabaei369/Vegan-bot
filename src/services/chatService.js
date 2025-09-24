const User = require('../models/User');
const Chat = require('../models/Chat');

class ChatService {
    // پیدا کردن پارتنر تصادفی
    async findRandomPartner(userId) {
        try {
            const partner = await User.findOne({
                userId: { $ne: userId },
                isOnline: true,
                isChatting: false,
                isSubscribed: true,
                gender: { $ne: 'unknown' } // افرادی که جنسیت مشخص کرده‌اند
            }).sort({ lastSeen: -1 });
            
            return partner;
        } catch (error) {
            console.error('Error finding random partner:', error);
            return null;
        }
    }
    
    // پیدا کردن پارتنر بر اساس جنسیت
    async findPartnerByGender(userId, gender) {
        try {
            const partner = await User.findOne({
                userId: { $ne: userId },
                isOnline: true,
                isChatting: false,
                isSubscribed: true,
                gender: gender
            }).sort({ lastSeen: -1 });
            
            return partner;
        } catch (error) {
            console.error('Error finding partner by gender:', error);
            return null;
        }
    }
    
    // شروع چت
    async startChat(user1, user2) {
        try {
            const chat = new Chat({
                user1: user1,
                user2: user2
            });
            
            await chat.save();
            
            // آپدیت وضعیت کاربران
            await User.updateMany(
                { userId: { $in: [user1, user2] } },
                { isChatting: true }
            );
            
            return chat;
        } catch (error) {
            console.error('Error starting chat:', error);
            return null;
        }
    }
    
    // پایان چت
    async endChat(user1, user2) {
        try {
            const chat = await Chat.findOneAndUpdate(
                {
                    $or: [
                        { user1: user1, user2: user2, status: 'active' },
                        { user1: user2, user2: user1, status: 'active' }
                    ]
                },
                {
                    status: 'ended',
                    endedAt: new Date()
                },
                { new: true }
            );
            
            if (chat) {
                await User.updateMany(
                    { userId: { $in: [user1, user2] } },
                    { isChatting: false }
                );
            }
            
            return chat;
        } catch (error) {
            console.error('Error ending chat:', error);
            return null;
        }
    }
    
    // ذخیره پیام در چت
    async saveMessage(chatId, fromUserId, text) {
        try {
            const chat = await Chat.findByIdAndUpdate(
                chatId,
                {
                    $push: {
                        messages: {
                            from: fromUserId,
                            text: text,
                            timestamp: new Date()
                        }
                    }
                },
                { new: true }
            );
            
            return chat;
        } catch (error) {
            console.error('Error saving message:', error);
            return null;
        }
    }
    
    // دریافت تاریخچه چت
    async getChatHistory(user1, user2) {
        try {
            const chat = await Chat.findOne({
                $or: [
                    { user1: user1, user2: user2 },
                    { user1: user2, user2: user1 }
                ]
            }).sort({ 'messages.timestamp': -1 });
            
            return chat ? chat.messages : [];
        } catch (error) {
            console.error('Error getting chat history:', error);
            return [];
        }
    }
    
    // بررسی وجود چت فعال
    async hasActiveChat(userId) {
        try {
            const chat = await Chat.findOne({
                $or: [
                    { user1: userId, status: 'active' },
                    { user2: userId, status: 'active' }
                ]
            });
            
            return !!chat;
        } catch (error) {
            console.error('Error checking active chat:', error);
            return false;
        }
    }
}

module.exports = new ChatService();