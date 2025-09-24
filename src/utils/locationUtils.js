// ابزارهای مربوط به موقعیت‌یابی

// محاسبه فاصله بین دو نقطه (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // شعاع زمین در کیلومتر
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    
    return distance;
}

function deg2rad(deg) {
    return deg * (Math.PI/180);
}

// تبدیل درجه به جهت‌های اصلی
function degreesToDirection(degrees) {
    const directions = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
}

// بررسی معتبر بودن مختصات
function isValidCoordinate(latitude, longitude) {
    return (
        latitude >= -90 && latitude <= 90 &&
        longitude >= -180 && longitude <= 180
    );
}

// فرمت‌بندی فاصله
function formatDistance(distanceKm) {
    if (distanceKm < 1) {
        return `${Math.round(distanceKm * 1000)} متر`;
    } else if (distanceKm < 10) {
        return `${distanceKm.toFixed(1)} کیلومتر`;
    } else {
        return `${Math.round(distanceKm)} کیلومتر`;
    }
}

// استان‌های ایران
const iranProvinces = [
    'آذربایجان شرقی', 'آذربایجان غربی', 'اردبیل', 'اصفهان', 'البرز', 'ایلام',
    'بوشهر', 'تهران', 'چهارمحال و بختیاری', 'خراسان جنوبی', 'خراسان رضوی', 'خراسان شمالی',
    'خوزستان', 'زنجان', 'سمنان', 'سیستان و بلوچستان', 'فارس', 'قزوین', 'قم', 'کردستان',
    'کرمان', 'کرمانشاه', 'کهگیلویه و بویراحمد', 'گلستان', 'گیلان', 'لرستان', 'مازندران',
    'مرکزی', 'هرمزگان', 'همدان', 'یزد'
];

// شهرهای ایران (نمونه)
const iranCities = {
    'تهران': ['تهران', 'شهریار', 'اسلامشهر', 'رباط کریم', 'پاکدشت'],
    'اصفهان': ['اصفهان', 'کاشان', 'خمینی شهر', 'شاهین شهر', 'نجف آباد'],
    'فارس': ['شیراز', 'مرودشت', 'کازرون', 'سپیدان', 'فسا'],
    // ... سایر استان‌ها و شهرها
};

module.exports = {
    calculateDistance,
    degreesToDirection,
    isValidCoordinate,
    formatDistance,
    iranProvinces,
    iranCities
};