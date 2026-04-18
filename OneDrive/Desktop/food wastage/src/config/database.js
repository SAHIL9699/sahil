/**
 * Database Configuration and Connection
 */

const mongoose = require('mongoose');

const connectDatabase = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/food-waste-redistribution';
    
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✓ Database connected successfully');
    return mongoose.connection;
  } catch (error) {
    console.error('✗ Database connection error:', error.message);
    process.exit(1);
  }
};

const disconnectDatabase = async () => {
  try {
    await mongoose.disconnect();
    console.log('✓ Database disconnected');
  } catch (error) {
    console.error('✗ Database disconnection error:', error.message);
    process.exit(1);
  }
};

module.exports = {
  connectDatabase,
  disconnectDatabase
};
