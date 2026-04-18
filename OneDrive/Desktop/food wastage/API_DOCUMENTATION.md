# API Documentation

Complete API reference for the Smart Food Waste Redistribution System

## Base URL
```
http://localhost:5000/api
```

## Authentication
Currently, the API does not require authentication. In production, implement JWT or OAuth2.

---

## Restaurants

### Register Restaurant
**POST** `/restaurants`

Creates a new restaurant account.

**Request Body:**
```json
{
  "name": "Pizza Palace",
  "email": "contact@pizzapalace.com",
  "phone": "+1234567890",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "location": {
    "type": "Point",
    "coordinates": [-73.9857, 40.7484]
  },
  "cuisineTypes": ["Italian", "Pizza"],
  "operatingHours": {
    "openTime": "11:00",
    "closeTime": "23:00"
  },
  "surplusFoodCategory": ["prepared_meals", "bakery"],
  "description": "Family-owned Italian restaurant"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Restaurant created successfully",
  "data": { ...restaurant details }
}
```

### Get All Restaurants
**GET** `/restaurants?limit=100&offset=0`

Returns all registered restaurants.

**Query Parameters:**
- `limit` (int): Records per page (default: 100)
- `offset` (int): Pagination offset (default: 0)

**Response:** `200 OK`

### Get Restaurant Details
**GET** `/restaurants/:id`

Returns specific restaurant information.

**Response:** `200 OK`

### Get Restaurant Statistics
**GET** `/restaurants/:id/stats`

Returns donation statistics for the restaurant.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalDonations": 45,
    "totalQuantity": 250.5,
    "successRate": 98.5,
    "averageQuantityPerDonation": 5.5,
    "categories": ["prepared_meals", "bakery"]
  }
}
```

### Get Active Food Listings
**GET** `/restaurants/:id/foods`

Returns food listings currently available from the restaurant.

### Update Restaurant
**PUT** `/restaurants/:id`

Updates restaurant information.

### Find Nearby Restaurants
**GET** `/restaurants/nearby/:lat/:lng?maxDistance=50`

Finds restaurants within specified distance.

**Query Parameters:**
- `maxDistance` (int): Maximum distance in km (default: 50)

---

## NGOs

### Register NGO
**POST** `/ngos`

Creates a new NGO account.

**Request Body:**
```json
{
  "name": "Food for All",
  "email": "contact@foodforall.org",
  "phone": "+1234567890",
  "registrationNumber": "NGO-2024-001",
  "address": { ...address details },
  "location": {
    "type": "Point",
    "coordinates": [-73.9857, 40.7484]
  },
  "beneficiaryCount": 500,
  "foodPreferences": ["vegetables", "fruits", "prepared_meals"],
  "operatingHours": {
    "openTime": "08:00",
    "closeTime": "18:00"
  },
  "storageCapacity": 100,
  "maxDeliveryDistance": 50,
  "dietaryRequirements": ["vegetarian", "gluten-free"],
  "specialNeeds": ["homeless", "elderly", "children"]
}
```

### Get All NGOs
**GET** `/ngos?limit=100&offset=0`

### Get Active NGOs
**GET** `/ngos/active`

Returns verified and active NGOs only.

### Get NGO Details
**GET** `/ngos/:id`

### Get NGO Statistics
**GET** `/ngos/:id/stats`

Returns donation reception statistics.

### Check NGO Capacity
**GET** `/ngos/:id/capacity/:quantity`

Checks if NGO can accept specified quantity.

**Response:**
```json
{
  "success": true,
  "data": {
    "hasCapacity": true
  }
}
```

### Find Nearby NGOs
**GET** `/ngos/nearby/:lat/:lng?maxDistance=50`

### Find NGOs by Food Preference
**GET** `/ngos/category/:category`

---

## Food Listings

### Create Food Listing
**POST** `/foods`

Lists surplus food available for donation.

**Request Body:**
```json
{
  "restaurantId": "60d5ec49f1b2c72b8c8e4a1a",
  "category": "prepared_meals",
  "description": "Pizza slices from lunch service",
  "quantity": 10,
  "unit": "pieces",
  "expiryTime": "2024-04-18T20:00:00Z",
  "availableFrom": "2024-04-18T15:00:00Z",
  "nutritionalInfo": {
    "calories": 300,
    "protein": 12,
    "carbs": 35,
    "fats": 15
  },
  "allergens": ["gluten", "dairy"],
  "dietaryTags": ["vegetarian"],
  "condition": "cooked",
  "notes": "Recently prepared, good condition"
}
```

### Get Active Listings
**GET** `/foods?limit=100&offset=0`

Returns all currently available food listings.

### Search Listings
**GET** `/foods/search?category=bakery&minQuantity=5&dietaryTags=vegan,gluten-free`

**Query Parameters:**
- `category` (string): Food category
- `dietaryTags` (string): Comma-separated tags
- `minQuantity` (number): Minimum quantity

### Get Urgent Listings
**GET** `/foods/urgent?hours=2&limit=100`

Food expiring within specified hours.

**Query Parameters:**
- `hours` (int): Hours threshold (default: 2)

### Get by Category
**GET** `/foods/category/:category?limit=100&offset=0`

### Get Food Details
**GET** `/foods/:id`

### Get from Restaurant
**GET** `/foods/restaurant/:restaurantId`

### Get Availability Statistics
**GET** `/foods/stats/availability`

Returns total quantity available by category.

---

## Donations

### Create Donation
**POST** `/donations`

Matches food to NGO and creates donation record.

**Request Body:**
```json
{
  "foodListingId": "60d5ec49f1b2c72b8c8e4a2b"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Created 3 donation matches",
  "data": [
    {
      "_id": "...",
      "foodListingId": "...",
      "restaurantId": "...",
      "ngoId": "...",
      "quantity": 10,
      "matchingScore": 87.5,
      "status": "created",
      "distance": 2.5
    }
  ]
}
```

### Get Donations
**GET** `/donations?status=created&limit=100&offset=0`

**Query Parameters:**
- `status` (string): created, assigned, in_transit, delivered, failed, cancelled

### Get Donation Details
**GET** `/donations/:id`

### Get Restaurant Donations
**GET** `/donations/restaurant/:restaurantId`

### Get NGO Donations
**GET** `/donations/ngo/:ngoId`

### Update Donation Status
**PUT** `/donations/:id/status`

**Request Body:**
```json
{
  "status": "in_transit"
}
```

### Add Feedback
**POST** `/donations/:id/feedback`

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Food was fresh and good condition",
  "foodQuality": "excellent",
  "quantityAccuracy": "accurate"
}
```

