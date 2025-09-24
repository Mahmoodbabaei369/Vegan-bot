const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  userId: { type: Number, required: true, unique: true },
  username: String,
  firstName: String,
  lastName: String,
  gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
  age: { type: Number, min: 10, max: 100 },
  province: String,
  city: String,
  photo: String,
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] } // [longitude, latitude]
  },
  lastSeen: { type: Date, default: Date.now },
  isOnline: { type: Boolean, default: false },
  isChatting: { type: Boolean, default: false },
  coins: { type: Number, default: 10 },
  blockedUsers: [{ type: Number }],
  contacts: [{ type: Number }],
  favorites: [{ type: Number }],
  isSubscribed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

userSchema.index({ location: '2dsphere' });
userSchema.index({ isOnline: 1, isChatting: 1 });
userSchema.index({ province: 1, gender: 1 });
userSchema.index({ age: 1, gender: 1 });

userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('User', userSchema);