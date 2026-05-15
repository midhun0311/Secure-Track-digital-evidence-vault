import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import api from '../services/api';

const IncidentResponsePage = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    try {
      const response = await api.get('/alerts');
      setAlerts(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleResolve = async (id) => {
    try {
      await api.patch(`/alerts/${id}/resolve`);
      fetchAlerts(); // refresh
    } catch (error) {
      alert(error.response?.data?.message || 'Error resolving alert');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-danger-500" />
          Incident Response
        </h1>
        <p className="text-slate-400 text-sm mt-1">Automated security alerts and threat detection (e.g. Export actions).</p>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <div className="text-slate-500 p-8 text-center glass-panel">Scanning for incidents...</div>
        ) : alerts.length === 0 ? (
          <div className="text-emerald-500 p-8 text-center glass-panel flex flex-col items-center">
            <CheckCircle className="w-12 h-12 mb-3 opacity-50" />
            <p className="font-medium">All clear</p>
            <p className="text-sm text-slate-400 mt-1">No security incidents detected.</p>
          </div>
        ) : (
          alerts.map(alert => (
            <div key={alert.alert_id} className={`glass-panel p-5 border-l-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
              alert.is_resolved ? 'border-l-slate-600 opacity-60' : 
              alert.severity === 'HIGH' ? 'border-l-danger-500 bg-danger-500/5' : 'border-l-amber-500 bg-amber-500/5'
            }`}>
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl mt-1 ${
                  alert.is_resolved ? 'bg-slate-800 text-slate-500' :
                  alert.severity === 'HIGH' ? 'bg-danger-500/20 text-danger-400' : 'bg-amber-500/20 text-amber-400'
                }`}>
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={`font-bold ${alert.is_resolved ? 'text-slate-400' : alert.severity === 'HIGH' ? 'text-danger-400' : 'text-amber-400'}`}>
                      [{alert.severity}] {alert.alert_type}
                    </h3>
                    {alert.is_resolved && <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">RESOLVED</span>}
                  </div>
                  <p className="text-sm text-slate-300">
                    Investigator <span className="font-medium text-white">{alert.investigator_name}</span> triggered an alert involving evidence <span className="font-mono text-slate-400">"{alert.file_name}"</span>.
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-500 font-mono">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {new Date(alert.created_at).toLocaleString()}</span>
                    <span>Action ID: {alert.log_id}</span>
                  </div>
                </div>
              </div>
              
              {!alert.is_resolved && (
                <button onClick={() => handleResolve(alert.alert_id)} className="btn-secondary whitespace-nowrap self-start md:self-center">
                  Mark as Resolved
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default IncidentResponsePage;
