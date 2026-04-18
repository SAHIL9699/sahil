/**
 * Restaurant Routes
 */

const express = require('express');
const router = express.Router();
const RestaurantService = require('../services/RestaurantService');

/**
 * POST /api/restaurants - Create new restaurant
 */
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, location, cuisineTypes } = req.body;

    if (!name || !email || !phone || !location) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const restaurant = await RestaurantService.createRestaurant(req.body);
    res.status(201).json({
      success: true,
      message: 'Restaurant created successfully',
      data: restaurant
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/restaurants - Get all restaurants
 */
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const restaurants = await RestaurantService.getAllRestaurants(limit, offset);
    res.json({
      success: true,
      data: restaurants,
      pagination: { limit, offset, total: restaurants.length }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/restaurants/verified - Get verified restaurants
 */
router.get('/verified', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const restaurants = await RestaurantService.getVerifiedRestaurants(limit, offset);
    res.json({
      success: true,
      data: restaurants
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/restaurants/:id - Get restaurant by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await RestaurantService.getRestaurantById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    res.json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/restaurants/:id/stats - Get restaurant donation statistics
 */
router.get('/:id/stats', async (req, res) => {
  try {
    const stats = await RestaurantService.getDonationStats(req.params.id);
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/restaurants/:id/foods - Get active food listings
 */
router.get('/:id/foods', async (req, res) => {
  try {
    const foods = await RestaurantService.getActiveFoodListings(req.params.id);
    res.json({
      success: true,
      data: foods
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/restaurants/:id - Update restaurant
 */
router.put('/:id', async (req, res) => {
  try {
    const restaurant = await RestaurantService.updateRestaurant(req.params.id, req.body);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    res.json({
      success: true,
      message: 'Restaurant updated successfully',
      data: restaurant
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/restaurants/nearby/:lat/:lng - Find restaurants nearby
 */
router.get('/nearby/:lat/:lng', async (req, res) => {
  try {
    const { lat, lng } = req.params;
    const maxDistance = parseInt(req.query.maxDistance) || 50;

    const restaurants = await RestaurantService.findNearby([parseFloat(lng), parseFloat(lat)], maxDistance);
    res.json({
      success: true,
      data: restaurants
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
