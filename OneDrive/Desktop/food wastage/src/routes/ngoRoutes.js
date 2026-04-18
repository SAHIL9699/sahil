/**
 * NGO Routes
 */

const express = require('express');
const router = express.Router();
const NGOService = require('../services/NGOService');

/**
 * POST /api/ngos - Create new NGO
 */
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, location, beneficiaryCount } = req.body;

    if (!name || !email || !phone || !location) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const ngo = await NGOService.createNGO(req.body);
    res.status(201).json({
      success: true,
      message: 'NGO created successfully',
      data: ngo
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/ngos - Get all NGOs
 */
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const ngos = await NGOService.getAllNGOs(limit, offset);
    res.json({
      success: true,
      data: ngos,
      pagination: { limit, offset }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/ngos/active - Get active NGOs
 */
router.get('/active', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const ngos = await NGOService.getActiveNGOs(limit, offset);
    res.json({
      success: true,
      data: ngos
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/ngos/:id - Get NGO by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const ngo = await NGOService.getNGOById(req.params.id);
    if (!ngo) {
      return res.status(404).json({ error: 'NGO not found' });
    }

    res.json({
      success: true,
      data: ngo
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/ngos/:id/stats - Get NGO statistics
 */
router.get('/:id/stats', async (req, res) => {
  try {
    const stats = await NGOService.getDonationStats(req.params.id);
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/ngos/:id/capacity - Check NGO capacity
 */
router.get('/:id/capacity/:quantity', async (req, res) => {
  try {
    const hasCapacity = await NGOService.hasCapacity(req.params.id, parseFloat(req.params.quantity));
    res.json({
      success: true,
      data: { hasCapacity }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/ngos/:id - Update NGO
 */
router.put('/:id', async (req, res) => {
  try {
    const ngo = await NGOService.updateNGO(req.params.id, req.body);
    if (!ngo) {
      return res.status(404).json({ error: 'NGO not found' });
    }

    res.json({
      success: true,
      message: 'NGO updated successfully',
      data: ngo
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/ngos/nearby/:lat/:lng - Find NGOs nearby
 */
router.get('/nearby/:lat/:lng', async (req, res) => {
  try {
    const { lat, lng } = req.params;
    const maxDistance = parseInt(req.query.maxDistance) || 50;

    const ngos = await NGOService.findNearby([parseFloat(lng), parseFloat(lat)], maxDistance);
    res.json({
      success: true,
      data: ngos
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/ngos/category/:category - Find NGOs by food preference
 */
router.get('/category/:category', async (req, res) => {
  try {
    const ngos = await NGOService.findByFoodPreference(req.params.category);
    res.json({
      success: true,
      data: ngos
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
