/**
 * Restaurant Model
 */

const mongoose = require('mongoose');
const { FOOD_CATEGORIES } = require('../config/constants');

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },
    phone: {
      type: String,
      required: true
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        validate: {
          validator: function(v) {
            return v && v.length === 2 && 
                   v[0] >= -180 && v[0] <= 180 && 
                   v[1] >= -90 && v[1] <= 90;
          },
          message: 'Invalid coordinates'
        }
      }
    },
    cuisineTypes: [String],
    averageQuantityPerDay: {
      type: Number,
      default: 0 // kg
    },
    operatingHours: {
      openTime: String,
      closeTime: String
    },
    surplusFoodCategory: {
      type: [String],
      enum: Object.values(FOOD_CATEGORIES),
      default: [FOOD_CATEGORIES.PREPARED_MEALS]
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    totalDonations: {
      type: Number,
      default: 0
    },
    totalQuantityDonated: {
      type: Number,
      default: 0 // kg
    },
    successRate: {
      type: Number,
      default: 100,
      min: 0,
      max: 100
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active'
    },
    description: String,
    imageUrl: String,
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
    timestamps: true,
    indexes: [
      { location: '2dsphere' }
    ]
  }
);

// Index for geospatial queries
restaurantSchema.index({ location: '2dsphere' });

const Restaurant = mongoose.model('Restaurant', restaurantSchema);

module.exports = Restaurant;
