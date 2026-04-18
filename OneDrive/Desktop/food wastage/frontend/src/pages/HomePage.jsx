import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowRight, FiUsers, FiTrendingUp, FiAward } from 'react-icons/fi';
import { dashboardAPI } from '../services/api';

export default function HomePage({ setUserType }) {
  const navigate = useNavigate();
  const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchImpact();
  }, []);

  const fetchImpact = async () => {
    try {
      const response = await dashboardAPI.getImpact();
      setImpact(response.data);
    } catch (error) {
      console.error('Error fetching impact:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-light to-white">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20 md:py-32">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="font-display text-5xl md:text-6xl font-bold text-dark mb-6 leading-tight">
              Stop Food Waste, <span className="text-gradient bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Save Lives</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              FoodShare connects restaurants with surplus food to NGOs and communities in need. Using AI-powered matching and route optimization, we reduce food waste while fighting hunger.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setUserType('restaurant');
                  localStorage.setItem('userType', 'restaurant');
                  navigate('/register/restaurant');
                }}
                className="px-8 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg transition flex items-center gap-2"
              >
                For Restaurants <FiArrowRight />
              </button>
              <button
                onClick={() => {
                  setUserType('ngo');
                  localStorage.setItem('userType', 'ngo');
                  navigate('/register/ngo');
                }}
                className="px-8 py-3 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary/5 transition flex items-center gap-2"
              >
                For NGOs <FiArrowRight />
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-square bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl flex items-center justify-center overflow-hidden">
              <div className="text-center">
                <div className="text-6xl font-display font-bold text-primary mb-2">
                  {impact?.totalFood || 0}
                </div>
                <p className="text-gray-600">Meals Redistributed</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-8 border border-gray-100 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-4">
              <FiUsers className="w-12 h-12 text-primary" />
              <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">Active</span>
            </div>
            <h3 className="text-gray-600 text-sm font-semibold mb-1">Active Restaurants</h3>
            <p className="text-3xl font-display font-bold text-dark">{impact?.activeRestaurants || 0}</p>
          </div>

          <div className="bg-white rounded-xl p-8 border border-gray-100 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-4">
              <FiAward className="w-12 h-12 text-warning" />
              <span className="text-sm font-semibold text-warning bg-warning/10 px-3 py-1 rounded-full">NGOs</span>
            </div>
            <h3 className="text-gray-600 text-sm font-semibold mb-1">Partner NGOs</h3>
            <p className="text-3xl font-display font-bold text-dark">{impact?.activeNGOs || 0}</p>
          </div>

          <div className="bg-white rounded-xl p-8 border border-gray-100 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-4">
              <FiTrendingUp className="w-12 h-12 text-success" />
              <span className="text-sm font-semibold text-success bg-success/10 px-3 py-1 rounded-full">Impact</span>
            </div>
            <h3 className="text-gray-600 text-sm font-semibold mb-1">Success Rate</h3>
            <p className="text-3xl font-display font-bold text-dark">{impact?.successRate || 0}%</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 py-16 bg-light rounded-2xl my-16">
        <h2 className="font-display text-4xl font-bold text-center text-dark mb-12">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              num: '1',
              title: 'List Surplus Food',
              desc: 'Restaurants list their available surplus food with details'
            },
            {
              num: '2',
              title: 'AI Matching',
              desc: 'Our algorithm matches based on location, preferences, and timing'
            },
            {
              num: '3',
              title: 'Route Optimization',
              desc: 'Optimized delivery routes ensure efficient and fast redistribution'
            }
          ].map((step, i) => (
            <div key={i} className="text-center">
              <div className="w-16 h-16 bg-primary text-white font-display font-bold text-2xl rounded-full flex items-center justify-center mx-auto mb-4">
                {step.num}
              </div>
              <h3 className="font-semibold text-lg mb-2 text-dark">{step.title}</h3>
              <p className="text-gray-600">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl p-12 text-white text-center">
          <h2 className="font-display text-4xl font-bold mb-4">Ready to Make an Impact?</h2>
          <p className="text-lg mb-8 opacity-90">Join thousands of restaurants and NGOs fighting food waste.</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button
              onClick={() => {
                setUserType('restaurant');
                localStorage.setItem('userType', 'restaurant');
                navigate('/register/restaurant');
              }}
              className="px-8 py-3 bg-white text-primary font-semibold rounded-lg hover:shadow-lg transition"
            >
              Get Started - Restaurant
            </button>
            <button
              onClick={() => {
                setUserType('ngo');
                localStorage.setItem('userType', 'ngo');
                navigate('/register/ngo');
              }}
              className="px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition"
            >
              Get Started - NGO
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
