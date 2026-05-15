import React, { useState, useEffect } from 'react';
import { Activity, Search, Filter } from 'lucide-react';
import api from '../services/api';

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await api.get('/logs');
      setLogs(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const getActionColor = (action) => {
    switch(action) {
      case 'UPLOAD': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'EXPORT': return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
      case 'LOGIN': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'VIEW': return 'text-slate-300 bg-slate-500/10 border-slate-500/20';
      case 'REGISTER': return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
      default: return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Activity className="w-6 h-6 text-primary-500" />
          System Audit Logs
        </h1>
        <p className="text-slate-400 text-sm mt-1">Immutable record of all system interactions.</p>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex gap-4 bg-dark-800/50">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="text" placeholder="Search details or IPs..." className="input-field pl-9 py-1.5 text-sm" />
          </div>
          <button 
            onClick={fetchLogs} 
            disabled={loading}
            className="btn-secondary flex items-center gap-2 py-1.5 disabled:opacity-50"
          >
            <Activity className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button className="btn-secondary flex items-center gap-2 py-1.5 ml-auto">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 uppercase bg-dark-900">
              <tr>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Investigator</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Details</th>
                <th className="px-6 py-4">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 font-mono text-xs">
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">Loading audit trail...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">No logs found.</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.log_id} className="hover:bg-dark-800/30 transition-colors">
                    <td className="px-6 py-3 text-slate-400">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="px-6 py-3 font-sans text-slate-300">{log.investigator_name || `ID: ${log.investigator_id}`}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 rounded border ${getActionColor(log.action_type)}`}>
                        {log.action_type}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-300 max-w-md truncate" title={log.details}>
                      {log.details}
                      {log.evidence_name && <span className="text-slate-500 ml-1">({log.evidence_name})</span>}
                    </td>
                    <td className="px-6 py-3 text-slate-500">{log.ip_address}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditLogsPage;
