import React, { useState, useEffect } from 'react';
import { FiBarChart2, FiTrendingUp, FiMapPin } from 'react-icons/fi';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ngoAPI, donationAPI, dashboardAPI } from '../services/api';

export default function NGODashboard() {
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
        ngoAPI.getStats(userId),
        donationAPI.getByNGO(userId),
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
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold text-dark">NGO Dashboard</h1>
        <p className="text-gray-600 mt-1">Monitor your food donations and impact</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Donations Received</p>
            <FiBarChart2 className="text-primary" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{stats?.totalDonations || 0}</p>
          <p className="text-xs text-gray-500 mt-2">All time</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Quantity Received</p>
            <FiTrendingUp className="text-warning" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{stats?.totalQuantity || 0} kg</p>
          <p className="text-xs text-gray-500 mt-2">Total</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Beneficiaries Served</p>
            <FiTrendingUp className="text-success" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{stats?.beneficiariesServed || 0}</p>
          <p className="text-xs text-gray-500 mt-2">People</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Rating</p>
            <FiBarChart2 className="text-info" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{stats?.rating || 0}/5</p>
          <p className="text-xs text-gray-500 mt-2">Stars</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Donations Over Time */}
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <h3 className="font-semibold text-lg mb-4 text-dark">Donations Trend (30 days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid stroke="#f0f0f0" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="received" stroke="#10B981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Quantity Distribution */}
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <h3 className="font-semibold text-lg mb-4 text-dark">Quantity by Food Type</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid stroke="#f0f0f0" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="quantity" fill="#10B981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Donations */}
      <div className="bg-white rounded-xl p-6 border border-gray-100">
        <h3 className="font-semibold text-lg mb-4 text-dark">Recent Donations</h3>
        <div className="space-y-3">
          {donations.slice(0, 5).map((item) => (
            <div key={item._id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition">
              <div className="flex-1">
                <p className="font-semibold text-dark">{item.foodListingId?.category || 'Food'}</p>
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  <FiMapPin className="w-4 h-4" /> {item.quantity} {item.foodListingId?.unit || 'units'}
                </p>
              </div>
              <div className="text-right">
                <span className={`px-3 py-1 font-semibold text-sm rounded-full ${
                  item.status === 'delivered' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                }`}>
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
