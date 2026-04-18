import React, { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiLoader, FiSearch } from 'react-icons/fi';
import { foodAPI, restaurantAPI } from '../services/api';

export default function FoodListing() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    quantity: '',
    unit: 'kg',
    expiryTime: '',
  });

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    fetchFoods();
  }, []);

  const fetchFoods = async () => {
    try {
      const response = await restaurantAPI.getFoods(userId);
      setFoods(response.data);
    } catch (error) {
      console.error('Failed to fetch food listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        restaurantId: userId,
        quantity: parseInt(formData.quantity),
        expiryTime: new Date(formData.expiryTime).toISOString(),
      };
      await foodAPI.create(data);
      toast.success('Food listing created!');
      setFormData({ category: '', description: '', quantity: '', unit: 'kg', expiryTime: '' });
      setShowForm(false);
      fetchFoods();
    } catch (error) {
      alert('Failed to create listing');
    }
  };

  const handleDelete = async (id) => {
    try {
      await foodAPI.update(id, { status: 'cancelled' });
      alert('Listing cancelled');
      fetchFoods();
    } catch (error) {
      alert('Failed to cancel listing');
    }
  };

  const filteredFoods = foods.filter(food =>
    food.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    food.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-display text-4xl font-bold text-dark">Food Listings</h1>
          <p className="text-gray-600 mt-1">Manage your surplus food listings</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg transition"
        >
          <FiPlus /> New Listing
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl p-6 border border-gray-100 mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select category</option>
                  {['Vegetables', 'Fruits', 'Grains', 'Proteins', 'Dairy', 'Baked Goods', 'Other'].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">Quantity *</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    required
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary"
                    placeholder="Amount"
                  />
                  <select
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    className="px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary"
                  >
                    <option value="kg">kg</option>
                    <option value="lb">lb</option>
                    <option value="units">units</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-dark mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary"
                rows="3"
                placeholder="Describe the food condition, packaging, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-dark mb-2">Expiry Time *</label>
              <input
                type="datetime-local"
                name="expiryTime"
                value={formData.expiryTime}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg transition"
              >
                Create Listing
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-3 border border-gray-300 text-gray-600 font-semibold rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="mb-6 relative">
        <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search by category or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Listings */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <FiLoader className="animate-spin w-8 h-8 text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredFoods.map((food) => (
            <div key={food._id} className="bg-white rounded-xl p-6 border border-gray-100 hover:shadow-lg transition">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-dark">{food.category}</h3>
                  <p className="text-sm text-gray-600">{food.quantity} {food.unit}</p>
                </div>
                <span className={`px-3 py-1 font-semibold text-xs rounded-full ${
                  food.status === 'available' ? 'bg-success/10 text-success' : 'bg-gray-100 text-gray-600'
                }`}>
                  {food.status}
                </span>
              </div>

              <p className="text-gray-600 text-sm mb-4">{food.description}</p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <span className="text-xs text-gray-500">Expires: {new Date(food.expiryTime).toLocaleString()}</span>
                <button
                  onClick={() => handleDelete(food._id)}
                  className="text-error hover:bg-error/10 p-2 rounded-lg transition"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
