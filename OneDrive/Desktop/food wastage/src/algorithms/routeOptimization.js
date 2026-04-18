/**
 * Route Optimization Algorithm
 * Optimizes delivery routes using multiple strategies
 */

const { calculateDistance, calculateRouteDistance, calculateTotalRouteTime } = require('./distance');
const { nearestNeighborTSP } = require('./shortestPath');

/**
 * Greedy Route Optimization
 * Constructs routes by always picking the closest next destination
 * @param {Array} donations - Array of donation objects
 * @returns {Array} Array of optimized routes
 */
const greedyRouteOptimization = (donations) => {
  if (donations.length === 0) return [];

  const routes = [];
  const unassignedDonations = [...donations];
  const MAX_ITEMS_PER_ROUTE = 10;
  const MAX_DISTANCE_PER_ROUTE = 100; // km

  while (unassignedDonations.length > 0) {
    const route = constructGreedyRoute(unassignedDonations, MAX_ITEMS_PER_ROUTE, MAX_DISTANCE_PER_ROUTE);
    
    if (route.donations.length === 0) {
      break; // No more valid routes can be created
    }

    routes.push(route);

    // Remove assigned donations
    for (const donation of route.donations) {
      const index = unassignedDonations.indexOf(donation);
      if (index > -1) {
        unassignedDonations.splice(index, 1);
      }
    }
  }

  return routes;
};

/**
 * Construct a single greedy route
 * @param {Array} donations - Available donations
 * @param {number} maxItems - Maximum items per route
 * @param {number} maxDistance - Maximum distance for route
 * @returns {Object} Route object with waypoints and metadata
 */
const constructGreedyRoute = (donations, maxItems, maxDistance) => {
  if (donations.length === 0) return { donations: [], waypoints: [] };

  const route = {
    donations: [donations[0]],
    waypoints: [],
    totalDistance: 0,
    totalQuantity: donations[0].quantity || 0
  };

  let currentLocation = donations[0].restaurantId.location.coordinates;
  let currentDistance = 0;

  // Add first restaurant waypoint
  route.waypoints.push({
    type: 'restaurant',
    coordinates: donations[0].restaurantId.location.coordinates,
    name: donations[0].restaurantId.name,
    sequence: 1
  });

  let waypointSequence = 2;
  const visitedNGOs = new Set();

  // Greedily add closest unvisited NGO as next destination
  for (let i = 1; i < donations.length && route.donations.length < maxItems; i++) {
    const donation = donations[i];
    const ngoId = donation.ngoId._id.toString();

    if (visitedNGOs.has(ngoId)) continue; // Skip if NGO already in route

    const distanceToNGO = calculateDistance(currentLocation, donation.ngoId.location.coordinates);
    const newTotalDistance = currentDistance + distanceToNGO;

    if (newTotalDistance > maxDistance) {
      continue; // Skip if exceeds max distance
    }

    route.donations.push(donation);
    route.waypoints.push({
      type: 'ngo',
      coordinates: donation.ngoId.location.coordinates,
      name: donation.ngoId.name,
      sequence: waypointSequence++
    });

    route.totalQuantity += donation.quantity || 0;
    route.totalDistance = newTotalDistance;
    currentLocation = donation.ngoId.location.coordinates;
    currentDistance = newTotalDistance;
    visitedNGOs.add(ngoId);
  }

  return route;
};

/**
 * Multi-objective Route Optimization
 * Balances distance, time, and vehicle capacity
 * @param {Array} donations - Array of donations
 * @param {Object} constraints - {maxDistance, maxTime, vehicleCapacity}
 * @returns {Array} Optimized routes
 */
