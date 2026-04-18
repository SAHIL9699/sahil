/**
 * NGO Service
 */

const NGO = require('../models/NGO');
const Donation = require('../models/Donation');

class NGOService {
  /**
   * Create a new NGO
   */
  static async createNGO(ngoData) {
    try {
      const ngo = new NGO(ngoData);
      await ngo.save();
      return ngo;
    } catch (error) {
      throw new Error(`Error creating NGO: ${error.message}`);
    }
  }

  /**
   * Get NGO by ID
   */
  static async getNGOById(ngoId) {
    try {
      return await NGO.findById(ngoId);
    } catch (error) {
      throw new Error(`Error fetching NGO: ${error.message}`);
    }
  }

  /**
   * Update NGO profile
   */
  static async updateNGO(ngoId, updateData) {
    try {
      return await NGO.findByIdAndUpdate(ngoId, updateData, { new: true });
    } catch (error) {
      throw new Error(`Error updating NGO: ${error.message}`);
    }
  }

  /**
   * Find NGOs near a location
   */
  static async findNearby(coordinates, maxDistance = 50) {
    try {
      return await NGO.find({
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates
            },
            $maxDistance: maxDistance * 1000 // Convert km to meters
          }
        },
        status: 'active'
      });
    } catch (error) {
      throw new Error(`Error finding nearby NGOs: ${error.message}`);
    }
  }

  /**
   * Find NGOs by food preferences
   */
  static async findByFoodPreference(category) {
    try {
      return await NGO.find({
        foodPreferences: category,
        status: 'active',
        isVerified: true
      });
    } catch (error) {
      throw new Error(`Error finding NGOs by preference: ${error.message}`);
    }
  }

  /**
   * Get NGO donation statistics
   */
  static async getDonationStats(ngoId) {
    try {
      const ngo = await NGO.findById(ngoId);
      if (!ngo) throw new Error('NGO not found');

      const donations = await Donation.find({
        ngoId,
        status: 'delivered'
      });

      const totalQuantity = donations.reduce((sum, d) => sum + (d.quantity || 0), 0);
      const categories = await Donation.distinct('foodListingId.category', { ngoId });

      return {
        totalDonations: ngo.totalDonationsReceived,
        totalQuantity: ngo.totalQuantityReceived,
        beneficiaryCount: ngo.beneficiaryCount,
        averageQuantityPerDonation: ngo.totalDonationsReceived > 0 ? ngo.totalQuantityReceived / ngo.totalDonationsReceived : 0,
        rating: ngo.rating,
        successRate: ngo.averageSuccessRate
      };
    } catch (error) {
      throw new Error(`Error fetching donation stats: ${error.message}`);
    }
  }

  /**
   * Get all NGOs
   */
  static async getAllNGOs(limit = 100, offset = 0) {
    try {
      return await NGO.find()
        .limit(limit)
        .skip(offset)
        .sort({ rating: -1 });
    } catch (error) {
      throw new Error(`Error fetching NGOs: ${error.message}`);
    }
  }

  /**
   * Get verified and active NGOs
   */
  static async getActiveNGOs(limit = 100, offset = 0) {
    try {
      return await NGO.find({ isVerified: true, status: 'active' })
        .limit(limit)
        .skip(offset)
        .sort({ averageSuccessRate: -1, rating: -1 });
    } catch (error) {
      throw new Error(`Error fetching active NGOs: ${error.message}`);
    }
  }

  /**
   * Update NGO statistics after donation
   */
  static async updateDonationStats(ngoId, quantity, rating = 5, success = true) {
    try {
      const ngo = await NGO.findById(ngoId);
      if (!ngo) throw new Error('NGO not found');

      ngo.totalDonationsReceived += 1;
      ngo.totalQuantityReceived += quantity;

      // Update rating (moving average)
      ngo.rating = (ngo.rating * (ngo.totalDonationsReceived - 1) + rating) / ngo.totalDonationsReceived;

      if (success) {
        ngo.averageSuccessRate = Math.min(100, ngo.averageSuccessRate + 0.5);
      } else {
        ngo.averageSuccessRate = Math.max(0, ngo.averageSuccessRate - 1);
      }

      await ngo.save();
      return ngo;
    } catch (error) {
      throw new Error(`Error updating statistics: ${error.message}`);
    }
  }

  /**
   * Check if NGO can accept more food
   */
  static async hasCapacity(ngoId, quantity) {
    try {
      const ngo = await NGO.findById(ngoId);
      if (!ngo) throw new Error('NGO not found');

      // Get total quantity in active donations
      const activeDonations = await Donation.find({
        ngoId,
        status: { $in: ['created', 'assigned', 'in_transit'] }
      });

      const activeQuantity = activeDonations.reduce((sum, d) => sum + (d.quantity || 0), 0);
      const availableCapacity = ngo.storageCapacity - activeQuantity;

      return availableCapacity >= quantity;
    } catch (error) {
      throw new Error(`Error checking capacity: ${error.message}`);
    }
  }
}

module.exports = NGOService;
