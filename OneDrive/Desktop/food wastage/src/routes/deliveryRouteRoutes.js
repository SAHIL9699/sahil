/**
 * Delivery Route Routes
 */

const express = require('express');
const router = express.Router();
const DeliveryRouteService = require('../services/DeliveryRouteService');
const Donation = require('../models/Donation');

/**
 * POST /api/routes/optimize - Create optimized routes from pending donations
 */
router.post('/optimize', async (req, res) => {
  try {
    const { donations, algorithm = 'greedy', constraints = {} } = req.body;

    if (!donations || donations.length === 0) {
      return res.status(400).json({ error: 'Donations array required' });
    }

    const routes = await DeliveryRouteService.optimizeAndCreateRoutes(donations, algorithm, constraints);
    res.status(201).json({
      success: true,
      message: `Created ${routes.length} optimized routes`,
      data: routes
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/routes/optimize-pending - Optimize all pending donations
 */
router.post('/optimize-pending', async (req, res) => {
  try {
    const algorithm = req.body.algorithm || 'greedy';
    const constraints = req.body.constraints || {};

    // Get all pending donations
    const donations = await Donation.find({ status: 'created' }).populate(['restaurantId', 'ngoId', 'foodListingId']);

    if (donations.length === 0) {
      return res.status(400).json({ message: 'No pending donations to optimize' });
    }

    const routes = await DeliveryRouteService.optimizeAndCreateRoutes(donations, algorithm, constraints);
    res.status(201).json({
      success: true,
      message: `Created ${routes.length} optimized routes from ${donations.length} donations`,
      data: routes
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/routes - Get all routes
 */
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;
    const filters = {
      status: req.query.status,
      date: req.query.date
    };

    const routes = await DeliveryRouteService.getAllRoutes(filters, limit, offset);
    res.json({
      success: true,
      data: routes,
      pagination: { limit, offset }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/routes/:id - Get route by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const route = await DeliveryRouteService.getRouteById(req.params.id);
    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }

    res.json({
      success: true,
      data: route
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/routes/status/:status - Get routes by status
 */
router.get('/status/:status', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const routes = await DeliveryRouteService.getRoutesByStatus(req.params.status, limit, offset);
    res.json({
      success: true,
      data: routes
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/routes/driver/:driverId - Get routes for specific driver
 */
router.get('/driver/:driverId', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const routes = await DeliveryRouteService.getDriverRoutes(req.params.driverId, limit, offset);
    res.json({
      success: true,
      data: routes
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/routes/:id/status - Update route status
 */
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status required' });
    }

    const route = await DeliveryRouteService.updateRouteStatus(req.params.id, status);
    res.json({
      success: true,
      message: 'Route status updated',
      data: route
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/routes/:id/assign - Assign driver to route
 */
router.put('/:id/assign', async (req, res) => {
  try {
    const { driverId, vehicleType } = req.body;

    if (!driverId) {
      return res.status(400).json({ error: 'Driver ID required' });
    }

    const route = await DeliveryRouteService.assignDriver(req.params.id, driverId, vehicleType);
    res.json({
      success: true,
      message: 'Driver assigned to route',
      data: route
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/routes/:id/start - Start route delivery
 */
router.put('/:id/start', async (req, res) => {
  try {
    const route = await DeliveryRouteService.startRoute(req.params.id);
    res.json({
      success: true,
      message: 'Route started',
      data: route
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/routes/:id/complete - Complete route delivery
 */
router.put('/:id/complete', async (req, res) => {
  try {
    const { actualDuration } = req.body;

    const route = await DeliveryRouteService.completeRoute(req.params.id, actualDuration);
    res.json({
      success: true,
      message: 'Route completed',
      data: route
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/routes/:id/efficiency - Calculate route efficiency
 */
router.get('/:id/efficiency', async (req, res) => {
  try {
    const efficiency = await DeliveryRouteService.calculateEfficiency(req.params.id);
    res.json({
      success: true,
      data: efficiency
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/routes/stats - Get route statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const filters = {
      dateRange: req.query.dateRange ? JSON.parse(req.query.dateRange) : undefined
    };

    const stats = await DeliveryRouteService.getRouteStatistics(filters);
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
