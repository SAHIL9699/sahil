import React, { useState, useEffect } from 'react';
import { FiMapPin, FiLoader, FiTruck, FiCheckCircle } from 'react-icons/fi';
import { routeAPI } from '../services/api';

export default function RouteOptimization() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  const userType = localStorage.getItem('userType');

  useEffect(() => {
    fetchRoutes();
  }, [filter]);

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const response = await routeAPI.getByStatus(filter);
      setRoutes(response.data);
    } catch (error) {
      console.error('Failed to fetch routes:', error);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    assigned: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-indigo-100 text-indigo-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold text-dark">Delivery Routes</h1>
        <p className="text-gray-600 mt-1">Track and manage optimized delivery routes</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {['pending', 'assigned', 'in_progress', 'completed'].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
              filter === status
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status.replace('_', ' ').toUpperCase()}
          </button>
        ))}
      </div>

      {/* Routes List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <FiLoader className="animate-spin w-8 h-8 text-primary" />
        </div>
      ) : routes.length === 0 ? (
        <div className="bg-white rounded-xl p-12 border border-gray-100 text-center">
          <FiMapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 font-semibold">No routes found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {routes.map((route) => (
            <div key={route._id} className="bg-white rounded-xl p-6 border border-gray-100 hover:shadow-lg transition">
              <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <FiTruck className="w-6 h-6 text-primary" />
                    <div>
                      <h3 className="font-display font-bold text-lg text-dark">
                        Route {route._id.slice(-6).toUpperCase()}
                      </h3>
                      <p className="text-sm text-gray-600">{route.waypoints?.length || 0} stops</p>
                    </div>
                  </div>
                </div>

                <span className={`px-4 py-2 font-semibold text-sm rounded-full ${statusColors[route.status] || statusColors.pending}`}>
                  {route.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>

              {/* Route Details */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-gray-600 text-xs font-semibold">TOTAL DISTANCE</p>
                  <p className="text-dark font-bold text-lg">{(route.totalDistance || 0).toFixed(1)} km</p>
                </div>
                <div>
                  <p className="text-gray-600 text-xs font-semibold">ESTIMATED TIME</p>
                  <p className="text-dark font-bold text-lg">{route.estimatedDuration || 0} min</p>
                </div>
                <div>
                  <p className="text-gray-600 text-xs font-semibold">TOTAL QUANTITY</p>
                  <p className="text-dark font-bold text-lg">{route.totalQuantity || 0} kg</p>
                </div>
                <div>
                  <p className="text-gray-600 text-xs font-semibold">OPTIMIZATION SCORE</p>
                  <p className="text-dark font-bold text-lg">{(route.optimizationScore || 0).toFixed(0)}%</p>
                </div>
                <div>
                  <p className="text-gray-600 text-xs font-semibold">DONATIONS</p>
                  <p className="text-dark font-bold text-lg">{route.donations?.length || 0}</p>
                </div>
              </div>

              {/* Waypoints */}
              {route.waypoints && route.waypoints.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-600 mb-2">Waypoints:</p>
                  <div className="flex flex-wrap gap-2">
                    {route.waypoints.map((waypoint, i) => (
                      <div key={i} className="px-3 py-2 bg-gray-100 rounded-lg text-sm">
                        <p className="font-semibold text-dark">Stop {waypoint.sequence}</p>
                        <p className="text-xs text-gray-600">{waypoint.type}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Driver Info */}
              {route.driverId && (
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Driver ID: {route.driverId}</p>
                    <p className="text-sm font-semibold text-gray-600">Vehicle: {route.vehicleType}</p>
                  </div>
                  {route.status === 'completed' && (
                    <FiCheckCircle className="w-6 h-6 text-success" />
                  )}
                </div>
              )}

              {/* Action Button */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <button className="w-full px-4 py-2 border border-primary text-primary font-semibold rounded-lg hover:bg-primary/5 transition">
                  View Route Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
