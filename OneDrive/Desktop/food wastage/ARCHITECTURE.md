# System Architecture & Algorithm Documentation

## Overview

The Smart Food Waste Redistribution System is built on a layered architecture that separates concerns and enables scalability.

```
┌─────────────────────────────────────────┐
│         API Routes Layer                │
│  (RESTful endpoints for all operations) │
└────────────────────┬────────────────────┘
                     │
┌─────────────────────▼────────────────────┐
│      Services Layer                     │
│  (Business logic & coordination)        │
│  - RestaurantService                    │
│  - NGOService                           │
│  - DonationService                      │
│  - DeliveryRouteService                 │
└─────────────────────┬────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
   ┌────▼───┐   ┌───▼────┐  ┌───▼────┐
   │ Models │   │Algorithm│  │Database│
   │ Layer  │   │ Layer   │  │ Layer  │
   └────────┘   └─────────┘  └────────┘
```

## Algorithm Details

### 1. Matching Algorithm

**Purpose**: Match surplus food donations to the most suitable NGOs

**Algorithm Type**: Weighted Multi-Criteria Decision Analysis (WCDA)

**Input**:
- Food listing with category, quantity, expiry time
- Restaurant location and preferences
- Available NGOs with preferences and capacity

**Output**: 
- List of matching NGOs ranked by matching score

**Scoring Formula**:
```
MatchingScore = (Distance_Score × 0.3) + 
                (Category_Score × 0.4) + 
                (Availability_Score × 0.2) + 
                (Success_Rate × 0.1)
```

**Component Scores**:

**Distance Score**: 
```
If distance > max_distance: score = 0
Else: score = (1 - distance/max_distance) × 100
```

**Category Score**:
```
If food_category ∈ ngo_preferences: score = 100
Else: score = 0
```

**Availability Score**:
```
score = Min(100, (hours_until_expiry/4) × 100)
```

**Example Calculation**:
```
Food: 20kg of prepared meals, expires in 3 hours
NGO: 5km away, accepts prepared meals, 98% success rate

Distance = 5km from NGO, max = 50km
  Distance_Score = (1 - 5/50) × 100 = 90

Category = Prepared meals matches NGO preference
  Category_Score = 100

Availability = 3 hours until expiry, baseline 4 hours
  Availability_Score = Min(100, (3/4) × 100) = 75

Success_Rate = 98

Total = (90 × 0.3) + (100 × 0.4) + (75 × 0.2) + (98 × 0.1)
      = 27 + 40 + 15 + 9.8
      = 91.8/100
```

### 2. Distance Calculation (Haversine Formula)

**Purpose**: Calculate great-circle distance between two geographic points

**Formula**:
```
a = sin²(Δφ/2) + cos φ1 ⋅ cos φ2 ⋅ sin²(Δλ/2)
c = 2 ⋅ atan2(√a, √(1−a))
d = R ⋅ c

where:
  φ = latitude
  λ = longitude
  R = earth's radius (6371 km)
```

**Accuracy**: ±0.5% (suitable for local routing)

**Time Complexity**: O(1)

### 3. Dijkstra's Shortest Path Algorithm

**Purpose**: Find optimal path between two locations

**Time Complexity**: O((V + E) log V) using min-heap

**Use Case**: Finding shortest path from restaurant to NGO when intermediate stops exist

**Pseudocode**:
```
function dijkstra(graph, start, end):
    distances = {vertex: ∞ for vertex in graph}
    distances[start] = 0
    previous = {vertex: null for vertex in graph}
    unvisited = set(graph.vertices)
    
    while unvisited is not empty:
        current = unvisited vertex with min distance
        
        if current == end:
            break
        
        for neighbor in current.neighbors:
            if neighbor in unvisited:
                new_distance = distances[current] + weight(current, neighbor)
                if new_distance < distances[neighbor]:
                    distances[neighbor] = new_distance
                    previous[neighbor] = current
        
        unvisited.remove(current)
    
    return reconstruct_path(previous, start, end)
```

### 4. Route Optimization (Greedy + Nearest Neighbor)

**Problem**: Traveling Salesman Problem (NP-Hard) - optimally route delivery vehicle through multiple stops

**Approach**: Greedy Nearest Neighbor Heuristic

**Algorithm**:
```
1. Start at restaurant (pickup point)
2. Repeat until all NGOs visited:
   a. Find nearest unvisited NGO
   b. Add to route
   c. Move to that NGO
3. Calculate total distance and time
```

**Complexity**: O(n²)

**Approximation Ratio**: Typically within 20-30% of optimal

**Route Optimization Scoring**:
```
Efficiency = (Total_Quantity / Total_Distance) × 10

Score = (Efficiency × 0.3) + 
        (Quantity_Utilization × 0.4) + 
        (Time_Efficiency × 0.3)

where:
  Quantity_Utilization = (Used_Capacity / Max_Capacity) × 100
  Time_Efficiency = (Total_Quantity / Estimated_Time) × 10
```

