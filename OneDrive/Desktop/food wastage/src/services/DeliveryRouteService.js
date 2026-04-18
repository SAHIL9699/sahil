/**
 * Delivery Route Service
 * Manages route creation, optimization, and tracking
 */

const DeliveryRoute = require('../models/DeliveryRoute');
const Donation = require('../models/Donation');
const { greedyRouteOptimization, multiObjectiveOptimization, optimizeRouteWaypoints } = require('../algorithms/routeOptimization');
const { calculateRouteDistance, calculateTotalRouteTime } = require('../algorithms/distance');

class DeliveryRouteService {
  /**
   * Create optimized routes for pending donations
   */
  static async optimizeAndCreateRoutes(donations, algorithm = 'greedy', constraints = {}) {
    try {
      // Populate donation data
      const populatedDonations = await Promise.all(
        donations.map((d) =>
          Donation.findById(d._id || d).populate(['restaurantId', 'ngoId', 'foodListingId'])
        )
      );

      const filteredDonations = populatedDonations.filter((d) => d !== null);

      if (filteredDonations.length === 0) throw new Error('No valid donations for routing');

      // Choose optimization algorithm
      let routes = [];
      if (algorithm === 'greedy') {
        routes = greedyRouteOptimization(filteredDonations);
      } else if (algorithm === 'multi_objective') {
        routes = multiObjectiveOptimization(filteredDonations, constraints);
      } else {
        routes = greedyRouteOptimization(filteredDonations);
      }

      // Create route documents in database
      const createdRoutes = [];
      for (let i = 0; i < routes.length; i++) {
        const routeData = {
          routeName: `Route-${Date.now()}-${i + 1}`,
          donations: routes[i].donations.map((d) => d._id),
          waypoints: routes[i].waypoints || [],
          totalDistance: routes[i].totalDistance || 0,
          estimatedDuration: routes[i].estimatedTime || 0,
          totalQuantity: routes[i].totalQuantity || 0,
          status: 'optimized',
          optimizationScore: routes[i].optimizationScore || 0,
          metadata: {
            algorithm,
            generatedAt: new Date(),
            optimizationIterations: 1
          }
        };

        const route = await DeliveryRoute.create(routeData);

        // Update donations with route assignment
        await Donation.updateMany(
          { _id: { $in: routes[i].donations.map((d) => d._id) } },
          { assignedRoute: route._id, status: 'assigned' }
        );

        createdRoutes.push(route);
      }

      return createdRoutes;
    } catch (error) {
      throw new Error(`Error creating optimized routes: ${error.message}`);
    }
  }

  /**
   * Get route by ID
   */
  static async getRouteById(routeId) {
    try {
      return await DeliveryRoute.findById(routeId).populate('donations');
    } catch (error) {
      throw new Error(`Error fetching route: ${error.message}`);
    }
  }

