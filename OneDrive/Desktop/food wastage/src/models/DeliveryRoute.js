/**
 * Delivery Route Model
 */

const mongoose = require('mongoose');

const deliveryRouteSchema = new mongoose.Schema(
  {
    routeName: {
      type: String,
      required: true
    },
    donations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donation'
      }
    ],
    waypoints: [
      {
        type: {
          type: String,
          enum: ['restaurant', 'ngo'],
          required: true
        },
        entityId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
          refPath: 'waypoints.type'
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: true
        },
        arrivalTime: Date,
        departureTime: Date,
        sequence: Number
      }
    ],
    totalDistance: {
      type: Number,
      default: 0 // km
    },
    estimatedDuration: {
      type: Number,
      default: 0 // minutes
    },
    actualDuration: {
      type: Number,
      default: 0 // minutes
    },
    totalQuantity: {
      type: Number,
      default: 0 // kg
    },
    status: {
      type: String,
      enum: ['planned', 'optimized', 'assigned', 'in_progress', 'completed', 'cancelled'],
      default: 'planned'
    },
    optimizationScore: {
      type: Number,
      default: 0 // 0-100
    },
    efficiency: {
      type: Number,
      default: 0 // efficiency percentage
    },
    driverId: {
      type: String,
      default: null
    },
    vehicleType: {
      type: String,
      enum: ['bike', 'car', 'van', 'truck'],
      default: 'car'
    },
    vehicleCapacity: {
      type: Number,
      default: 50 // kg
    },
    carbonFootprint: {
      type: Number,
      default: 0 // kg CO2
    },
    metadata: {
      algorithm: String,
      generatedAt: Date,
      optimizationIterations: Number
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    completedAt: Date,
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

const DeliveryRoute = mongoose.model('DeliveryRoute', deliveryRouteSchema);

module.exports = DeliveryRoute;
