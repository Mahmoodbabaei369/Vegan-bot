const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  user1: { type: Number, required: true },
  user2: { type: Number, required: true },
  startedAt: { type: Date, default: Date.now },
  endedAt: Date,
  messages: [{
    from: Number,
    text: String,
    timestamp: { type: Date, default: Date.now }
  }],
  status: { type: String, enum: ['active', 'ended'], default: 'active' }
});

chatSchema.index({ user1: 1, user2: 1 });
chatSchema.index({ status: 1 });

module.exports = mongoose.model('Chat', chatSchema);