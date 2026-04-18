# Smart Food Waste Redistribution System

A comprehensive backend system that intelligently connects surplus restaurant food to NGOs using advanced algorithms for matching and delivery route optimization.

## 🎯 Features

### Core Features
- **Restaurant Surplus Food Listing**: Restaurants can list available surplus food with details
- **NGO Matching**: Intelligent algorithm matches food to appropriate NGOs based on preferences and location
- **Delivery Route Optimization**: Optimizes delivery routes using multiple algorithms
- **Real-time Tracking**: Track donations from listing to delivery
- **Impact Analytics**: Comprehensive dashboard showing social and environmental impact

### Algorithms
- **Greedy Matching Algorithm**: Matches food donations to best-fit NGOs
- **Dijkstra's Shortest Path**: Finds optimal paths between locations
- **Graph TSP (Nearest Neighbor Heuristic)**: Efficiently solves route optimization
- **Multi-objective Optimization**: Balances distance, time, and vehicle capacity

### Key Capabilities
- Geospatial queries (find restaurants/NGOs nearby)
- Food category preferences and dietary requirements matching
- Availability window alignment
- Success rate tracking
- Route efficiency metrics and carbon footprint calculation

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## 🚀 Installation

1. **Clone/Extract Project**
   ```bash
   cd "food wastage"
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Environment Variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/food-waste-redistribution
   GOOGLE_MAPS_API_KEY=your_api_key
   ```

4. **Start MongoDB**
   ```bash
   # On Windows (if using MongoDB Community)
   mongod
   ```

5. **Run the Server**
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

   Server will be available at: `http://localhost:5000`

## 📚 Project Structure

```
src/
├── algorithms/          # Core optimization algorithms
│   ├── distance.js      # Distance calculations (Haversine)
│   ├── matching.js      # NGO matching algorithms
│   ├── shortestPath.js  # Graph and Dijkstra's algorithm
│   └── routeOptimization.js  # Route optimization
├── models/              # MongoDB schemas
│   ├── Restaurant.js
│   ├── NGO.js
│   ├── FoodListing.js
│   ├── Donation.js
│   └── DeliveryRoute.js
├── services/            # Business logic layer
│   ├── RestaurantService.js
│   ├── NGOService.js
│   ├── FoodListingService.js
│   ├── DonationService.js
│   └── DeliveryRouteService.js
├── routes/              # API endpoints
│   ├── restaurantRoutes.js
│   ├── ngoRoutes.js
│   ├── foodListingRoutes.js
│   ├── donationRoutes.js
│   ├── deliveryRouteRoutes.js
│   └── dashboardRoutes.js
├── middleware/          # Express middleware
│   ├── errorHandler.js
│   └── validators.js
├── config/              # Configuration
│   ├── database.js
│   └── constants.js
└── index.js            # Main application entry point
```

## 🔌 API Endpoints

### Restaurants
- `POST /api/restaurants` - Register new restaurant
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/:id` - Get restaurant details
- `GET /api/restaurants/:id/stats` - Get donation statistics
- `GET /api/restaurants/:id/foods` - Get active food listings
- `GET /api/restaurants/nearby/:lat/:lng` - Find nearby restaurants

### NGOs
- `POST /api/ngos` - Register new NGO
- `GET /api/ngos` - Get all NGOs
- `GET /api/ngos/:id` - Get NGO details
- `GET /api/ngos/:id/stats` - Get statistics
- `GET /api/ngos/:id/capacity/:quantity` - Check storage capacity
- `GET /api/ngos/nearby/:lat/:lng` - Find nearby NGOs

### Food Listings
- `POST /api/foods` - Create food listing
- `GET /api/foods` - Get all active listings
- `GET /api/foods/urgent` - Get urgent (expiring soon) listings
- `GET /api/foods/category/:category` - Get by category
- `GET /api/foods/search` - Search with filters

### Donations
- `POST /api/donations` - Create donation from food listing
- `GET /api/donations` - Get all donations
- `GET /api/donations/:id` - Get donation details
- `GET /api/donations/:status` - Get by status
- `PUT /api/donations/:id/status` - Update status
- `POST /api/donations/:id/feedback` - Add feedback

### Delivery Routes
- `POST /api/routes/optimize` - Create optimized routes
- `POST /api/routes/optimize-pending` - Optimize all pending donations
- `GET /api/routes` - Get all routes
- `GET /api/routes/:id` - Get route details
- `PUT /api/routes/:id/assign` - Assign driver
- `PUT /api/routes/:id/start` - Start delivery
- `PUT /api/routes/:id/complete` - Mark complete

### Dashboard
- `GET /api/dashboard/overview` - Dashboard overview
- `GET /api/dashboard/impact` - Social impact metrics
- `GET /api/dashboard/top-restaurants` - Top restaurants
- `GET /api/dashboard/top-ngos` - Top NGOs
- `GET /api/dashboard/efficiency` - Route efficiency analysis

## 🧮 Algorithm Details

### Matching Algorithm
Calculates a score (0-100) based on:
- **Distance** (30%): Closer is better, capped at NGO's max distance
- **Food Category** (40%): Match between donation and NGO preferences
- **Availability** (20%): Food expiry time vs NGO operating hours
- **Success Rate** (10%): NGO's historical success rate

### Route Optimization
1. **Greedy Approach**: Builds routes by always selecting closest next destination
2. **Multi-objective**: Balances distance, time, and vehicle capacity
3. **Efficiency Calculation**: Quantity per km and quantity per minute

### Distance Calculation
Uses Haversine formula for great-circle distances between coordinates.

## 📊 Data Models

### Restaurant
- Location (geospatial)
- Surplus food categories
- Operating hours
- Verification status
- Donation statistics

### NGO
- Location (geospatial)
- Food preferences and dietary requirements
- Storage capacity
- Beneficiary count
- Special needs (elderly, children, homeless, etc.)

### Food Listing
- Category and description
- Quantity and unit
- Expiry time
- Nutritional info and allergens
- Dietary tags
- Status tracking

### Donation
- Links food, restaurant, and NGO
- Matching score
- Distance calculation
- Delivery tracking
- Feedback and ratings

### Delivery Route
- Waypoints (restaurants and NGOs)
- Total distance and estimated time
- Vehicle capacity and type
- Optimization score
- Driver assignment

## 🔑 Key Constants

Categories, statuses, and configuration values are centralized in `src/config/constants.js`.

### Food Categories
`bakery`, `prepared_meals`, `vegetables`, `fruits`, `dairy`, `meat`, `beverages`, `packaged`, `other`

### Donation Status
`created` → `assigned` → `in_transit` → `delivered`

### Route Status
`planned` → `optimized` → `assigned` → `in_progress` → `completed`

## 📈 Impact Metrics

The system tracks:
- **Food Saved**: kg of food redistributed
- **Meals Provided**: Estimated number of meals
- **CO2 Prevented**: kg of carbon emissions avoided
- **Restaurants Involved**: Number of partnering restaurants
- **NGOs Served**: Number of beneficiary organizations
- **Route Efficiency**: km vs quantity delivered

## 🧪 Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch
```

