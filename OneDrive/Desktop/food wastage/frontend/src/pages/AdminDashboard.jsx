import React, { useState, useEffect } from 'react';
import { FiBarChart2, FiTrendingUp, FiUsers } from 'react-icons/fi';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { dashboardAPI } from '../services/api';

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [impact, setImpact] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [topRestaurants, setTopRestaurants] = useState([]);
  const [topNGOs, setTopNGOs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [overviewRes, impactRes, chartRes, restaurantsRes, ngosRes] = await Promise.all([
        dashboardAPI.getOverview(),
        dashboardAPI.getImpact(),
        dashboardAPI.getDailyStats(30),
        dashboardAPI.getTopRestaurants(10),
        dashboardAPI.getTopNGOs(10)
      ]);

      setOverview(overviewRes.data);
      setImpact(impactRes.data);
      setChartData(chartRes.data);
      setTopRestaurants(restaurantsRes.data);
      setTopNGOs(ngosRes.data);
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
        <h1 className="font-display text-4xl font-bold text-dark">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">System-wide analytics and performance metrics</p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Total Restaurants</p>
            <FiUsers className="text-primary" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{overview?.totalRestaurants || 0}</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Total NGOs</p>
            <FiUsers className="text-warning" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{overview?.totalNGOs || 0}</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Total Donations</p>
            <FiBarChart2 className="text-success" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{overview?.totalDonations || 0}</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Total Quantity</p>
            <FiTrendingUp className="text-info" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{impact?.totalFood || 0} kg</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm font-semibold">Beneficiaries</p>
            <FiUsers className="text-error" />
          </div>
          <p className="text-3xl font-display font-bold text-dark">{impact?.beneficiaries || 0}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Donation Trend */}
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <h3 className="font-semibold text-lg mb-4 text-dark">System Donations (30 days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid stroke="#f0f0f0" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="donations" stroke="#10B981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Quantity Trend */}
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <h3 className="font-semibold text-lg mb-4 text-dark">Quantity Redistributed</h3>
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

      {/* Top Performers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Restaurants */}
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <h3 className="font-semibold text-lg mb-4 text-dark">Top Restaurants</h3>
          <div className="space-y-3">
            {topRestaurants.map((rest, i) => (
              <div key={i} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                <div>
                  <p className="font-semibold text-dark">{rest.name}</p>
                  <p className="text-xs text-gray-600">{rest.totalDonations} donations</p>
                </div>
                <span className="text-sm font-bold text-primary">{rest.totalQuantity} kg</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top NGOs */}
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <h3 className="font-semibold text-lg mb-4 text-dark">Top NGOs</h3>
          <div className="space-y-3">
            {topNGOs.map((ngo, i) => (
              <div key={i} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                <div>
                  <p className="font-semibold text-dark">{ngo.name}</p>
                  <p className="text-xs text-gray-600">{ngo.totalDonations} donations received</p>
                </div>
                <span className="text-sm font-bold text-success">{ngo.rating}/5 ⭐</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
