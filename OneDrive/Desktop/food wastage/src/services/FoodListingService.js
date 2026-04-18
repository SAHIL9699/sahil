/**
 * Food Listing Service
 */

const FoodListing = require('../models/FoodListing');
const Restaurant = require('../models/Restaurant');
const { FOOD_STATUS } = require('../config/constants');

class FoodListingService {
  /**
   * Create a new food listing
   */
  static async createListing(listingData) {
    try {
      const listing = new FoodListing(listingData);
      await listing.save();

      // Update restaurant stats
      const restaurant = await Restaurant.findById(listingData.restaurantId);
      if (restaurant) {
        restaurant.averageQuantityPerDay = (restaurant.averageQuantityPerDay + listingData.quantity) / 2;
        await restaurant.save();
      }

      return listing;
    } catch (error) {
      throw new Error(`Error creating food listing: ${error.message}`);
    }
  }

  /**
   * Get listing by ID
   */
  static async getListingById(listingId) {
    try {
      return await FoodListing.findById(listingId).populate(['restaurantId']);
    } catch (error) {
      throw new Error(`Error fetching listing: ${error.message}`);
    }
  }

  /**
   * Get all active listings
   */
  static async getActiveListing(limit = 100, offset = 0) {
    try {
      return await FoodListing.find({
        status: FOOD_STATUS.AVAILABLE,
        expiryTime: { $gt: new Date() }
      })
        .populate('restaurantId')
        .limit(limit)
        .skip(offset)
        .sort({ expiryTime: 1 });
    } catch (error) {
      throw new Error(`Error fetching active listings: ${error.message}`);
    }
  }

  /**
   * Get listings by category
   */
  static async getListingsByCategory(category, limit = 100, offset = 0) {
    try {
      return await FoodListing.find({
        category,
        status: FOOD_STATUS.AVAILABLE,
        expiryTime: { $gt: new Date() }
      })
        .populate('restaurantId')
        .limit(limit)
        .skip(offset)
        .sort({ expiryTime: 1 });
    } catch (error) {
      throw new Error(`Error fetching listings by category: ${error.message}`);
    }
  }

  /**
   * Get listings from a specific restaurant
   */
  static async getListingsByRestaurant(restaurantId, limit = 100, offset = 0) {
    try {
      return await FoodListing.find({ restaurantId })
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Error fetching restaurant listings: ${error.message}`);
    }
  }

  /**
   * Update listing status
   */
  static async updateListingStatus(listingId, status) {
    try {
      return await FoodListing.findByIdAndUpdate(
        listingId,
        { status },
        { new: true }
      );
    } catch (error) {
      throw new Error(`Error updating listing status: ${error.message}`);
    }
  }

  /**
   * Search listings by multiple criteria
   */
  static async searchListings(criteria = {}, limit = 100, offset = 0) {
    try {
      const query = {
        status: FOOD_STATUS.AVAILABLE,
        expiryTime: { $gt: new Date() }
      };

      if (criteria.category) query.category = criteria.category;
      if (criteria.dietaryTags) query.dietaryTags = { $in: criteria.dietaryTags };
      if (criteria.minQuantity) query.quantity = { $gte: criteria.minQuantity };

      return await FoodListing.find(query)
        .populate('restaurantId')
        .limit(limit)
        .skip(offset)
        .sort({ expiryTime: 1 });
    } catch (error) {
      throw new Error(`Error searching listings: ${error.message}`);
    }
  }

  /**
   * Get listings expiring soon (within next 2 hours)
   */
  static async getUrgentListings(hoursThreshold = 2, limit = 100) {
    try {
      const now = new Date();
      const threshold = new Date(now.getTime() + hoursThreshold * 60 * 60 * 1000);

      return await FoodListing.find({
        status: FOOD_STATUS.AVAILABLE,
        expiryTime: { $gt: now, $lte: threshold }
      })
        .populate('restaurantId')
        .limit(limit)
        .sort({ expiryTime: 1 });
    } catch (error) {
      throw new Error(`Error fetching urgent listings: ${error.message}`);
    }
  }

  /**
   * Bulk update listings status
   */
  static async bulkUpdateStatus(listingIds, status) {
    try {
      return await FoodListing.updateMany(
        { _id: { $in: listingIds } },
        { status }
      );
    } catch (error) {
      throw new Error(`Error bulk updating listings: ${error.message}`);
    }
  }

  /**
   * Delete expired listings
   */
  static async deleteExpiredListings() {
    try {
      const result = await FoodListing.deleteMany({
        expiryTime: { $lt: new Date() }
      });
      return result;
    } catch (error) {
      throw new Error(`Error deleting expired listings: ${error.message}`);
    }
  }

  /**
   * Get total quantity available by category
   */
  static async getAvailabilityByCategory() {
    try {
      return await FoodListing.aggregate([
        {
          $match: {
            status: FOOD_STATUS.AVAILABLE,
            expiryTime: { $gt: new Date() }
          }
        },
        {
          $group: {
            _id: '$category',
            totalQuantity: { $sum: '$quantity' },
            count: { $sum: 1 },
            avgQuantity: { $avg: '$quantity' }
          }
        },
        { $sort: { totalQuantity: -1 } }
      ]);
    } catch (error) {
      throw new Error(`Error getting availability: ${error.message}`);
    }
  }
}

module.exports = FoodListingService;
