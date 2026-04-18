# FoodShare Frontend - Professional UI/UX

A modern, responsive React-based frontend for the Smart Food Waste Redistribution System with professional UI/UX design.

## 🎨 Features

### Professional UI/UX
- **Modern Design**: Clean, intuitive interface with Tailwind CSS
- **Responsive Layout**: Perfect on mobile, tablet, and desktop
- **Dark/Light Theme Support**: Professional color scheme (Green primary, warm accents)
- **Smooth Animations**: Framer Motion for fluid interactions
- **Professional Typography**: Poppins for headings, Inter for body text

### User Portals

#### 1. **Public Landing Page**
- Hero section with impact metrics
- How it works explanation
- Sign-up CTAs for restaurants and NGOs
- System-wide statistics

#### 2. **Restaurant Portal**
- **Dashboard**: Real-time donation statistics and trends
- **Food Listings**: Create and manage surplus food listings
- **Donation Tracking**: Monitor matched donations and their status
- **Analytics**: Charts showing donation trends and impact

#### 3. **NGO Portal**
- **Dashboard**: Beneficiary impact and donation metrics
- **Donation Management**: View and accept incoming donations
- **Route Tracking**: Monitor delivery routes and status
- **Analytics**: Historical data and performance metrics

#### 4. **Admin Dashboard**
- **System Overview**: Total restaurants, NGOs, donations, and impact
- **Analytics**: System-wide trends and performance
- **Top Performers**: Best restaurants and NGOs
- **Route Management**: View all optimization routes

## 🛠️ Tech Stack

```
Frontend:
- React 18.2.0 - Modern React with Hooks
- React Router 6.11.0 - Client-side routing
- Tailwind CSS 3.3.0 - Utility-first CSS framework
- Axios 1.4.0 - HTTP client for API calls
- Recharts 2.10.3 - Beautiful charts and graphs
- React Icons 4.10.1 - Icon library
- Zustand 4.3.9 - State management
- React Hot Toast 2.4.1 - Toast notifications
- Framer Motion 10.16.4 - Animations
- React Hook Form 7.45.0 - Form management
```

## 📦 Installation & Setup

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation Steps

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Update .env with API URL
REACT_APP_API_URL=http://localhost:5000/api

# Start development server
npm start
```

The app will open at `http://localhost:3000`

## 📁 Project Structure

```
frontend/
├── public/
│   └── index.html              # Main HTML file
├── src/
│   ├── components/
│   │   ├── Navbar.jsx          # Top navigation bar
│   │   ├── Footer.jsx          # Footer component
│   │   └── Sidebar.jsx         # Side navigation
│   ├── pages/
│   │   ├── HomePage.jsx        # Landing page
│   │   ├── RestaurantRegister.jsx
│   │   ├── NGORegister.jsx
│   │   ├── RestaurantDashboard.jsx
│   │   ├── NGODashboard.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── FoodListing.jsx     # Manage food listings
│   │   ├── DonationList.jsx    # Track donations
│   │   ├── RouteOptimization.jsx # View delivery routes
│   │   └── NotFound.jsx        # 404 page
│   ├── services/
│   │   └── api.js              # API client and endpoints
│   ├── hooks/                  # Custom React hooks
│   ├── context/                # React Context (if needed)
│   ├── styles/
│   │   └── index.css           # Global styles
│   ├── assets/                 # Images, icons
│   ├── App.jsx                 # Main app component
│   └── index.js                # Entry point
├── tailwind.config.js          # Tailwind configuration
├── postcss.config.js           # PostCSS configuration
├── package.json                # Dependencies
└── .env.example                # Environment template
```

## 🎯 Key Pages & Features

### 1. **Home Page** (`HomePage.jsx`)
- Impact statistics (meals redistributed, active restaurants, NGOs)
- Feature highlights
- Call-to-action buttons
- Professional hero section

### 2. **Restaurant Dashboard** (`RestaurantDashboard.jsx`)
- Total donations stats
- Quantity donated metrics
- Success rate tracking
- Active listings count
- 30-day donation trends (line chart)
- Recent food listings
- Add new food listing button

### 3. **NGO Dashboard** (`NGODashboard.jsx`)
- Donations received tracking
- Quantity metrics
- Beneficiaries served
- Rating/review system
- Donation trend charts
- Recent donations list

### 4. **Admin Dashboard** (`AdminDashboard.jsx`)
- 5 KPI cards (restaurants, NGOs, donations, quantity, beneficiaries)
- System-wide analytics
- Top performing restaurants & NGOs
- 30-day system trends
- Impact metrics