## 🔒 Security

- CORS configuration for cross-origin requests
- Helmet.js for HTTP headers security
- Input validation middleware
- Error handling and logging

## 🚢 Deployment

### Production Checklist
1. Set `NODE_ENV=production`
2. Configure production MongoDB URI
3. Set secure CORS origins
4. Enable HTTPS
5. Configure logging
6. Set up monitoring

### Docker Support
Create a `Dockerfile` for containerization (template can be generated).

## 📝 API Examples

### Register Restaurant
```bash
curl -X POST http://localhost:5000/api/restaurants \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pizza Palace",
    "email": "pizza@example.com",
    "phone": "+1234567890",
    "location": {
      "type": "Point",
      "coordinates": [-73.9857, 40.7484]
    },
    "cuisineTypes": ["Italian", "Pizza"]
  }'
```

### Register NGO
```bash
curl -X POST http://localhost:5000/api/ngos \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Food for All",
    "email": "foodforall@example.com",
    "phone": "+1234567890",
    "location": {
      "type": "Point",
      "coordinates": [-73.9857, 40.7484]
    },
    "beneficiaryCount": 500
  }'
```

### Create Food Listing
```bash
curl -X POST http://localhost:5000/api/foods \
  -H "Content-Type: application/json" \
  -d '{
    "restaurantId": "60d5ec49f1b2c72b8c8e4a1a",
    "category": "prepared_meals",
    "description": "Pizza slices - leftover from lunch rush",
    "quantity": 10,
    "unit": "pieces",
    "expiryTime": "2024-04-18T20:00:00Z"
  }'
```

### Match and Create Donations
```bash
curl -X POST http://localhost:5000/api/donations \
  -H "Content-Type: application/json" \
  -d '{
    "foodListingId": "60d5ec49f1b2c72b8c8e4a2b"
  }'
```

### Optimize Routes
```bash
curl -X POST http://localhost:5000/api/routes/optimize-pending \
  -H "Content-Type: application/json" \
  -d '{
    "algorithm": "greedy",
    "constraints": {
      "maxDistance": 100,
      "maxTime": 240,
      "vehicleCapacity": 50
    }
  }'
```

## 📊 Dashboard Access

Visit `http://localhost:5000/api/dashboard/overview` to get a comprehensive overview of the system's activity and impact.

## 🐛 Troubleshooting

### MongoDB Connection Failed
- Ensure MongoDB service is running
- Check `MONGODB_URI` in `.env`
- Verify network connectivity

### Port Already in Use
```bash
# Change PORT in .env file
PORT=5001
```

### CORS Errors
- Update `CORS_ORIGIN` in `.env`
- Ensure frontend is running on configured origin

## 🤝 Contributing

Contributions are welcome! Please follow:
1. Create feature branches
2. Write tests for new features
3. Maintain code style
4. Submit pull requests

## 📄 License

MIT License - see LICENSE file for details

## 📧 Support

For issues and questions, please create an issue in the repository.

---

**Built with ❤️ to reduce food waste and fight hunger**
