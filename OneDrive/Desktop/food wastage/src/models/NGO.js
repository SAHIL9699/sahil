/**
 * NGO Model
 */

const mongoose = require('mongoose');
const { FOOD_CATEGORIES, NGO_STATUS } = require('../config/constants');

const ngoSchema = new mongoose.Schema(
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
    registrationNumber: {
      type: String,
      unique: true,
      sparse: true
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
    beneficiaryCount: {
      type: Number,
      default: 0
    },
    foodPreferences: {
      type: [String],
      enum: Object.values(FOOD_CATEGORIES),
      default: Object.values(FOOD_CATEGORIES)
    },
    operatingHours: {
      openTime: String,
      closeTime: String
    },
    storageCapacity: {
      type: Number,
      default: 0 // kg
    },
    maxDeliveryDistance: {
      type: Number,
      default: 50 // km
    },
    acceptedFoodTypes: {
      type: [String],
      default: Object.values(FOOD_CATEGORIES)
    },
    dietaryRequirements: [String], // gluten-free, vegan, halal, etc.
    specialNeeds: [String], // elderly, children, homeless, etc.
    isVerified: {
      type: Boolean,
      default: false
    },
    totalDonationsReceived: {
      type: Number,
      default: 0
    },
    totalQuantityReceived: {
      type: Number,
      default: 0 // kg
    },
    status: {
      type: String,
      enum: Object.values(NGO_STATUS),
      default: NGO_STATUS.ACTIVE
    },
    rating: {
      type: Number,
      default: 5,
      min: 0,
      max: 5
    },
    description: String,
    websiteUrl: String,
    imageUrl: String,
    averageSuccessRate: {
      type: Number,
      default: 100,
      min: 0,
      max: 100
    },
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
ngoSchema.index({ location: '2dsphere' });

const NGO = mongoose.model('NGO', ngoSchema);

module.exports = NGO;