### 5. **Food Listings** (`FoodListing.jsx`)
- Create new food listings with form
- Manage existing listings
- Search by category/description
- Delete/cancel listings
- Display expiry times

### 6. **Donations** (`DonationList.jsx`)
- Filter by status (created, matched, in_transit, delivered)
- Sort options (recent, distance)
- Matching scores
- Distance display
- Status badges

### 7. **Route Optimization** (`RouteOptimization.jsx`)
- View optimized delivery routes
- Route details (distance, time, quantity)
- Optimization scores
- Waypoint visualization
- Driver assignment info
- Status tracking

## 🎨 Design System

### Colors
```
Primary Green: #10B981 (Main brand color)
Secondary Green: #059669 (Hover states)
Accent Yellow: #F59E0B (Highlights)
Dark Gray: #1F2937 (Text)
Light Gray: #F9FAFB (Background)
Success: #10B981
Warning: #F59E0B
Error: #EF4444
Info: #3B82F6
```

### Typography
```
Headings: Poppins (Bold - 600, 700, 800)
Body: Inter (Regular - 300-700)
Font Sizes: Responsive (sm, base, lg, xl, 2xl, etc.)
Line Height: 1.6 for readability
```

### Components
- **Buttons**: Primary (filled), Secondary (outlined)
- **Cards**: White background with border and shadow on hover
- **Forms**: Clean inputs with focus states
- **Tables**: Responsive with proper spacing
- **Charts**: Recharts with smooth animations

## 🔌 API Integration

The frontend connects to the backend API at `localhost:5000/api`

### API Services Implemented

```javascript
// Restaurant APIs
restaurantAPI.register(data)
restaurantAPI.getAll(limit, offset)
restaurantAPI.getStats(id)
restaurantAPI.getFoods(id)

// NGO APIs
ngoAPI.register(data)
ngoAPI.getAll()
ngoAPI.getStats(id)
ngoAPI.nearby(lat, lng, distance)

// Food Listing APIs
foodAPI.create(data)
foodAPI.getActive()
foodAPI.search(params)
foodAPI.getUrgent(hours)

// Donation APIs
donationAPI.getAll(status)
donationAPI.getByRestaurant(id)
donationAPI.getByNGO(id)
donationAPI.updateStatus(id, status)

// Route APIs
routeAPI.getAll()
routeAPI.getByStatus(status)
routeAPI.getById(id)

// Dashboard APIs
dashboardAPI.getOverview()
dashboardAPI.getImpact()
dashboardAPI.getDailyStats(days)
```

## 🚀 Available Scripts

```bash
# Start development server (http://localhost:3000)
npm start

# Build for production
npm run build

# Run tests
npm test

# Eject configuration (one-way operation)
npm run eject
```

## 🔒 Authentication

Currently, the app uses localStorage for user state:
```javascript
localStorage.setItem('userType', 'restaurant|ngo|admin')
localStorage.setItem('userId', user_id)
```

For production, implement JWT token-based authentication.

## 📊 Charts & Visualizations

Using Recharts for:
- Line charts (trends over time)
- Bar charts (quantity comparisons)
- Pie charts (distribution)
- Responsive design with mobile support

## 🎓 Best Practices Implemented

✅ Component-based architecture
✅ Proper state management with React Hooks
✅ Responsive design (mobile-first approach)
✅ Error handling and toast notifications
✅ Loading states and spinners
✅ Clean separation of concerns
✅ Reusable components
✅ Professional UI/UX patterns
✅ Accessibility considerations
✅ Performance optimization

## 🤝 Backend Integration

This frontend works with the Node.js/Express backend:
- **Backend URL**: http://localhost:5000
- **API Base**: http://localhost:5000/api
- **70+ Endpoints** fully implemented and documented

## 📈 Future Enhancements

- [ ] Real-time notifications with WebSockets
- [ ] Google Maps integration for route visualization
- [ ] Payment gateway integration
- [ ] Advanced filtering and search
- [ ] User profile customization
- [ ] Mobile app (React Native)
- [ ] Dark mode toggle
- [ ] Internationalization (i18n)
- [ ] Advanced reporting

## 📝 License

MIT License - Feel free to use and modify

## 💬 Support

For issues or questions, please contact: info@foodshare.com

---

**Created with ❤️ for reducing food waste and fighting hunger**
