/**
 * Matching Algorithm
 * Matches food donations to NGOs based on multiple criteria
 */

const { MATCHING_WEIGHTS } = require('../config/constants');
const { calculateDistance } = require('./distance');

/**
 * Calculate matching score between food and NGO
 * @param {Object} food - Food listing document
 * @param {Object} ngo - NGO document
 * @param {Object} restaurant - Restaurant document
 * @returns {number} Matching score (0-100)
 */
const calculateMatchingScore = (food, ngo, restaurant) => {
  let score = 0;

  // 1. Distance Score (closer = better)
  const distanceScore = calculateDistanceScore(restaurant.location.coordinates, ngo.location.coordinates, ngo.maxDeliveryDistance);
  score += distanceScore * MATCHING_WEIGHTS.DISTANCE;

  // 2. Food Category Match
  const categoryScore = calculateCategoryMatchScore(food.category, ngo.foodPreferences);
  score += categoryScore * MATCHING_WEIGHTS.FOOD_CATEGORY_MATCH;

  // 3. Availability Window Match
  const availabilityScore = calculateAvailabilityScore(food.expiryTime, ngo.operatingHours);
  score += availabilityScore * MATCHING_WEIGHTS.AVAILABILITY_WINDOW;

  // 4. Past Success Rate
  const successScore = ngo.averageSuccessRate;
  score += successScore * MATCHING_WEIGHTS.PAST_SUCCESS_RATE;

  return Math.round(score * 100) / 100;
};

/**
 * Calculate distance score based on distance
 * @param {Array} restaurantCoords - [longitude, latitude]
 * @param {Array} ngoCoords - [longitude, latitude]
 * @param {number} maxDistance - Maximum acceptable distance in km
 * @returns {number} Distance score (0-100)
 */
const calculateDistanceScore = (restaurantCoords, ngoCoords, maxDistance) => {
  const distance = calculateDistance(restaurantCoords, ngoCoords);
  
  if (distance > maxDistance) {
    return 0; // NGO is too far
  }

  // Closer is better - score decreases with distance
  return (1 - distance / maxDistance) * 100;
};

/**
 * Calculate how well food category matches NGO preferences
 * @param {string} foodCategory - Food category
 * @param {Array} ngoPreferences - Array of preferred food categories
 * @returns {number} Match score (0-100)
 */
const calculateCategoryMatchScore = (foodCategory, ngoPreferences) => {
  if (!ngoPreferences || ngoPreferences.length === 0) {
    return 100; // NGO accepts all categories
  }

  return ngoPreferences.includes(foodCategory) ? 100 : 0;
};

/**
 * Calculate if food availability aligns with NGO operating hours
 * @param {Date} expiryTime - Food expiry time
 * @param {Object} ngoHours - NGO operating hours {openTime, closeTime}
 * @returns {number} Availability score (0-100)
 */
const calculateAvailabilityScore = (expiryTime, ngoHours) => {
  if (!ngoHours || !ngoHours.openTime || !ngoHours.closeTime) {
    return 50; // Neutral score if no operating hours specified
  }

  const now = new Date();
  const timeUntilExpiry = expiryTime - now;
  const hoursUntilExpiry = timeUntilExpiry / (1000 * 60 * 60);

  // If expiry is more than 4 hours away, it's in good standing
  return Math.min(100, (hoursUntilExpiry / 4) * 100);
};

/**
 * Find best matching NGOs for a food listing using greedy approach
 * @param {Object} food - Food listing document
 * @param {Object} restaurant - Restaurant document
 * @param {Array} ngos - Array of NGO documents
 * @param {number} topN - Number of top matches to return (default 5)
 * @returns {Array} Array of matching NGOs with scores, sorted by score descending
 */
const findBestMatches = (food, restaurant, ngos, topN = 5) => {
  const matches = ngos
    .map((ngo) => ({
      ngo,
      score: calculateMatchingScore(food, ngo, restaurant)
    }))
    .filter((match) => match.score > 0) // Only include positive matches
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);

  return matches;
};

/**
 * Greedy matching algorithm - matches each food listing to the best NGO
 * @param {Array} foods - Array of food listings
 * @param {Array} restaurants - Array of restaurants
 * @param {Array} ngos - Array of NGOs
 * @returns {Array} Array of matches with food, ngo, and matching score
 */
const greedyMatching = (foods, restaurants, ngos) => {
  const matches = [];
  const usedNGOs = new Set();

  // Sort foods by expiry time (earliest first - handle urgent cases first)
  const sortedFoods = [...foods].sort((a, b) => a.expiryTime - b.expiryTime);

  for (const food of sortedFoods) {
    const restaurant = restaurants.find((r) => r._id.toString() === food.restaurantId.toString());
    
    if (!restaurant) continue;

    // Find best matching NGO that hasn't been used yet for this round
    const availableNGOs = ngos.filter((ngo) => !usedNGOs.has(ngo._id.toString()));
    const bestMatches = findBestMatches(food, restaurant, availableNGOs, 1);

    if (bestMatches.length > 0) {
      const { ngo, score } = bestMatches[0];
      matches.push({
        food,
        ngo,
        restaurant,
        matchingScore: score
      });
      usedNGOs.add(ngo._id.toString());
    }
  }

  return matches;
};

module.exports = {
  calculateMatchingScore,
  calculateDistanceScore,
  calculateCategoryMatchScore,
  calculateAvailabilityScore,
  findBestMatches,
  greedyMatching
};
