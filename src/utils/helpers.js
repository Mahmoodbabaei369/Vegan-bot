// توابع کمکی عمومی

// فرمت‌بندی تاریخ
function formatDate(date, locale = 'fa-IR') {
    if (!date) return 'نامشخص';
    
    const d = new Date(date);
    return d.toLocaleString(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ایجاد تاخیر
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// بررسی معتبر بودن یوزرنیم
function isValidUsername(username) {
    if (!username) return false;
    return /^[a-zA-Z0-9_]{5,32}$/.test(username);
}

// بررسی معتبر بودن سن
function isValidAge(age) {
    const ageNum = parseInt(age);
    return !isNaN(ageNum) && ageNum >= 10 && ageNum <= 100;
}

// تولید آیدی تصادفی
function generateRandomId(length = 8) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// مدیریت وضعیت ادمین
const adminStates = new Map();

function setAdminState(userId, state) {
    adminStates.set(userId, state);
}

function getAdminState(userId) {
    return adminStates.get(userId);
}

function clearAdminState(userId) {
    adminStates.delete(userId);
}

// تبدیل جنسیت به فارسی
function genderToPersian(gender) {
    switch (gender) {
        case 'male': return 'مرد';
        case 'female': return 'زن';
        default: return 'نامشخص';
    }
}

// بررسی فایل تصویر
function isImageFile(file) {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp'];
    return imageExtensions.some(ext => file.endsWith(ext));
}

module.exports = {
    formatDate,
    sleep,
    isValidUsername,
    isValidAge,
    generateRandomId,
    setAdminState,
    getAdminState,
    clearAdminState,
    genderToPersian,
    isImageFile
};