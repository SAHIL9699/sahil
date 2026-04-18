/**
 * Food Listing Model
 */

const mongoose = require('mongoose');
const { FOOD_STATUS, FOOD_CATEGORIES } = require('../config/constants');

const foodListingSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true
    },
    category: {
      type: String,
      enum: Object.values(FOOD_CATEGORIES),
      required: true
    },
    description: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.1 // kg
    },
    unit: {
      type: String,
      enum: ['kg', 'liters', 'pieces', 'boxes'],
      default: 'kg'
    },
    expiryTime: {
      type: Date,
      required: true
    },
    availableFrom: {
      type: Date,
      default: Date.now
    },
    nutritionalInfo: {
      calories: Number,
      protein: Number, // grams
      carbs: Number, // grams
      fats: Number // grams
    },
    allergens: [String],
    dietaryTags: [String], // vegan, gluten-free, halal, kosher, etc.
    condition: {
      type: String,
      enum: ['fresh', 'cooked', 'sealed', 'raw'],
      default: 'fresh'
    },
    preferredNGOCategories: [String], // NGO beneficiary types
    status: {
      type: String,
      enum: Object.values(FOOD_STATUS),
      default: FOOD_STATUS.AVAILABLE
    },
    images: [String], // URLs
    notes: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Automatically expire old listings
foodListingSchema.index({ expiryTime: 1 }, { expireAfterSeconds: 0 });

const FoodListing = mongoose.model('FoodListing', foodListingSchema);

module.exports = FoodListing;
