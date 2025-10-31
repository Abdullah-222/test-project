// src/components/layout/DashboardLayout.tsx
import React from 'react';
import Sidebar from '../components/layout/Dashboard/Sidebar';
import Navbar from '../components/layout/Dashboard/Navbar';
import { Outlet } from 'react-router-dom';


const DashboardLayout: React.FC = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <Navbar />
        
        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
          <Outlet/>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;