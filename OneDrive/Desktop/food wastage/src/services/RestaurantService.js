/**
 * Restaurant Service
 */

const Restaurant = require('../models/Restaurant');
const FoodListing = require('../models/FoodListing');

class RestaurantService {
  /**
   * Create a new restaurant
   */
  static async createRestaurant(restaurantData) {
    try {
      const restaurant = new Restaurant(restaurantData);
      await restaurant.save();
      return restaurant;
    } catch (error) {
      throw new Error(`Error creating restaurant: ${error.message}`);
    }
  }

  /**
   * Get restaurant by ID
   */
  static async getRestaurantById(restaurantId) {
    try {
      return await Restaurant.findById(restaurantId);
    } catch (error) {
      throw new Error(`Error fetching restaurant: ${error.message}`);
    }
  }

  /**
   * Update restaurant profile
   */
  static async updateRestaurant(restaurantId, updateData) {
    try {
      return await Restaurant.findByIdAndUpdate(restaurantId, updateData, { new: true });
    } catch (error) {
      throw new Error(`Error updating restaurant: ${error.message}`);
    }
  }

  /**
   * Find restaurants near a location
   */
  static async findNearby(coordinates, maxDistance = 50) {
    try {
      return await Restaurant.find({
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates
            },
            $maxDistance: maxDistance * 1000 // Convert km to meters
          }
        }
      });
    } catch (error) {
      throw new Error(`Error finding nearby restaurants: ${error.message}`);
    }
  }

  /**
   * Get restaurant donations statistics
   */
  static async getDonationStats(restaurantId) {
    try {
      const restaurant = await Restaurant.findById(restaurantId);
      if (!restaurant) throw new Error('Restaurant not found');

      const foods = await FoodListing.find({
        restaurantId,
        status: { $in: ['picked_up', 'delivered'] }
      });

      const totalQuantity = foods.reduce((sum, f) => sum + (f.quantity || 0), 0);
      const categories = [...new Set(foods.map((f) => f.category))];

      return {
        totalDonations: restaurant.totalDonations,
        totalQuantity: restaurant.totalQuantityDonated,
        successRate: restaurant.successRate,
        averageQuantityPerDonation: restaurant.totalDonations > 0 ? restaurant.totalQuantityDonated / restaurant.totalDonations : 0,
        categories
      };
    } catch (error) {
      throw new Error(`Error fetching donation stats: ${error.message}`);
    }
  }

  /**
   * List active food donations from restaurant
   */
  static async getActiveFoodListings(restaurantId) {
    try {
      return await FoodListing.find({
        restaurantId,
        status: 'available',
        expiryTime: { $gt: new Date() }
      }).sort({ expiryTime: 1 });
    } catch (error) {
      throw new Error(`Error fetching food listings: ${error.message}`);
    }
  }

  /**
   * Get all restaurants
   */
  static async getAllRestaurants(limit = 100, offset = 0) {
    try {
      return await Restaurant.find()
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Error fetching restaurants: ${error.message}`);
    }
  }

  /**
   * Get verified restaurants only
   */
  static async getVerifiedRestaurants(limit = 100, offset = 0) {
    try {
      return await Restaurant.find({ isVerified: true, status: 'active' })
        .limit(limit)
        .skip(offset)
        .sort({ successRate: -1 });
    } catch (error) {
      throw new Error(`Error fetching verified restaurants: ${error.message}`);
    }
  }

  /**
   * Update restaurant statistics
   */
  static async updateDonationStats(restaurantId, quantity, success = true) {
    try {
      const restaurant = await Restaurant.findById(restaurantId);
      if (!restaurant) throw new Error('Restaurant not found');

      restaurant.totalDonations += 1;
      restaurant.totalQuantityDonated += quantity;

      if (success) {
        restaurant.successRate = Math.min(100, restaurant.successRate + 0.5);
      } else {
        restaurant.successRate = Math.max(0, restaurant.successRate - 1);
      }

      await restaurant.save();
      return restaurant;
    } catch (error) {
      throw new Error(`Error updating statistics: ${error.message}`);
    }
  }
}

module.exports = RestaurantService;
