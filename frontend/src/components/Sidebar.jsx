import React from 'react';
import { NavLink } from 'react-router-dom';
import { Shield, LayoutDashboard, FolderOpen, FileText, Activity, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, minClearance: 1 },
    { name: 'Cases', path: '/cases', icon: FolderOpen, minClearance: 1 },
    { name: 'Evidence Vault', path: '/evidence', icon: Shield, minClearance: 1 },
    { name: 'Audit Logs', path: '/logs', icon: FileText, minClearance: 3 },
    { name: 'Incident Response', path: '/alerts', icon: AlertTriangle, minClearance: 3 },
  ];

  return (
    <div className="w-64 bg-dark-900 border-r border-slate-800 h-screen flex flex-col hidden md:flex">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <Shield className="w-8 h-8 text-primary-500" />
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-blue-600">
          SecureTrack
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto py-6">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            // RBAC: Only show links if user meets clearance
            if (user?.clearance_level < item.minClearance) return null;
            
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-600/10 text-primary-400'
                      : 'text-slate-400 hover:bg-dark-800 hover:text-slate-200'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
      
      <div className="p-4 border-t border-slate-800">
        <div className="bg-dark-800 rounded-lg p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-600 to-blue-400 flex items-center justify-center font-bold text-white shadow-lg">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
            <p className="text-xs text-slate-400 truncate">Lvl {user?.clearance_level} Clearance</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
