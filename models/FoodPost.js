const mongoose = require('mongoose');

const foodPostSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  description: String,
  quantity: String,
  expiryTime: Date,
  pickupLocation: String,
  contactInfo: String,
  status: { type: String, enum: ['available', 'taken'], default: 'available' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FoodPost', foodPostSchema);
