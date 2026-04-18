import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiLoader } from 'react-icons/fi';
import { restaurantAPI } from '../services/api';

export default function RestaurantRegister({ setUserType }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    latitude: '',
    longitude: '',
    cuisineTypes: [],
  });

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    if (name === 'cuisineTypes') {
      setFormData(prev => ({
        ...prev,
        cuisineTypes: checked
          ? [...prev.cuisineTypes, value]
          : prev.cuisineTypes.filter(c => c !== value)
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...formData,
        location: {
          type: 'Point',
          coordinates: [parseFloat(formData.longitude), parseFloat(formData.latitude)]
        }
      };
      delete data.latitude;
      delete data.longitude;

      const response = await restaurantAPI.register(data);
      localStorage.setItem('userId', response.data._id);
      localStorage.setItem('userType', 'restaurant');
      setUserType('restaurant');
      alert('Registration successful!');
      navigate('/dashboard/restaurant');
    } catch (error) {
      alert(error.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-light py-12">
      <div className="max-w-2xl mx-auto px-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-primary mb-8 hover:opacity-70 transition"
        >
          <FiArrowLeft /> Back to Home
        </button>

        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <h1 className="font-display text-3xl font-bold text-dark mb-2">Register Your Restaurant</h1>
          <p className="text-gray-600 mb-8">Join the food redistribution network and reduce waste</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Restaurant Name */}
            <div>
              <label className="block text-sm font-semibold text-dark mb-2">Restaurant Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Your restaurant name"
              />
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="email@restaurant.com"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-semibold text-dark mb-2">Address *</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Street address"
              />
            </div>

            {/* Location */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">Latitude *</label>
                <input
                  type="number"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  required
                  step="0.0001"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="40.7128"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">Longitude *</label>
                <input
                  type="number"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  required
                  step="0.0001"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="-74.0060"
                />
              </div>
            </div>

            {/* Cuisine Types */}
            <div>
              <label className="block text-sm font-semibold text-dark mb-4">Cuisine Types</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {['Italian', 'Asian', 'Mexican', 'Indian', 'American', 'Mediterranean'].map(cuisine => (
                  <label key={cuisine} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="cuisineTypes"
                      value={cuisine}
                      checked={formData.cuisineTypes.includes(cuisine)}
                      onChange={handleChange}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-sm text-gray-700">{cuisine}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <FiLoader className="animate-spin" />}
              {loading ? 'Registering...' : 'Register Restaurant'}
            </button>
          </form>

          <p className="text-center text-gray-600 mt-6">
            Already registered? <button onClick={() => navigate('/dashboard/restaurant')} className="text-primary font-semibold hover:underline">Login here</button>
          </p>
        </div>
      </div>
    </div>
  );
}
