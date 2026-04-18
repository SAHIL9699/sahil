/**
 * Distance Calculation Utility
 * Uses Haversine formula for calculating great-circle distances
 */

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {Array} coord1 - [longitude, latitude]
 * @param {Array} coord2 - [longitude, latitude]
 * @returns {number} Distance in kilometers
 */
const calculateDistance = (coord1, coord2) => {
  const toRad = (x) => (x * Math.PI) / 180;

  const lat1 = coord1[1];
  const lon1 = coord1[0];
  const lat2 = coord2[1];
  const lon2 = coord2[0];

  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 100) / 100; // Round to 2 decimal places
};

/**
 * Calculate total distance for a route (sum of distances between waypoints)
 * @param {Array} waypoints - Array of [longitude, latitude] coordinates
 * @returns {number} Total distance in kilometers
 */
const calculateRouteDistance = (waypoints) => {
  if (!waypoints || waypoints.length < 2) return 0;

  let totalDistance = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    totalDistance += calculateDistance(waypoints[i], waypoints[i + 1]);
  }

  return Math.round(totalDistance * 100) / 100;
};

/**
 * Estimate time for travel between two points (assuming 30 km/h average speed in urban areas)
 * @param {number} distanceKm - Distance in kilometers
 * @returns {number} Estimated travel time in minutes
 */
const estimateTravelTime = (distanceKm) => {
  const averageSpeed = 30; // km/h
  const timeInMinutes = (distanceKm / averageSpeed) * 60;
  return Math.ceil(timeInMinutes);
};

/**
 * Calculate total route time including stops
 * @param {number} distanceKm - Total distance in km
 * @param {number} numStops - Number of stops/deliveries
 * @param {number} minutesPerStop - Time at each stop (default 5 minutes)
 * @returns {number} Total time in minutes
 */
const calculateTotalRouteTime = (distanceKm, numStops, minutesPerStop = 5) => {
  const travelTime = estimateTravelTime(distanceKm);
  const stopTime = numStops * minutesPerStop;
  return travelTime + stopTime;
};

module.exports = {
  calculateDistance,
  calculateRouteDistance,
  estimateTravelTime,
  calculateTotalRouteTime
};
