/**
 * Main Application Entry Point
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { connectDatabase } = require('./config/database');

// Import routes
const restaurantRoutes = require('./routes/restaurantRoutes');
const ngoRoutes = require('./routes/ngoRoutes');
const foodListingRoutes = require('./routes/foodListingRoutes');
const donationRoutes = require('./routes/donationRoutes');
const deliveryRouteRoutes = require('./routes/deliveryRouteRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Import middleware
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// ===== Middleware =====
// Security
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true
}));

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ===== Health Check =====
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ===== API Routes =====
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/ngos', ngoRoutes);
app.use('/api/foods', foodListingRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/routes', deliveryRouteRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Food Waste Redistribution System',
    version: '1.0.0',
    description: 'Smart system for connecting surplus food to NGOs with optimized delivery routes',
    endpoints: {
      restaurants: '/api/restaurants',
      ngos: '/api/ngos',
      foods: '/api/foods',
      donations: '/api/donations',
      routes: '/api/routes',
      dashboard: '/api/dashboard'
    }
  });
});

// ===== Error Handling =====
app.use(notFoundHandler);
app.use(errorHandler);

// ===== Server Startup =====
const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();

    // Start server
    app.listen(PORT, () => {
      console.log(`\n✓ Server running on port ${PORT}`);
      console.log(`✓ API available at http://localhost:${PORT}`);
      console.log(`✓ Health check at http://localhost:${PORT}/health\n`);
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n✓ SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n✓ SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;
