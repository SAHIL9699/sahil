# Quick Start Guide

Get the Food Waste Redistribution System up and running in 5 minutes!

## Prerequisites

- Node.js 14+ installed
- MongoDB installed locally or create a free MongoDB Atlas account
- npm or yarn package manager

## Step 1: Setup (2 minutes)

```bash
# Navigate to project directory
cd "food wastage"

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

## Step 2: Configure Database (1 minute)

### Option A: Local MongoDB
```bash
# Make sure MongoDB is running
mongod

# Keep this terminal open or run in background
```

### Option B: MongoDB Atlas (Cloud)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster (M0 Free tier)
4. Get connection string
5. Update `.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/food-waste-redistribution
   ```

## Step 3: Start Server (30 seconds)

```bash
# Development mode (with auto-reload)
npm run dev

# Should see:
# ✓ Database connected successfully
# ✓ Server running on port 5000
```

## Step 4: Test the API (1.5 minutes)

### Health Check
```bash
curl http://localhost:5000/health
```

Should return:
```json
{
  "status": "ok",
  "timestamp": "2024-04-18T10:30:00.000Z"
}
```

### Create a Restaurant
```bash
curl -X POST http://localhost:5000/api/restaurants \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Restaurant",
    "email": "test@restaurant.com",
    "phone": "+1234567890",
    "location": {
      "type": "Point",
      "coordinates": [-73.9857, 40.7484]
    },
    "cuisineTypes": ["Test"]
  }'
```

Response (save the `_id`):
```json
{
  "success": true,
  "message": "Restaurant created successfully",
  "data": {
    "_id": "60d5ec49f1b2c72b8c8e4a1a",
    "name": "Test Restaurant",
    ...
  }
}
```

### Create an NGO
```bash
curl -X POST http://localhost:5000/api/ngos \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test NGO",
    "email": "test@ngo.com",
    "phone": "+1234567890",
    "location": {
      "type": "Point",
      "coordinates": [-73.9700, 40.7300]
    },
    "beneficiaryCount": 500
  }'
```

### List Food
```bash
curl -X POST http://localhost:5000/api/foods \
  -H "Content-Type: application/json" \
  -d '{
    "restaurantId": "YOUR_RESTAURANT_ID",
    "category": "prepared_meals",
    "description": "Chicken rice box",
    "quantity": 10,
    "unit": "kg",
    "expiryTime": "2024-04-18T23:00:00Z"
  }'
```

## Step 5: Explore the Dashboard

Visit in browser:
```
http://localhost:5000
http://localhost:5000/api/dashboard/overview
```

## Common Commands

```bash
# Development with auto-reload
npm run dev

# Production mode
npm start

# Run tests
npm test

# Watch mode tests
npm run test:watch
```

## Project Structure Quick Reference

```
food wastage/
├── src/
│   ├── algorithms/      ← Core optimization logic
│   ├── models/          ← Database schemas
│   ├── services/        ← Business logic
│   ├── routes/          ← API endpoints
│   ├── middleware/      ← Validation & error handling
│   ├── config/          ← Configuration
│   └── index.js         ← Entry point
├── README.md            ← Full documentation
├── API_DOCUMENTATION.md ← API reference
└── package.json         ← Dependencies
```

## Main API Endpoints

### Restaurants
- `POST /api/restaurants` - Register
- `GET /api/restaurants` - List all
- `GET /api/restaurants/:id` - Get details

### NGOs
- `POST /api/ngos` - Register
- `GET /api/ngos` - List all
- `GET /api/ngos/:id` - Get details

### Food Listings
- `POST /api/foods` - Create listing
- `GET /api/foods` - Get available
- `GET /api/foods/urgent` - Get expiring soon

### Donations
- `POST /api/donations` - Create & match
- `GET /api/donations` - View donations
- `GET /api/donations/:id/feedback` - Add feedback

### Routes
- `POST /api/routes/optimize-pending` - Auto-optimize
- `GET /api/routes` - View all routes
- `PUT /api/routes/:id/start` - Start delivery

### Dashboard
- `GET /api/dashboard/overview` - Overview
- `GET /api/dashboard/impact` - Impact metrics
- `GET /api/dashboard/efficiency` - Efficiency stats

## Environment Variables Reference

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/food-waste-redistribution

# API
CORS_ORIGIN=http://localhost:3000
```

## Troubleshooting

### "MongoDB connection error"
```bash
# Check if MongoDB is running
# Windows:
tasklist | findstr mongod

# Mac/Linux:
ps aux | grep mongod

# Start MongoDB if not running:
mongod
```

### "Port 5000 already in use"
```bash
# Change port in .env
PORT=5001

# Or kill process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

### "Cannot find module 'express'"
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. **Read Full Documentation**: Check `README.md`
2. **API Reference**: See `API_DOCUMENTATION.md`
3. **Architecture**: Review `ARCHITECTURE.md`
4. **Integration Examples**: Check `INTEGRATION_EXAMPLES.js`
5. **Connect Frontend**: Build web/mobile app to consume API

## Example Full Workflow

```bash
# 1. Create restaurant
curl -X POST http://localhost:5000/api/restaurants -d {...}
# Returns: restaurant_id

# 2. Create NGO
curl -X POST http://localhost:5000/api/ngos -d {...}
# Returns: ngo_id

# 3. List food
curl -X POST http://localhost:5000/api/foods -d {
  "restaurantId": "restaurant_id",
  ...
}
# Returns: food_id

# 4. Create donations (automatic matching)
curl -X POST http://localhost:5000/api/donations -d {
  "foodListingId": "food_id"
}
# Returns: donation array with matching scores

# 5. Optimize routes
curl -X POST http://localhost:5000/api/routes/optimize-pending -d {}
# Returns: optimized routes

# 6. View impact
curl http://localhost:5000/api/dashboard/impact
# Returns: metrics on food saved, meals provided, CO2 prevented
```

## Need Help?

- Check API_DOCUMENTATION.md for endpoint details
- Review ARCHITECTURE.md for algorithm explanations
- See INTEGRATION_EXAMPLES.js for code samples
- Check error logs in console output

## Performance Tips

- Use nearest-neighbor queries for location-based searches
- Batch process donations during off-peak hours
- Use caching for frequently accessed data
- Monitor response times in production

---

**You're all set!** 🚀 The system is ready to help reduce food waste in your community.
