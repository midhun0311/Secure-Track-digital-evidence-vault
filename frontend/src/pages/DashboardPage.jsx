import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FolderOpen, Shield, AlertTriangle, Clock } from 'lucide-react';
import api from '../services/api';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    total_cases: 0,
    total_evidence: 0,
    active_alerts: 0,
    recent_cases: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data.data);
      } catch (error) {
        console.error('Failed to fetch stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { title: 'Active Cases', value: stats.total_cases, icon: FolderOpen, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Evidence Logged', value: stats.total_evidence, icon: Shield, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { title: 'Security Alerts', value: stats.active_alerts, icon: AlertTriangle, color: 'text-danger-500', bg: 'bg-danger-500/10' },
  ];

  if (loading) return <div className="text-white p-8">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">System Overview</h1>
        <p className="text-slate-400 text-sm mt-1">Real-time metrics for SecureTrack vault operations.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, idx) => (
          <motion.div 
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-panel p-6 flex items-start justify-between"
          >
            <div>
              <p className="text-slate-400 text-sm font-medium mb-1">{card.title}</p>
              <h3 className="text-3xl font-bold text-white">{card.value}</h3>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bg}`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Cases Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-panel p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">Recent Investigations</h2>
          <button className="text-sm text-primary-400 hover:text-primary-300 font-medium">View All</button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 uppercase bg-dark-800 rounded-t-lg">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">ID</th>
                <th className="px-4 py-3">Case Title</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3 rounded-tr-lg">Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent_cases.map((c) => (
                <tr key={c.case_id} className="border-b border-slate-800 hover:bg-dark-800/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-300">#{c.case_id}</td>
                  <td className="px-4 py-3 text-white">{c.case_title}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      c.case_status === 'OPEN' ? 'bg-emerald-500/20 text-emerald-400' : 
                      c.case_status === 'IN_PROGRESS' ? 'bg-blue-500/20 text-blue-400' : 
                      'bg-slate-500/20 text-slate-400'
                    }`}>
                      {c.case_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1 ${
                      c.priority === 'CRITICAL' || c.priority === 'HIGH' ? 'text-danger-400' : 'text-amber-400'
                    }`}>
                      <AlertTriangle className="w-3 h-3" />
                      {c.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(c.start_date).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {stats.recent_cases.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500">No recent cases found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardPage;