**Example Route Optimization**:
```
Input:
- 3 donations from Restaurant A
- NGO1: 2km away, needs 10kg
- NGO2: 8km away, needs 15kg
- NGO3: 3km away, needs 8kg
- Vehicle capacity: 50kg

Greedy Solution:
1. Start at Restaurant A (0km)
2. Go to NGO3 (closest: 3km) - total: 3km, quantity: 8kg
3. Go to NGO1 (closest unvisited: 3km away from NGO3) - total: 6km, quantity: 18kg
4. Go to NGO2 (only remaining: 5km away) - total: 11km, quantity: 33kg

Result:
- Total Distance: 11km
- Total Quantity: 33kg (66% utilization)
- Estimated Time: 30 minutes
- Optimization Score: 78/100
```

## Flow Architecture

### Complete Donation Journey

```
┌──────────────────────────────────────────────────────────────┐
│  1. RESTAURANT LISTS FOOD                                    │
│  - Category, quantity, expiry time                           │
└────────────────────┬─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│  2. SYSTEM MATCHES FOOD                                      │
│  - Calculate matching scores for all active NGOs            │
│  - Create donation records with scores                      │
└────────────────────┬─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│  3. ROUTE OPTIMIZATION                                       │
│  - Group donations by location efficiency                   │
│  - Calculate optimal delivery routes                        │
│  - Assign vehicle capacity and time estimates              │
└────────────────────┬─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│  4. ASSIGNMENT                                               │
│  - Assign driver to route                                   │
│  - Set vehicle type and capacity                            │
│  - Send notifications to restaurant & NGOs                  │
└────────────────────┬─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│  5. DELIVERY                                                 │
│  - Driver starts route (in_transit status)                  │
│  - Real-time tracking updates                               │
│  - Confirmation at each stop                                │
└────────────────────┬─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│  6. COMPLETION                                               │
│  - Route marked as completed                                │
│  - Donation statuses updated to delivered                   │
│  - NGO collects feedback                                    │
└────────────────────┬─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│  7. STATISTICS UPDATE                                        │
│  - Update restaurant/NGO stats                               │
│  - Calculate impact metrics                                 │
│  - Store for analytics dashboard                            │
└──────────────────────────────────────────────────────────────┘
```

## Data Flow

```
┌────────────────────┐
│  Frontend (Web/Mobile)
└────────────┬───────┘
             │ REST API (JSON)
             │
┌────────────▼────────────────┐
│  Express Server              │
│  - Route Handlers            │
│  - Request Validation        │
│  - Response Formatting       │
└────────────┬─────────────────┘
             │
┌────────────▼────────────────┐
│  Services Layer              │
│  - Business Logic            │
│  - Algorithm Execution       │
│  - Data Coordination         │
└────────────┬─────────────────┘
             │
┌────────┬───┴────┬────────────┐
│        │        │            │
│   ┌────▼──┐ ┌──▼────┐  ┌───▼────┐
│   │Models │ │Algorithm  │Database│
│   └───────┘ └────────┘  │        │
│                         │ MongoDB│
│                         └────────┘
```

## Scalability Considerations

### Current Bottlenecks
1. **Matching Algorithm**: O(n × m) where n = foods, m = ngos
2. **Route Optimization**: O(n²) for each route

### Future Optimizations
1. **Caching**: Cache matching scores for repeated queries
2. **Background Processing**: Move optimization to background jobs
3. **Database Indexing**: Optimize geospatial queries
4. **Parallel Processing**: Process multiple routes simultaneously
5. **ML Models**: Predictive matching based on historical data

### Projected Capacity
- **Current**: 1,000 donations/day
- **With Optimization**: 10,000 donations/day
- **With ML**: 100,000 donations/day

## Performance Metrics

### Target SLAs
- Matching: < 500ms
- Route Optimization: < 2 seconds
- API Response: < 200ms

### Monitoring
```
Metrics to Track:
- Response times
- Database query times
- Algorithm execution times
- API success rates
- Error rates by endpoint
```

## Security Architecture

```
┌─────────────────────────────────────┐
│  HTTPS/TLS                          │
│  (In-transit encryption)            │
└────────────────┬────────────────────┘
                 │
┌────────────────▼────────────────────┐
│  Input Validation & Sanitization    │
│  (Prevent injection attacks)        │
└────────────────┬────────────────────┘
                 │
┌────────────────▼────────────────────┐
│  Authentication & Authorization     │
│  (Future: JWT/OAuth2)               │
└────────────────┬────────────────────┘
                 │
┌────────────────▼────────────────────┐
│  Database Encryption                │
│  (MongoDB encryption at rest)       │
└─────────────────────────────────────┘
```

## Deployment Architecture

```
┌──────────────────────────────────────────┐
│  Frontend (React/Vue)                    │
│  - Deployed on: Vercel/AWS S3            │
└──────────┬───────────────────────────────┘
           │
┌──────────▼───────────────────────────────┐
│  API Server (Node.js/Express)            │
│  - Deployed on: Heroku/AWS EC2/Railway   │
│  - Horizontal Scaling: Yes               │
│  - Load Balancer: Nginx                  │
└──────────┬───────────────────────────────┘
           │
┌──────────▼───────────────────────────────┐
│  Database (MongoDB)                      │
│  - Deployed on: MongoDB Atlas            │
│  - Replication: 3-node cluster           │
│  - Backup: Automated daily               │
└──────────────────────────────────────────┘
```

---

**Note**: This architecture is designed to be scalable and maintainable. Regular reviews and optimizations are recommended as the system grows.
