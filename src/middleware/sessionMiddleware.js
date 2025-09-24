const { session } = require('telegraf');

// سشن ساده برای ذخیره وضعیت کاربران




const userSessions = new Map();

const sessionMiddleware = session({
    getSessionKey: (ctx) => {
        if (ctx.from && ctx.chat) { 
            return `${ctx.from.id}:${ctx.chat.id}`;
        }
        return null;
    },
    store: {
        get: (key) => {
            return userSessions.get(key) || {};
        },
        set: (key, session) => {
            userSessions.set(key, session);
        },
        delete: (key) => {
            userSessions.delete(key);
        }
    }
});

module.exports = { sessionMiddleware };