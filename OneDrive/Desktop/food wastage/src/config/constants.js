/**
 * Application Constants
 */

module.exports = {
  // Food Categories
  FOOD_CATEGORIES: {
    BAKERY: 'bakery',
    PREPARED_MEALS: 'prepared_meals',
    VEGETABLES: 'vegetables',
    FRUITS: 'fruits',
    DAIRY: 'dairy',
    MEAT: 'meat',
    BEVERAGES: 'beverages',
    PACKAGED: 'packaged',
    OTHER: 'other'
  },

  // Food Status
  FOOD_STATUS: {
    AVAILABLE: 'available',
    RESERVED: 'reserved',
    PICKED_UP: 'picked_up',
    EXPIRED: 'expired',
    CANCELLED: 'cancelled'
  },

  // Donation Status
  DONATION_STATUS: {
    CREATED: 'created',
    ASSIGNED: 'assigned',
    IN_TRANSIT: 'in_transit',
    DELIVERED: 'delivered',
    FAILED: 'failed',
    CANCELLED: 'cancelled'
  },

  // NGO Status
  NGO_STATUS: {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    SUSPENDED: 'suspended'
  },

  // Optimization Constraints
  MAX_DELIVERY_DISTANCE_KM: 50,
  MAX_ITEMS_PER_ROUTE: 10,
  MAX_ROUTE_DURATION_MINUTES: 240,
  MIN_QUANTITY_THRESHOLD: 1, // kg

  // Matching Weights
  MATCHING_WEIGHTS: {
    DISTANCE: 0.3,
    FOOD_CATEGORY_MATCH: 0.4,
    AVAILABILITY_WINDOW: 0.2,
    PAST_SUCCESS_RATE: 0.1
  },

  // Error Messages
  ERRORS: {
    RESTAURANT_NOT_FOUND: 'Restaurant not found',
    NGO_NOT_FOUND: 'NGO not found',
    FOOD_LISTING_NOT_FOUND: 'Food listing not found',
    INVALID_COORDINATES: 'Invalid coordinates provided',
    NO_MATCHING_NGOS: 'No matching NGOs found',
    INVALID_QUANTITY: 'Quantity must be greater than minimum threshold'
  }
};
