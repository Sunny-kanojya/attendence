import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/students', label: 'Students', icon: '👥' },
  { to: '/attendance', label: 'Attendance', icon: '📅' },
  { to: '/fees', label: 'Fees', icon: '💰' },
  { to: '/reports', label: 'Reports', icon: '📈' },
];

export default function Sidebar({ open, onClose }) {
  const location = useLocation();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive 
        ? 'bg-primary-50 text-primary-700 shadow-sm border-l-4 border-primary-600' 
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`;

  return (
    <>
      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 shadow-lg transform transition-transform duration-200 ease-out lg:translate-x-0 lg:static lg:z-auto lg:shadow-none ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-primary-50 to-white">
            <span className="text-xl font-bold text-primary-700">School Admin</span>
            <p className="text-xs text-gray-500 mt-1">Management System</p>
          </div>
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={linkClass({ isActive: location.pathname === item.to })}
                onClick={() => onClose?.()}
              >
                <span className="text-lg" aria-hidden>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
}