  /**
   * Get all routes
   */
  static async getAllRoutes(filters = {}, limit = 100, offset = 0) {
    try {
      const query = {};
      if (filters.status) query.status = filters.status;
      if (filters.date) {
        const startOfDay = new Date(filters.date);
        const endOfDay = new Date(filters.date);
        endOfDay.setHours(23, 59, 59, 999);
        query.createdAt = { $gte: startOfDay, $lte: endOfDay };
      }

      return await DeliveryRoute.find(query)
        .populate('donations')
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Error fetching routes: ${error.message}`);
    }
  }

  /**
   * Update route status
   */
  static async updateRouteStatus(routeId, status) {
    try {
      return await DeliveryRoute.findByIdAndUpdate(
        routeId,
        { status, updatedAt: new Date() },
        { new: true }
      ).populate('donations');
    } catch (error) {
      throw new Error(`Error updating route status: ${error.message}`);
    }
  }

  /**
   * Assign driver to route
   */
  static async assignDriver(routeId, driverId, vehicleType = 'car') {
    try {
      return await DeliveryRoute.findByIdAndUpdate(
        routeId,
        {
          driverId,
          vehicleType,
          status: 'assigned',
          updatedAt: new Date()
        },
        { new: true }
      );
    } catch (error) {
      throw new Error(`Error assigning driver: ${error.message}`);
    }
  }

  /**
   * Start route
   */
  static async startRoute(routeId) {
    try {
      const route = await DeliveryRoute.findByIdAndUpdate(
        routeId,
        {
          status: 'in_progress',
          updatedAt: new Date()
        },
        { new: true }
      );

      // Update all donations in route
      await Donation.updateMany(
        { assignedRoute: routeId },
        { status: 'in_transit' }
      );

      return route;
    } catch (error) {
      throw new Error(`Error starting route: ${error.message}`);
    }
  }

  /**
   * Complete route
   */
  static async completeRoute(routeId, actualDuration) {
    try {
      const route = await DeliveryRoute.findByIdAndUpdate(
        routeId,
        {
          status: 'completed',
          actualDuration,
          completedAt: new Date(),
          updatedAt: new Date()
        },
        { new: true }
      );

      // Update all donations in route
      await Donation.updateMany(
        { assignedRoute: routeId },
        { status: 'delivered', 'deliveryTime.actual': new Date() }
      );

      return route;
    } catch (error) {
      throw new Error(`Error completing route: ${error.message}`);
    }
  }

  /**
   * Calculate route efficiency metrics
   */
  static async calculateEfficiency(routeId) {
    try {
      const route = await DeliveryRoute.findById(routeId);
      if (!route) throw new Error('Route not found');

      const efficiency = (route.totalQuantity / (route.totalDistance + 1)) * 100;
      const timeEfficiency = (route.totalQuantity / (route.estimatedDuration + 1)) * 100;
      const overallScore = (efficiency * 0.6 + timeEfficiency * 0.4);

      await DeliveryRoute.findByIdAndUpdate(routeId, {
        efficiency: Math.round(overallScore)
      });

      return {
        quantityEfficiency: Math.round(efficiency),
        timeEfficiency: Math.round(timeEfficiency),
        overallScore: Math.round(overallScore)
      };
    } catch (error) {
      throw new Error(`Error calculating efficiency: ${error.message}`);
    }
  }

  /**
   * Get routes by status
   */
  static async getRoutesByStatus(status, limit = 100, offset = 0) {
    try {
      return await DeliveryRoute.find({ status })
        .populate('donations')
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Error fetching routes by status: ${error.message}`);
    }
  }

  /**
   * Get routes for specific driver
   */
  static async getDriverRoutes(driverId, limit = 100, offset = 0) {
    try {
      return await DeliveryRoute.find({ driverId })
        .populate('donations')
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Error fetching driver routes: ${error.message}`);
    }
  }

  /**
   * Get route statistics
   */
  static async getRouteStatistics(filters = {}) {
    try {
      const matchStage = { status: 'completed' };

      if (filters.dateRange) {
        matchStage.completedAt = {
          $gte: new Date(filters.dateRange.start),
          $lte: new Date(filters.dateRange.end)
        };
      }

      const stats = await DeliveryRoute.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalRoutes: { $sum: 1 },
            totalDistance: { $sum: '$totalDistance' },
            totalQuantity: { $sum: '$totalQuantity' },
            averageDistance: { $avg: '$totalDistance' },
            averageDuration: { $avg: '$actualDuration' },
            averageEfficiency: { $avg: '$efficiency' },
            averageOptimizationScore: { $avg: '$optimizationScore' }
          }
        }
      ]);

      return stats[0] || {
        totalRoutes: 0,
        totalDistance: 0,
        totalQuantity: 0,
        averageDistance: 0,
        averageDuration: 0,
        averageEfficiency: 0,
        averageOptimizationScore: 0
      };
    } catch (error) {
      throw new Error(`Error fetching route statistics: ${error.message}`);
    }
  }
}

module.exports = DeliveryRouteService;
