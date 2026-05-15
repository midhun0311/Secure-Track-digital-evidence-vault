import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-dark-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6 bg-dark-900 relative">
          {/* Subtle background glow effect */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary-900/20 rounded-full blur-[100px] pointer-events-none -z-10"></div>
          
          <div className="max-w-7xl mx-auto z-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
