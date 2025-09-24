const { Markup } = require('telegraf');

// سیستم پیجینیشن برای لیست‌های طولانی

class Pagination {
    constructor(items, itemsPerPage = 5, prefix = 'page') {
        this.items = items;
        this.itemsPerPage = itemsPerPage;
        this.prefix = prefix;
        this.totalPages = Math.ceil(items.length / itemsPerPage);
    }
    
    // دریافت آیتم‌های صفحه جاری
    getPage(page) {
        const start = page * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        return this.items.slice(start, end);
    }
    
    // ایجاد کیبورد پیجینیشن
    getPaginationKeyboard(page, extraButtons = []) {
        const keyboard = [];
        
        // دکمه‌های صفحه قبل و بعد
        const navButtons = [];
        
        if (page > 0) {
            navButtons.push(Markup.button.callback('◀️ صفحه قبل', `${this.prefix}_${page-1}`));
        }
        
        if (page < this.totalPages - 1) {
            navButtons.push(Markup.button.callback('▶️ صفحه بعد', `${this.prefix}_${page+1}`));
        }
        
        if (navButtons.length > 0) {
            keyboard.push(navButtons);
        }
        
        // دکمه‌های اضافی
        if (extraButtons.length > 0) {
            keyboard.push(...extraButtons);
        }
        
        // دکمه بازگشت
        keyboard.push([Markup.button.callback('🔙 بازگشت', 'back_to_main')]);
        
        return Markup.inlineKeyboard(keyboard);
    }
    
    // ایجاد متن صفحه
    getPageText(page, title = 'نتایج جستجو') {
        const pageItems = this.getPage(page);
        let text = `${title} (صفحه ${page + 1} از ${this.totalPages}):\n\n`;
        
        pageItems.forEach((item, index) => {
            const globalIndex = (page * this.itemsPerPage) + index + 1;
            text += `${globalIndex}. ${this.formatItem(item)}\n\n`;
        });
        
        return text;
    }
    
    // فرمت‌بندی آیتم (قابل override)
    formatItem(item) {
        if (typeof item === 'string') {
            return item;
        }
        
        // اگر آیتم آبجکت باشد، می‌توانید فرمت مخصوص تعریف کنید
        return JSON.stringify(item);
    }
}

// پیجینیشن برای کاربران
class UserPagination extends Pagination {
    formatItem(user) {
        return `${user.firstName} (@${user.username || 'بدون یوزرنیم'}) - ${user.province || 'نامشخص'}`;
    }
}

// پیجینیشن برای چت‌ها
class ChatPagination extends Pagination {
    formatItem(chat) {
        return `چت با کاربر ${chat.partnerId} - شروع: ${new Date(chat.startedAt).toLocaleDateString('fa-IR')}`;
    }
}

module.exports = {
    Pagination,
    UserPagination,
    ChatPagination
};