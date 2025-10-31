// src/components/layout/Sidebar.tsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  PenTool
} from 'lucide-react';
interface SidebarProps {
  isAdmin?: boolean;
}
const Sidebar: React.FC<SidebarProps> = ({ isAdmin = false }) => {
  const location = useLocation();
  
  const menuItems = [
    {
      name: 'Dashboard',
      icon: <LayoutDashboard size={20} />,
      path: '/dashboard'
    },
    {
      name: 'Create Content',
      icon: <PenTool size={20} />,
      path: '/add-submission'
    },
  ];

    const adminMenuItems = [
    {
      name: 'Listings',
      icon: <LayoutDashboard size={20} />,
      path: '/admin/listings'
    },
    {
      name: 'Categories',
      icon: <PenTool size={20} />,
      path: '/admin/categories'
    },
  ];
  
  const items = isAdmin ? adminMenuItems : menuItems;
  const isActive = (path: string) => {
    return location.pathname === path;
  };
  
  return (
    <div className="w-64 bg-gradient-to-b from-blue-600 to-indigo-700 flex flex-col h-screen">
      {/* Logo */}
      <div className="p-6 flex items-center">
        <div className="flex items-center">
          <h1 className="text-2xl font-bold text-white">Journal Site</h1>
        </div>
      </div>
      
      {/* Menu Items */}
      <div className="flex-1 mt-6 px-2">
        <ul>
          {menuItems.map((item, index) => (
            <li key={index} className="mb-1">
              <Link
                to={item.path}
                className={`flex items-center py-3 px-4 rounded-lg transition-all ${
                  isActive(item.path) 
                    ? 'bg-[#fefefece] bg-opacity-20 text-blue-600' 
                    : 'text-blue-100 hover:bg-[#fefefece] hover:bg-opacity-3 hover:text-blue-600'
                }`}
              >
                <span className="mr-3">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      
      {/* Bottom section */}
      <div className="p-4 mb-4">
        <div className="px-4 py-3 bg-[#fefefece] rounded-lg">
          <p className="text-sm text-blue-600 mb-1 font-medium">Need help?</p>
          <p className="text-xs text-blue-600">Contact our support team at: <br/>
          support@admin.com</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;