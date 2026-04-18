import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiLogOut, FiUser } from 'react-icons/fi';
import { GiLeafSwirl } from 'react-icons/gi';

export default function Navbar({ userType, setUserType, onMenuClick }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('userType');
    localStorage.removeItem('userId');
    setUserType(null);
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition">
            <div className="bg-gradient-to-r from-primary to-secondary p-2 rounded-lg">
                <GiLeafSwirl className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-display font-bold text-lg text-dark">FoodShare</h1>
              <p className="text-xs text-gray-500">Food Redistribution</p>
            </div>
          </Link>

          {/* Center Navigation */}
          {userType && (
            <div className="hidden md:flex gap-8 items-center">
              {userType === 'restaurant' && (
                <>
                  <Link to="/dashboard/restaurant" className="text-gray-600 hover:text-primary transition">Dashboard</Link>
                  <Link to="/food-listings" className="text-gray-600 hover:text-primary transition">My Foods</Link>
                  <Link to="/donations" className="text-gray-600 hover:text-primary transition">Donations</Link>
                </>
              )}
              {userType === 'ngo' && (
                <>
                  <Link to="/dashboard/ngo" className="text-gray-600 hover:text-primary transition">Dashboard</Link>
                  <Link to="/donations" className="text-gray-600 hover:text-primary transition">Donations</Link>
                  <Link to="/routes" className="text-gray-600 hover:text-primary transition">Routes</Link>
                </>
              )}
              {userType === 'admin' && (
                <>
                  <Link to="/dashboard/admin" className="text-gray-600 hover:text-primary transition">Dashboard</Link>
                  <Link to="/all-donations" className="text-gray-600 hover:text-primary transition">Donations</Link>
                  <Link to="/routes" className="text-gray-600 hover:text-primary transition">Routes</Link>
                </>
              )}
            </div>
          )}

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {userType ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition"
                >
                  <FiUser className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700 hidden sm:inline capitalize">{userType}</span>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 z-50">
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 flex items-center gap-2 transition rounded-lg"
                    >
                      <FiLogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => navigate('/register/restaurant')}
                  className="px-3 py-2 text-primary border border-primary rounded-lg hover:bg-primary hover:text-white transition text-sm"
                >
                  Restaurant
                </button>
                <button
                  onClick={() => navigate('/register/ngo')}
                  className="px-3 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition text-sm"
                >
                  NGO
                </button>
              </div>
            )}

            <button
              onClick={onMenuClick}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <FiMenu className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
