const User = require('../models/User');

class LocationService {
    // ذخیره موقعیت کاربر
    async saveUserLocation(userId, latitude, longitude) {
        try {
            await User.findOneAndUpdate(
                { userId: userId },
                {
                    location: {
                        type: 'Point',
                        coordinates: [longitude, latitude]
                    }
                }
            );
            
            return true;
        } catch (error) {
            console.error('Error saving location:', error);
            return false;
        }
    }
    
    // پیدا کردن کاربران نزدیک
    async findNearbyUsers(userId, maxDistance = 10) { // فاصله بر حسب کیلومتر
        try {
            const user = await User.findOne({ userId: userId });
            if (!user || !user.location) {
                return [];
            }
            
            const nearbyUsers = await User.find({
                userId: { $ne: userId },
                isOnline: true,
                isSubscribed: true,
                location: {
                    $near: {
                        $geometry: {
                            type: 'Point',
                            coordinates: user.location.coordinates
                        },
                        $maxDistance: maxDistance * 1000 // تبدیل به متر
                    }
                }
            }).limit(50);
            
            return nearbyUsers;
        } catch (error) {
            console.error('Error finding nearby users:', error);
            return [];
        }
    }
    
    // محاسبه فاصله بین دو نقطه
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // شعاع زمین در کیلومتر
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }
    
    deg2rad(deg) {
        return deg * (Math.PI/180);
    }
    
    // پیدا کردن کاربران بر اساس استان
    async findUsersByProvince(userId, province) {
        try {
            const users = await User.find({
                userId: { $ne: userId },
                isSubscribed: true,
                province: province
            }).limit(100);
            
            return users;
        } catch (error) {
            console.error('Error finding users by province:', error);
            return [];
        }
    }
    
    // پیدا کردن کاربران بر اساس سن
    async findUsersByAge(userId, minAge, maxAge) {
        try {
            const users = await User.find({
                userId: { $ne: userId },
                isSubscribed: true,
                age: { $gte: minAge, $lte: maxAge }
            }).limit(100);
            
            return users;
        } catch (error) {
            console.error('Error finding users by age:', error);
            return [];
        }
    }
}

module.exports = new LocationService();