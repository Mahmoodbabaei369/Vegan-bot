const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema({
  username: { type: String, required: true },
  name: { type: String, required: true },
  required: { type: Boolean, default: true },
  memberCount: Number,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Channel', channelSchema);