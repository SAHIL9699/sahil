import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Components - Import these first before lazy
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';

// Pages - Lazy load for performance
const HomePage = lazy(() => import('./pages/HomePage'));
const RestaurantDashboard = lazy(() => import('./pages/RestaurantDashboard'));
const NGODashboard = lazy(() => import('./pages/NGODashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const RestaurantRegister = lazy(() => import('./pages/RestaurantRegister'));
const NGORegister = lazy(() => import('./pages/NGORegister'));
const FoodListing = lazy(() => import('./pages/FoodListing'));
const DonationList = lazy(() => import('./pages/DonationList'));
const RouteOptimization = lazy(() => import('./pages/RouteOptimization'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Loading fallback
const Loading = () => <div className="flex items-center justify-center min-h-screen"><p>Loading...</p></div>;

function App() {
  const [userType, setUserType] = React.useState(localStorage.getItem('userType') || null);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  return (
    <Router>
      <div className="flex h-screen bg-light">
        {userType && <Sidebar userType={userType} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />}
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar userType={userType} setUserType={setUserType} onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          
          <main className="flex-1 overflow-auto">
            <Suspense fallback={<Loading />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage setUserType={setUserType} />} />
                <Route path="/register/restaurant" element={<RestaurantRegister setUserType={setUserType} />} />
                <Route path="/register/ngo" element={<NGORegister setUserType={setUserType} />} />

                {/* Restaurant Routes */}
                {userType === 'restaurant' && (
                  <>
                    <Route path="/dashboard/restaurant" element={<RestaurantDashboard />} />
                    <Route path="/food-listings" element={<FoodListing />} />
                    <Route path="/donations" element={<DonationList />} />
                  </>
                )}

                {/* NGO Routes */}
                {userType === 'ngo' && (
                  <>
                    <Route path="/dashboard/ngo" element={<NGODashboard />} />
                    <Route path="/donations" element={<DonationList />} />
                    <Route path="/routes" element={<RouteOptimization />} />
                  </>
                )}

                {/* Admin Routes */}
                {userType === 'admin' && (
                  <>
                    <Route path="/dashboard/admin" element={<AdminDashboard />} />
                    <Route path="/all-donations" element={<DonationList />} />
                    <Route path="/routes" element={<RouteOptimization />} />
                  </>
                )}

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>

          <Footer />
        </div>
      </div>
    </Router>
  );
}

export default App;