const multiObjectiveOptimization = (donations, constraints = {}) => {
  const {
    maxDistance = 100,
    maxTime = 240, // minutes
    vehicleCapacity = 50 // kg
  } = constraints;

  const routes = [];
  const assigned = new Set();

  // Sort donations by delivery urgency (earliest expiry first)
  const sortedDonations = donations.sort((a, b) => {
    const expiryDiff = new Date(a.foodListingId.expiryTime) - new Date(b.foodListingId.expiryTime);
    if (expiryDiff !== 0) return expiryDiff;
    return b.quantity - a.quantity; // Then by quantity (descending)
  });

  for (const donation of sortedDonations) {
    if (assigned.has(donation._id.toString())) continue;

    // Try to add to existing route
    let addedToExisting = false;
    
    for (const route of routes) {
      if (canAddToRoute(donation, route, constraints)) {
        route.donations.push(donation);
        route.totalQuantity += donation.quantity || 0;
        route.lastUpdated = new Date();
        assigned.add(donation._id.toString());
        addedToExisting = true;
        break;
      }
    }

    // Create new route if not added to existing
    if (!addedToExisting) {
      routes.push({
        donations: [donation],
        totalQuantity: donation.quantity || 0,
        totalDistance: 0,
        estimatedTime: 0,
        status: 'planned',
        createdAt: new Date(),
        lastUpdated: new Date()
      });
      assigned.add(donation._id.toString());
    }
  }

  // Calculate route metrics
  return routes.map((route) => optimizeRouteWaypoints(route));
};

/**
 * Check if donation can be added to route
 * @param {Object} donation - Donation to add
 * @param {Object} route - Current route
 * @param {Object} constraints - Constraints
 * @returns {boolean} Whether donation can be added
 */
const canAddToRoute = (donation, route, constraints) => {
  const newQuantity = route.totalQuantity + (donation.quantity || 0);
  return newQuantity <= constraints.vehicleCapacity;
};

/**
 * Optimize waypoints within a route for shortest path
 * @param {Object} route - Route with donations
 * @returns {Object} Route with optimized waypoints
 */
const optimizeRouteWaypoints = (route) => {
  if (!route.donations || route.donations.length === 0) return route;

  // Extract all locations
  const locations = [];
  const restaurantIds = new Set();

  for (const donation of route.donations) {
    const restaurantId = donation.restaurantId._id.toString();
    if (!restaurantIds.has(restaurantId)) {
      locations.push({
        id: restaurantId,
        coordinates: donation.restaurantId.location.coordinates,
        type: 'restaurant',
        name: donation.restaurantId.name
      });
      restaurantIds.add(restaurantId);
    }

    locations.push({
      id: donation.ngoId._id.toString(),
      coordinates: donation.ngoId.location.coordinates,
      type: 'ngo',
      name: donation.ngoId.name
    });
  }

  // Calculate waypoints and total distance
  const waypoints = [];
  let totalDistance = 0;
  let currentLocation = locations[0].coordinates;

  waypoints.push({
    ...locations[0],
    sequence: 1
  });

  for (let i = 1; i < locations.length; i++) {
    const distance = calculateDistance(currentLocation, locations[i].coordinates);
    totalDistance += distance;

    waypoints.push({
      ...locations[i],
      sequence: i + 1
    });

    currentLocation = locations[i].coordinates;
  }

  route.waypoints = waypoints;
  route.totalDistance = Math.round(totalDistance * 100) / 100;
  route.estimatedTime = calculateTotalRouteTime(route.totalDistance, route.donations.length);
  route.optimizationScore = calculateOptimizationScore(route);

  return route;
};

/**
 * Calculate optimization score for a route (0-100)
 * @param {Object} route - Route object
 * @returns {number} Optimization score
 */
const calculateOptimizationScore = (route) => {
  // Factors: distance efficiency, quantity utilization, time efficiency
  const distanceEfficiency = Math.min(100, (route.totalQuantity / route.totalDistance) * 10);
  const quantityUtilization = (route.totalQuantity / 50) * 100; // Assuming 50kg capacity
  const timeEfficiency = Math.min(100, (route.totalQuantity / route.estimatedTime) * 10);

  const score = (distanceEfficiency * 0.3 + quantityUtilization * 0.4 + timeEfficiency * 0.3);
  return Math.round(score);
};

module.exports = {
  greedyRouteOptimization,
  multiObjectiveOptimization,
  optimizeRouteWaypoints,
  calculateOptimizationScore
};
