/**
 * Donation Model
 */

const mongoose = require('mongoose');
const { DONATION_STATUS } = require('../config/constants');

const donationSchema = new mongoose.Schema(
  {
    foodListingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodListing',
      required: true
    },
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true
    },
    ngoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NGO',
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      default: 'kg'
    },
    matchingScore: {
      type: Number,
      min: 0,
      max: 100
    },
    status: {
      type: String,
      enum: Object.values(DONATION_STATUS),
      default: DONATION_STATUS.CREATED
    },
    assignedRoute: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeliveryRoute'
    },
    pickupTime: {
      scheduled: Date,
      actual: Date
    },
    deliveryTime: {
      scheduled: Date,
      actual: Date
    },
    distance: {
      type: Number,
      default: 0 // km
    },
    estimatedDeliveryTime: {
      type: Number,
      default: 0 // minutes
    },
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comment: String,
      foodQuality: String,
      quantityAccuracy: String
    },
    cancellationReason: String,
    cancellationDate: Date,
    metadata: mongoose.Schema.Types.Mixed,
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

const Donation = mongoose.model('Donation', donationSchema);

module.exports = Donation;
