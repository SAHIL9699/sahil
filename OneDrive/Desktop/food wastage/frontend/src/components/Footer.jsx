import React from 'react';
import { Link } from 'react-router-dom';
import { FiGithub, FiMail, FiPhone } from 'react-icons/fi';
import { GiLeafSwirl } from 'react-icons/gi';

export default function Footer() {
  return (
    <footer className="bg-dark text-light border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-gradient-to-r from-primary to-secondary p-2 rounded-lg">
                  <GiLeafSwirl className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-white">FoodShare</h3>
                <p className="text-xs text-gray-400">Reduce Food Waste</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm">
              Connecting surplus food to communities in need with AI-powered optimization.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="text-gray-400 hover:text-primary transition">Home</Link></li>
              <li><Link to="/register/restaurant" className="text-gray-400 hover:text-primary transition">For Restaurants</Link></li>
              <li><Link to="/register/ngo" className="text-gray-400 hover:text-primary transition">For NGOs</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-white mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/docs" className="text-gray-400 hover:text-primary transition">Documentation</a></li>
              <li><a href="/api" className="text-gray-400 hover:text-primary transition">API</a></li>
              <li><a href="/help" className="text-gray-400 hover:text-primary transition">Help</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-gray-400 hover:text-primary transition cursor-pointer">
                <FiMail className="w-4 h-4" />
                info@foodshare.com
              </li>
              <li className="flex items-center gap-2 text-gray-400 hover:text-primary transition cursor-pointer">
                <FiPhone className="w-4 h-4" />
                1-800-FOOD-SHARE
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>&copy; 2024 FoodShare. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <a href="#" className="hover:text-primary transition">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition">Terms of Service</a>
              <a href="#" className="hover:text-primary transition">Cookie Policy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
