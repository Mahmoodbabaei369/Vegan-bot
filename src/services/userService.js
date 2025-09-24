const User = require('../models/User');

class UserService {
    // ایجاد یا آپدیت کاربر
    async createOrUpdateUser(telegramUser) {
        try {
            const user = await User.findOneAndUpdate(
                { userId: telegramUser.id },
                {
                    userId: telegramUser.id,
                    username: telegramUser.username,
                    firstName: telegramUser.first_name,
                    lastName: telegramUser.last_name,
                    lastSeen: new Date(),
                    isOnline: true
                },
                { upsert: true, new: true }
            );
            
            return user;
        } catch (error) {
            console.error('Error creating/updating user:', error);
            return null;
        }
    }
    
    // آپدیت پروفایل کاربر
    async updateProfile(userId, updateData) {
        try {
            const allowedFields = ['firstName', 'lastName', 'gender', 'age', 'province', 'city', 'photo'];
            const filteredUpdate = {};
            
            Object.keys(updateData).forEach(key => {
                if (allowedFields.includes(key)) {
                    filteredUpdate[key] = updateData[key];
                }
            });
            
            const user = await User.findOneAndUpdate(
                { userId: userId },
                filteredUpdate,
                { new: true }
            );
            
            return user;
        } catch (error) {
            console.error('Error updating profile:', error);
            return null;
        }
    }
    
    // دریافت پروفایل کاربر
    async getUserProfile(userId) {
        try {
            const user = await User.findOne({ userId: userId });
            return user;
        } catch (error) {
            console.error('Error getting user profile:', error);
            return null;
        }
    }
    
    // جستجوی کاربران
    async searchUsers(filters = {}, page = 0, limit = 20) {
        try {
            const query = { isSubscribed: true };
            
            // اعمال فیلترها
            if (filters.gender) query.gender = filters.gender;
            if (filters.province) query.province = filters.province;
            if (filters.minAge && filters.maxAge) {
                query.age = { $gte: filters.minAge, $lte: filters.maxAge };
            }
            if (filters.isOnline !== undefined) query.isOnline = filters.isOnline;
            if (filters.isChatting !== undefined) query.isChatting = filters.isChatting;
            
            const users = await User.find(query)
                .skip(page * limit)
                .limit(limit)
                .sort({ lastSeen: -1 });
            
            const total = await User.countDocuments(query);
            
            return {
                users,
                total,
                page,
                totalPages: Math.ceil(total / limit)
            };
        } catch (error) {
            console.error('Error searching users:', error);
            return { users: [], total: 0, page: 0, totalPages: 0 };
        }
    }
    
    // افزودن به مخاطبین
    async addToContacts(userId, contactUserId) {
        try {
            await User.findOneAndUpdate(
                { userId: userId },
                { $addToSet: { contacts: contactUserId } }
            );
            
            return true;
        } catch (error) {
            console.error('Error adding to contacts:', error);
            return false;
        }
    }
    
    // بلاک کردن کاربر
    async blockUser(userId, blockUserId) {
        try {
            await User.findOneAndUpdate(
                { userId: userId },
                { $addToSet: { blockedUsers: blockUserId } }
            );
            
            return true;
        } catch (error) {
            console.error('Error blocking user:', error);
            return false;
        }
    }
    
    // بررسی بلاک بودن
    async isBlocked(userId, targetUserId) {
        try {
            const user = await User.findOne({ 
                userId: userId, 
                blockedUsers: targetUserId 
            });
            
            return !!user;
        } catch (error) {
            console.error('Error checking block status:', error);
            return false;
        }
    }
}

module.exports = new UserService();