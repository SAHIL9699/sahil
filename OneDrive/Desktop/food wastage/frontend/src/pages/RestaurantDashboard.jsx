import React, { useState, useEffect } from 'react';
import { FiPlus, FiBarChart2, FiTrendingUp } from 'react-icons/fi';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { restaurantAPI, donationAPI, dashboardAPI } from '../services/api';

export default function RestaurantDashboard() {
  const [stats, setStats] = useState(null);
  const [donations, setDonations] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, donationsRes, dashboardRes] = await Promise.all([
        restaurantAPI.getStats(userId),
        restaurantAPI.getFoods(userId),
        dashboardAPI.getDailyStats(30)
      ]);

      setStats(statsRes.data);
      setDonations(donationsRes.data);
      setChartData(dashboardRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="font-display text-4xl font-bold text-dark">Restaurant Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's your performance overview.</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg transition">
          <FiPlus /> List New Food
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Total Donations</p>
            <FiBarChart2 className="text-primary" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{stats?.totalDonations || 0}</p>
          <p className="text-xs text-gray-500 mt-2">All time</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Total Quantity</p>
            <FiTrendingUp className="text-warning" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{stats?.totalQuantityDonated || 0} kg</p>
          <p className="text-xs text-gray-500 mt-2">Redistributed</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Success Rate</p>
            <FiTrendingUp className="text-success" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{stats?.successRate || 0}%</p>
          <p className="text-xs text-gray-500 mt-2">Current</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Active Listings</p>
            <FiBarChart2 className="text-info" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{donations.length}</p>
          <p className="text-xs text-gray-500 mt-2">Available</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Donation Trend */}
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <h3 className="font-semibold text-lg mb-4 text-dark">Donation Trend (30 days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid stroke="#f0f0f0" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="donations" stroke="#10B981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Quantity Distribution */}
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <h3 className="font-semibold text-lg mb-4 text-dark">Quantity by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={chartData} dataKey="quantity" cx="50%" cy="50%" outerRadius={100} label>
                <Cell fill="#10B981" />
                <Cell fill="#F59E0B" />
                <Cell fill="#3B82F6" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Donations */}
      <div className="bg-white rounded-xl p-6 border border-gray-100">
        <h3 className="font-semibold text-lg mb-4 text-dark">Recent Food Listings</h3>
        <div className="space-y-4">
          {donations.slice(0, 5).map((item) => (
            <div key={item._id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition">
              <div>
                <p className="font-semibold text-dark">{item.category}</p>
                <p className="text-sm text-gray-600">{item.quantity} {item.unit}</p>
              </div>
              <div className="text-right">
                <span className="px-3 py-1 bg-success/10 text-success font-semibold text-sm rounded-full">Available</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
