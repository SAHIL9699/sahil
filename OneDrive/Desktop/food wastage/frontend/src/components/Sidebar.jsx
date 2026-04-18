import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiList, FiBox, FiTrendingUp, FiMapPin, FiX } from 'react-icons/fi';
import { MdDeliveryDining } from 'react-icons/md';

export default function Sidebar({ userType, isOpen, setIsOpen }) {
  const menuItems = {
    restaurant: [
      { icon: FiHome, label: 'Dashboard', href: '/dashboard/restaurant' },
      { icon: FiBox, label: 'My Food Listings', href: '/food-listings' },
      { icon: FiList, label: 'Donations', href: '/donations' },
      { icon: FiTrendingUp, label: 'Analytics', href: '/analytics' },
    ],
    ngo: [
      { icon: FiHome, label: 'Dashboard', href: '/dashboard/ngo' },
      { icon: FiList, label: 'Donations', href: '/donations' },
      { icon: FiMapPin, label: 'Routes', href: '/routes' },
      { icon: FiTrendingUp, label: 'Analytics', href: '/analytics' },
    ],
    admin: [
      { icon: FiHome, label: 'Dashboard', href: '/dashboard/admin' },
      { icon: FiList, label: 'All Donations', href: '/all-donations' },
      { icon: MdDeliveryDining, label: 'Routes', href: '/routes' },
      { icon: FiTrendingUp, label: 'Analytics', href: '/analytics' },
    ],
  };

  const items = menuItems[userType] || [];

  return (
    <>
      {/* Sidebar Overlay for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:relative w-64 bg-white shadow-lg border-r border-gray-100 h-screen transform transition-transform duration-300 z-30 md:z-0 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-100 md:hidden">
          <h2 className="font-display font-bold text-dark">Menu</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition"
          >
            <FiX className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {items.map((item, index) => (
            <Link
              key={index}
              to={item.href}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-primary/10 text-gray-700 hover:text-primary transition group"
            >
              <item.icon className="w-5 h-5 group-hover:scale-110 transition" />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
