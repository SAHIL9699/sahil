/**
 * Validation Middleware
 */

/**
 * Validate coordinates format
 */
const validateCoordinates = (req, res, next) => {
  const { coordinates } = req.body;
  
  if (coordinates) {
    if (!Array.isArray(coordinates) || coordinates.length !== 2) {
      return res.status(400).json({ error: 'Coordinates must be an array of [longitude, latitude]' });
    }

    const [lng, lat] = coordinates;
    if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
      return res.status(400).json({ error: 'Invalid coordinate values' });
    }
  }

  next();
};

/**
 * Validate email format
 */
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate email middleware
 */
const validateEmailMiddleware = (req, res, next) => {
  const { email } = req.body;
  
  if (email && !validateEmail(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  next();
};

/**
 * Validate quantity
 */
const validateQuantity = (req, res, next) => {
  const { quantity } = req.body;
  
  if (quantity !== undefined) {
    if (typeof quantity !== 'number' || quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive number' });
    }
  }

  next();
};

/**
 * Validate date format
 */
const validateDate = (date) => {
  return !isNaN(new Date(date).getTime());
};

/**
 * Validate expiry time
 */
const validateExpiryTime = (req, res, next) => {
  const { expiryTime } = req.body;
  
  if (expiryTime) {
    if (!validateDate(expiryTime)) {
      return res.status(400).json({ error: 'Invalid expiry time format' });
    }

    if (new Date(expiryTime) <= new Date()) {
      return res.status(400).json({ error: 'Expiry time must be in the future' });
    }
  }

  next();
};

module.exports = {
  validateCoordinates,
  validateEmail,
  validateEmailMiddleware,
  validateQuantity,
  validateDate,
  validateExpiryTime
};
