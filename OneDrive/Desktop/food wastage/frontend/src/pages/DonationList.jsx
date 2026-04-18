import React, { useState, useEffect } from 'react';
import { FiFilter, FiLoader, FiTrendingUp, FiMapPin } from 'react-icons/fi';
import { donationAPI } from '../services/api';

export default function DonationList() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('created');
  const [sortBy, setSortBy] = useState('recent');

  const userId = localStorage.getItem('userId');
  const userType = localStorage.getItem('userType');

  useEffect(() => {
    fetchDonations();
  }, [filter]);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      let response;

      if (userType === 'restaurant') {
        response = await donationAPI.getByRestaurant(userId);
      } else if (userType === 'ngo') {
        response = await donationAPI.getByNGO(userId);
      } else {
        response = await donationAPI.getAll(filter);
      }

      let sorted = response.data;
      if (sortBy === 'recent') {
        sorted = sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else if (sortBy === 'distance') {
        sorted = sorted.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      }

      setDonations(sorted);
    } catch (error) {
      console.error('Failed to fetch donations:', error);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    created: 'bg-blue-100 text-blue-800',
    matched: 'bg-purple-100 text-purple-800',
    confirmed: 'bg-yellow-100 text-yellow-800',
    in_transit: 'bg-indigo-100 text-indigo-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold text-dark">Donations</h1>
        <p className="text-gray-600 mt-1">Track and manage food donations</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 flex gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <FiFilter className="text-gray-600" />
            <span className="text-sm font-semibold text-gray-600">Filter:</span>
          </div>
          {['created', 'matched', 'in_transit', 'delivered'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
                filter === status
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <span className="text-sm font-semibold text-gray-600 self-center">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary"
          >
            <option value="recent">Most Recent</option>
            <option value="distance">Distance</option>
          </select>
        </div>
      </div>

      {/* Donations List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <FiLoader className="animate-spin w-8 h-8 text-primary" />
        </div>
      ) : donations.length === 0 ? (
        <div className="bg-white rounded-xl p-12 border border-gray-100 text-center">
          <FiTrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 font-semibold">No donations found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {donations.map((donation) => (
            <div key={donation._id} className="bg-white rounded-xl p-6 border border-gray-100 hover:shadow-lg transition">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-display font-bold text-lg text-dark">
                      {donation.foodListingId?.category || 'Food'}
                    </h3>
                    <span className={`px-3 py-1 font-semibold text-xs rounded-full ${statusColors[donation.status] || statusColors.created}`}>
                      {donation.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600 font-semibold">Quantity</p>
                      <p className="text-dark font-bold">{donation.quantity} {donation.foodListingId?.unit || 'units'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 font-semibold">Matching Score</p>
                      <p className="text-dark font-bold">{donation.matchingScore?.toFixed(0) || 0}%</p>
                    </div>
                    <div>
                      <p className="text-gray-600 font-semibold">Distance</p>
                      <p className="text-dark font-bold flex items-center gap-1">
                        <FiMapPin className="w-4 h-4" /> {(donation.distance || 0).toFixed(1)} km
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 font-semibold">Created</p>
                      <p className="text-dark font-bold">{new Date(donation.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="px-4 py-2 border border-primary text-primary font-semibold rounded-lg hover:bg-primary/5 transition">
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
