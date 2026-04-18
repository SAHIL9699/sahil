/**
 * Donation Routes
 */

const express = require('express');
const router = express.Router();
const DonationService = require('../services/DonationService');

/**
 * POST /api/donations - Create donation from food listing
 */
router.post('/', async (req, res) => {
  try {
    const { foodListingId } = req.body;

    if (!foodListingId) {
      return res.status(400).json({ error: 'Food listing ID required' });
    }

    const donations = await DonationService.matchAndCreateDonations(foodListingId);
    res.status(201).json({
      success: true,
      message: `Created ${donations.length} donation matches`,
      data: donations
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/donations - Get all donations
 */
router.get('/', async (req, res) => {
  try {
    const status = req.query.status || 'created';
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const donations = await DonationService.getDonationsByStatus(status, limit, offset);
    res.json({
      success: true,
      data: donations,
      pagination: { limit, offset }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/donations/:id - Get donation by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const donation = await DonationService.getDonationById(req.params.id);
    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    res.json({
      success: true,
      data: donation
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/donations/restaurant/:restaurantId - Get donations from restaurant
 */
router.get('/restaurant/:restaurantId', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const donations = await DonationService.getDonationsByRestaurant(req.params.restaurantId, limit, offset);
    res.json({
      success: true,
      data: donations
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/donations/ngo/:ngoId - Get donations received by NGO
 */
router.get('/ngo/:ngoId', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const donations = await DonationService.getDonationsByNGO(req.params.ngoId, limit, offset);
    res.json({
      success: true,
      data: donations
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/donations/:id/status - Update donation status
 */
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status required' });
    }

    const donation = await DonationService.updateDonationStatus(req.params.id, status);
    res.json({
      success: true,
      message: 'Donation status updated',
      data: donation
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/donations/:id/feedback - Add feedback to donation
 */
router.post('/:id/feedback', async (req, res) => {
  try {
    const { rating, comment, foodQuality, quantityAccuracy } = req.body;

    const donation = await DonationService.addFeedback(req.params.id, {
      rating,
      comment,
      foodQuality,
      quantityAccuracy
    });

    res.json({
      success: true,
      message: 'Feedback added successfully',
      data: donation
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/donations/:id - Cancel donation
 */
router.delete('/:id', async (req, res) => {
  try {
    const { reason } = req.body;

    const donation = await DonationService.cancelDonation(req.params.id, reason);
    res.json({
      success: true,
      message: 'Donation cancelled',
      data: donation
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/donations/stats - Get donation statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await DonationService.getStatistics();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