### Cancel Donation
**DELETE** `/donations/:id`

**Request Body:**
```json
{
  "reason": "NGO no longer available"
}
```

### Donation Statistics
**GET** `/donations/stats`

---

## Delivery Routes

### Create Optimized Routes
**POST** `/routes/optimize`

Creates optimized delivery routes from donations.

**Request Body:**
```json
{
  "donations": [
    "60d5ec49f1b2c72b8c8e4a3a",
    "60d5ec49f1b2c72b8c8e4a3b"
  ],
  "algorithm": "greedy",
  "constraints": {
    "maxDistance": 100,
    "maxTime": 240,
    "vehicleCapacity": 50
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Created 2 optimized routes",
  "data": [
    {
      "_id": "...",
      "routeName": "Route-...",
      "donations": [...],
      "waypoints": [...],
      "totalDistance": 15.3,
      "estimatedDuration": 45,
      "totalQuantity": 25,
      "status": "optimized",
      "optimizationScore": 82
    }
  ]
}
```

### Optimize Pending Donations
**POST** `/routes/optimize-pending`

Automatically optimizes all unassigned donations.

### Get All Routes
**GET** `/routes?status=completed&limit=100&offset=0`

### Get Route Details
**GET** `/routes/:id`

### Get Routes by Status
**GET** `/routes/status/:status`

### Get Driver Routes
**GET** `/routes/driver/:driverId`

### Update Route Status
**PUT** `/routes/:id/status`

**Request Body:**
```json
{
  "status": "in_progress"
}
```

### Assign Driver
**PUT** `/routes/:id/assign`

**Request Body:**
```json
{
  "driverId": "driver-123",
  "vehicleType": "car"
}
```

**Vehicle Types:** `bike`, `car`, `van`, `truck`

### Start Route
**PUT** `/routes/:id/start`

Mark route as in progress and update donation statuses.

### Complete Route
**PUT** `/routes/:id/complete`

**Request Body:**
```json
{
  "actualDuration": 48
}
```

### Route Efficiency
**GET** `/routes/:id/efficiency`

**Response:**
```json
{
  "success": true,
  "data": {
    "quantityEfficiency": 89,
    "timeEfficiency": 76,
    "overallScore": 85
  }
}
```

### Route Statistics
**GET** `/routes/stats?dateRange={"start":"2024-04-01","end":"2024-04-30"}`

---

## Dashboard

### Overview
**GET** `/dashboard/overview`

Complete system overview.

### Social Impact
**GET** `/dashboard/impact`

**Response:**
```json
{
  "success": true,
  "data": {
    "totalDonations": 150,
    "totalQuantity": 750,
    "uniqueRestaurants": 25,
    "uniqueNGOs": 15,
    "estimatedMeals": 1500,
    "co2Saved": 1875
  }
}
```

### Top Restaurants
**GET** `/dashboard/top-restaurants?limit=10`

### Top NGOs
**GET** `/dashboard/top-ngos?limit=10`

### Activity Feed
**GET** `/dashboard/activity?limit=20`

### Efficiency Analysis
**GET** `/dashboard/efficiency`

### Daily Statistics
**GET** `/dashboard/daily-stats?days=30`

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Missing required fields"
}
```

### 404 Not Found
```json
{
  "error": "Restaurant not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal Server Error"
}
```

---

## Rate Limiting
Currently not implemented. To be added in production.

## CORS
Cross-origin requests are allowed from configured origins in `.env`.

## Pagination
Most list endpoints support pagination with `limit` and `offset` query parameters.

---

## Status Codes Summary

- `200 OK`: Successful GET, PUT
- `201 Created`: Successful POST
- `204 No Content`: Successful DELETE
- `400 Bad Request`: Invalid input
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

**Last Updated:** April 2024
