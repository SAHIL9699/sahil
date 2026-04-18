/**
 * Donation Service
 * Coordinates matching, route optimization, and donation tracking
 */

const Donation = require('../models/Donation');
const FoodListing = require('../models/FoodListing');
const Restaurant = require('../models/Restaurant');
const NGO = require('../models/NGO');
const DeliveryRoute = require('../models/DeliveryRoute');
const { greedyMatching, findBestMatches } = require('../algorithms/matching');
const { greedyRouteOptimization, multiObjectiveOptimization } = require('../algorithms/routeOptimization');
const { calculateDistance } = require('../algorithms/distance');
const { DONATION_STATUS } = require('../config/constants');

class DonationService {
  /**
   * Create a new donation
   */
  static async createDonation(donationData) {
    try {
      const donation = new Donation(donationData);
      await donation.save();
      return donation;
    } catch (error) {
      throw new Error(`Error creating donation: ${error.message}`);
    }
  }

  /**
   * Match food to best NGOs and create donations
   */
  static async matchAndCreateDonations(foodListingId) {
    try {
      const foodListing = await FoodListing.findById(foodListingId).populate('restaurantId');
      if (!foodListing) throw new Error('Food listing not found');

      const restaurant = foodListing.restaurantId;
      const ngos = await NGO.find({ status: 'active', isVerified: true });

      if (ngos.length === 0) throw new Error('No active NGOs found');

      // Find best matching NGOs
      const matches = findBestMatches(foodListing, restaurant, ngos, 3); // Top 3 matches

      if (matches.length === 0) throw new Error('No matching NGOs found');

      // Create donations for all matches
      const donations = [];
      for (const match of matches) {
        const donation = await Donation.create({
          foodListingId,
          restaurantId: restaurant._id,
          ngoId: match.ngo._id,
          quantity: foodListing.quantity,
          unit: foodListing.unit,
          matchingScore: match.score,
          distance: calculateDistance(
            restaurant.location.coordinates,
            match.ngo.location.coordinates
          ),
          status: DONATION_STATUS.CREATED
        });
        donations.push(donation);
      }

      // Update food listing status
      await FoodListing.findByIdAndUpdate(foodListingId, { status: 'reserved' });

      return donations;
    } catch (error) {
      throw new Error(`Error matching donations: ${error.message}`);
    }
  }

  /**
   * Get donation by ID
   */
  static async getDonationById(donationId) {
    try {
      return await Donation.findById(donationId)
        .populate(['foodListingId', 'restaurantId', 'ngoId', 'assignedRoute']);
    } catch (error) {
      throw new Error(`Error fetching donation: ${error.message}`);
    }
  }

  /**
   * Get donations by status
   */
  static async getDonationsByStatus(status, limit = 100, offset = 0) {
    try {
      return await Donation.find({ status })
        .populate(['foodListingId', 'restaurantId', 'ngoId'])
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Error fetching donations by status: ${error.message}`);
    }
  }

  /**
   * Get donations for specific restaurant
   */
  static async getDonationsByRestaurant(restaurantId, limit = 100, offset = 0) {
    try {
      return await Donation.find({ restaurantId })
        .populate(['foodListingId', 'ngoId'])
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Error fetching restaurant donations: ${error.message}`);
    }
  }

  /**
   * Get donations for specific NGO
   */
  static async getDonationsByNGO(ngoId, limit = 100, offset = 0) {
    try {
      return await Donation.find({ ngoId })
        .populate(['foodListingId', 'restaurantId'])
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Error fetching NGO donations: ${error.message}`);
    }
  }

  /**
   * Update donation status
   */
  static async updateDonationStatus(donationId, status) {
    try {
      return await Donation.findByIdAndUpdate(
        donationId,
        { status, updatedAt: new Date() },
        { new: true }
      ).populate(['foodListingId', 'restaurantId', 'ngoId']);
    } catch (error) {
      throw new Error(`Error updating donation status: ${error.message}`);
    }
  }

  /**
   * Add feedback to donation
   */
  static async addFeedback(donationId, feedback) {
    try {
      return await Donation.findByIdAndUpdate(
        donationId,
        { feedback, status: DONATION_STATUS.DELIVERED },
        { new: true }
      );
    } catch (error) {
      throw new Error(`Error adding feedback: ${error.message}`);
    }
  }

  /**
   * Get donation statistics
   */
  static async getStatistics(filters = {}) {
    try {
      const matchStage = {};
      if (filters.dateRange) {
        matchStage.createdAt = {
          $gte: new Date(filters.dateRange.start),
          $lte: new Date(filters.dateRange.end)
        };
      }

      const stats = await Donation.aggregate([
        { $match: { ...matchStage, status: DONATION_STATUS.DELIVERED } },
        {
          $group: {
            _id: null,
            totalDonations: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' },
            averageQuantity: { $avg: '$quantity' },
            averageDistance: { $avg: '$distance' },
            averageMatchingScore: { $avg: '$matchingScore' }
          }
        }
      ]);

      return stats[0] || {
        totalDonations: 0,
        totalQuantity: 0,
        averageQuantity: 0,
        averageDistance: 0,
        averageMatchingScore: 0
      };
    } catch (error) {
      throw new Error(`Error fetching statistics: ${error.message}`);
    }
  }

  /**
   * Cancel donation
   */
  static async cancelDonation(donationId, reason) {
    try {
      return await Donation.findByIdAndUpdate(
        donationId,
        {
          status: DONATION_STATUS.CANCELLED,
          cancellationReason: reason,
          cancellationDate: new Date()
        },
        { new: true }
      );
    } catch (error) {
      throw new Error(`Error cancelling donation: ${error.message}`);
    }
  }
}

module.exports = DonationService;
