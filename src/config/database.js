const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // حذف options قدیمی - استفاده از تنظیمات جدید
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    
    console.log(`📦 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
};

module.exports = { connectDB };