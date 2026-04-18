/**
 * Food Listing Routes
 */

const express = require('express');
const router = express.Router();
const FoodListingService = require('../services/FoodListingService');

/**
 * POST /api/foods - Create new food listing
 */
router.post('/', async (req, res) => {
  try {
    const { restaurantId, category, description, quantity, expiryTime } = req.body;

    if (!restaurantId || !category || !description || !quantity || !expiryTime) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const listing = await FoodListingService.createListing(req.body);
    res.status(201).json({
      success: true,
      message: 'Food listing created successfully',
      data: listing
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/foods - Get all active food listings
 */
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const listings = await FoodListingService.getActiveListing(limit, offset);
    res.json({
      success: true,
      data: listings,
      pagination: { limit, offset }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/foods/search - Search food listings with filters
 */
router.get('/search', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;
    const criteria = {
      category: req.query.category,
      dietaryTags: req.query.dietaryTags ? req.query.dietaryTags.split(',') : undefined,
      minQuantity: req.query.minQuantity ? parseFloat(req.query.minQuantity) : undefined
    };

    const listings = await FoodListingService.searchListings(criteria, limit, offset);
    res.json({
      success: true,
      data: listings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/foods/urgent - Get food listings expiring soon
 */
router.get('/urgent', async (req, res) => {
  try {
    const hoursThreshold = parseInt(req.query.hours) || 2;
    const limit = parseInt(req.query.limit) || 100;

    const listings = await FoodListingService.getUrgentListings(hoursThreshold, limit);
    res.json({
      success: true,
      data: listings,
      message: `${listings.length} urgent listings expiring within ${hoursThreshold} hours`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/foods/category/:category - Get listings by category
 */
router.get('/category/:category', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const listings = await FoodListingService.getListingsByCategory(req.params.category, limit, offset);
    res.json({
      success: true,
      data: listings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/foods/:id - Get food listing by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const listing = await FoodListingService.getListingById(req.params.id);
    if (!listing) {
      return res.status(404).json({ error: 'Food listing not found' });
    }

    res.json({
      success: true,
      data: listing
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/foods/restaurant/:restaurantId - Get listings from restaurant
 */
router.get('/restaurant/:restaurantId', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const listings = await FoodListingService.getListingsByRestaurant(req.params.restaurantId, limit, offset);
    res.json({
      success: true,
      data: listings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/foods/:id - Update food listing
 */
router.put('/:id', async (req, res) => {
  try {
    const listing = await FoodListingService.updateListingStatus(req.params.id, req.body.status);
    if (!listing) {
      return res.status(404).json({ error: 'Food listing not found' });
    }

    res.json({
      success: true,
      message: 'Food listing updated',
      data: listing
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/foods/availability - Get availability statistics
 */
router.get('/stats/availability', async (req, res) => {
  try {
    const stats = await FoodListingService.getAvailabilityByCategory();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
