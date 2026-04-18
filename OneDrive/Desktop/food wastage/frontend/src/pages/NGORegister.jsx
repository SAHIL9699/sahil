import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiLoader } from 'react-icons/fi';
import { ngoAPI } from '../services/api';

export default function NGORegister({ setUserType }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    registration: '',
    address: '',
    latitude: '',
    longitude: '',
    beneficiaryCount: '',
    storageCapacity: '',
    maxDeliveryDistance: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...formData,
        beneficiaryCount: parseInt(formData.beneficiaryCount),
        storageCapacity: parseInt(formData.storageCapacity),
        maxDeliveryDistance: parseInt(formData.maxDeliveryDistance),
        location: {
          type: 'Point',
          coordinates: [parseFloat(formData.longitude), parseFloat(formData.latitude)]
        }
      };
      delete data.latitude;
      delete data.longitude;

      const response = await ngoAPI.register(data);
      localStorage.setItem('userId', response.data._id);
      localStorage.setItem('userType', 'ngo');
      setUserType('ngo');
      alert('Registration successful!');
      navigate('/dashboard/ngo');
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
          <h1 className="font-display text-3xl font-bold text-dark mb-2">Register Your NGO</h1>
          <p className="text-gray-600 mb-8">Join our network and help communities in need</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* NGO Name */}
            <div>
              <label className="block text-sm font-semibold text-dark mb-2">Organization Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Your organization name"
              />
            </div>

            {/* Email & Registration */}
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
                  placeholder="email@ngo.com"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">Registration Number *</label>
                <input
                  type="text"
                  name="registration"
                  value={formData.registration}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="REG-123456"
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

            {/* Capacity Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">Beneficiary Count *</label>
                <input
                  type="number"
                  name="beneficiaryCount"
                  value={formData.beneficiaryCount}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">Storage Capacity (kg) *</label>
                <input
                  type="number"
                  name="storageCapacity"
                  value={formData.storageCapacity}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="1000"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">Max Delivery Distance (km) *</label>
                <input
                  type="number"
                  name="maxDeliveryDistance"
                  value={formData.maxDeliveryDistance}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="50"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <FiLoader className="animate-spin" />}
              {loading ? 'Registering...' : 'Register NGO'}
            </button>
          </form>

          <p className="text-center text-gray-600 mt-6">
            Already registered? <button onClick={() => navigate('/dashboard/ngo')} className="text-primary font-semibold hover:underline">Login here</button>
          </p>
        </div>
      </div>
    </div>
  );
}
