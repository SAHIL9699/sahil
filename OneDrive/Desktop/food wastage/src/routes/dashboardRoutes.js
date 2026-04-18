/**
 * Dashboard/Analytics Routes
 */

const express = require('express');
const router = express.Router();
const Donation = require('../models/Donation');
const DeliveryRoute = require('../models/DeliveryRoute');
const DonationService = require('../services/DonationService');
const DeliveryRouteService = require('../services/DeliveryRouteService');
const RestaurantService = require('../services/RestaurantService');
const NGOService = require('../services/NGOService');

/**
 * GET /api/dashboard/overview - Get dashboard overview
 */
router.get('/overview', async (req, res) => {
  try {
    const [donations, routes, restaurants, ngos] = await Promise.all([
      Donation.countDocuments({ status: 'delivered' }),
      DeliveryRoute.countDocuments({ status: 'completed' }),
      RestaurantService.getAllRestaurants(1000, 0),
      NGOService.getAllNGOs(1000, 0)
    ]);

    const donationStats = await DonationService.getStatistics();
    const routeStats = await DeliveryRouteService.getRouteStatistics();

    res.json({
      success: true,
      data: {
        summary: {
          totalDonations: donations,
          totalRoutes: routes,
          totalRestaurants: restaurants.length,
          totalNGOs: ngos.length
        },
        donations: donationStats,
        routes: routeStats
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/dashboard/impact - Get social impact metrics
 */
router.get('/impact', async (req, res) => {
  try {
    const stats = await Donation.aggregate([
      { $match: { status: 'delivered' } },
      {
        $group: {
          _id: null,
          totalDonations: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          uniqueRestaurants: { $addToSet: '$restaurantId' },
          uniqueNGOs: { $addToSet: '$ngoId' }
        }
      },
      {
        $project: {
          totalDonations: 1,
          totalQuantity: 1,
          uniqueRestaurants: { $size: '$uniqueRestaurants' },
          uniqueNGOs: { $size: '$uniqueNGOs' },
          estimatedMeals: { $multiply: ['$totalQuantity', 0.5] }, // Assuming 0.5kg per meal
          co2Saved: { $multiply: ['$totalQuantity', 2.5] } // 2.5kg CO2 per kg of food
        }
      }
    ]);

    res.json({
      success: true,
      data: stats[0] || {
        totalDonations: 0,
        totalQuantity: 0,
        uniqueRestaurants: 0,
        uniqueNGOs: 0,
        estimatedMeals: 0,
        co2Saved: 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/dashboard/top-restaurants - Get top restaurants by donations
 */
router.get('/top-restaurants', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const stats = await Donation.aggregate([
      {
        $group: {
          _id: '$restaurantId',
          donations: { $sum: 1 },
          quantity: { $sum: '$quantity' }
        }
      },
      { $sort: { quantity: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'restaurants',
          localField: '_id',
          foreignField: '_id',
          as: 'restaurant'
        }
      }
    ]);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/dashboard/top-ngos - Get top NGOs by donations received
 */
router.get('/top-ngos', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const stats = await Donation.aggregate([
      {
        $group: {
          _id: '$ngoId',
          donations: { $sum: 1 },
          quantity: { $sum: '$quantity' }
        }
      },
      { $sort: { quantity: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'ngos',
          localField: '_id',
          foreignField: '_id',
          as: 'ngo'
        }
      }
    ]);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/dashboard/activity - Get recent activity
 */
router.get('/activity', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;

    const activities = await Donation.find()
      .populate(['restaurantId', 'ngoId', 'foodListingId'])
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({
      success: true,
      data: activities
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/dashboard/efficiency - Get route efficiency analysis
 */
router.get('/efficiency', async (req, res) => {
  try {
    const stats = await DeliveryRoute.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: null,
          avgEfficiency: { $avg: '$efficiency' },
          avgOptimizationScore: { $avg: '$optimizationScore' },
          totalDistance: { $sum: '$totalDistance' },
          totalQuantity: { $sum: '$totalQuantity' },
          avgDistancePerRoute: { $avg: '$totalDistance' },
          avgQuantityPerRoute: { $avg: '$totalQuantity' }
        }
      }
    ]);

    res.json({
      success: true,
      data: stats[0] || {
        avgEfficiency: 0,
        avgOptimizationScore: 0,
        totalDistance: 0,
        totalQuantity: 0,
        avgDistancePerRoute: 0,
        avgQuantityPerRoute: 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/dashboard/daily-stats - Get daily statistics
 */
router.get('/daily-stats', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const stats = await Donation.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          donations: { $sum: 1 },
          quantity: { $sum: '$quantity' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
