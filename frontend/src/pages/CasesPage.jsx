import React, { useState, useEffect } from 'react';
import { FolderPlus, Search, ShieldAlert, File } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

const CasesPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [expandedCaseId, setExpandedCaseId] = useState(null);
  const [caseDetails, setCaseDetails] = useState(null);
  
  // New Case form
  const [formData, setFormData] = useState({
    case_title: '',
    description: '',
    priority: 'MEDIUM',
  });

  const fetchCases = async () => {
    try {
      const response = await api.get('/cases');
      setCases(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleCreateCase = async (e) => {
    e.preventDefault();
    try {
      await api.post('/cases', formData);
      setShowModal(false);
      setFormData({ case_title: '', description: '', priority: 'MEDIUM' });
      fetchCases();
    } catch (error) {
      console.error('Failed to create case', error);
      alert(error.response?.data?.message || 'Failed to create case');
    }
  };

  const toggleCaseDetails = async (caseId) => {
    if (expandedCaseId === caseId) {
      setExpandedCaseId(null);
      setCaseDetails(null);
      return;
    }
    setExpandedCaseId(caseId);
    setCaseDetails(null);
    try {
      const response = await api.get(`/cases/${caseId}`);
      setCaseDetails(response.data.data);
    } catch (error) {
      console.error('Failed to fetch case details', error);
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Active Investigations</h1>
          <p className="text-slate-400 text-sm mt-1">Manage and track digital forensic cases.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <FolderPlus className="w-5 h-5" />
          <span>New Case</span>
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel overflow-hidden"
      >
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-dark-800/50">
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="text" placeholder="Search cases..." className="input-field pl-9 py-1.5 text-sm" />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 uppercase bg-dark-900">
              <tr>
                <th className="px-6 py-4">Case Details</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Priority</th>
                <th className="px-6 py-4">Lead Investigator</th>
                <th className="px-6 py-4">Started</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">Loading cases...</td></tr>
              ) : cases.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">No active cases found.</td></tr>
              ) : (
                cases.map((c) => (
                  <React.Fragment key={c.case_id}>
                  <tr onClick={() => toggleCaseDetails(c.case_id)} className={`hover:bg-dark-800/30 transition-colors group cursor-pointer ${expandedCaseId === c.case_id ? 'bg-dark-800/20' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="font-medium text-white group-hover:text-primary-400 transition-colors flex items-center gap-2">
                        {c.case_title}
                        {c.evidence_count > 0 && (
                          <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-primary-500/10 text-primary-400 border border-primary-500/30 font-semibold tracking-wide" title={`${c.evidence_count} Evidence Attached`}>
                            <File className="w-3 h-3" /> {c.evidence_count}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">ID: #{c.case_id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                        c.case_status === 'OPEN' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 
                        c.case_status === 'IN_PROGRESS' ? 'border-blue-500/30 bg-blue-500/10 text-blue-400' : 
                        'border-slate-500/30 bg-slate-500/10 text-slate-400'
                      }`}>
                        {c.case_status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        {c.priority === 'CRITICAL' && <ShieldAlert className="w-4 h-4 text-danger-500" />}
                        <span className={`font-medium ${
                          c.priority === 'CRITICAL' ? 'text-danger-400' : 
                          c.priority === 'HIGH' ? 'text-orange-400' : 'text-amber-400'
                        }`}>
                          {c.priority}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{c.created_by_name}</td>
                    <td className="px-6 py-4 text-slate-400">{new Date(c.start_date).toLocaleDateString()}</td>
                  </tr>
                  {expandedCaseId === c.case_id && (
                    <tr className="bg-dark-900/50">
                      <td colSpan="5" className="p-0 border-b border-slate-800/50">
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="p-6">
                          <h4 className="text-sm font-bold text-white mb-3">Evidence Linked to Case #{c.case_id}</h4>
                          {caseDetails ? (
                            caseDetails.evidence && caseDetails.evidence.length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {caseDetails.evidence.map(ev => (
                                  <div key={ev.evidence_id} className="p-3 bg-dark-800 rounded-lg border border-slate-700/50 flex flex-col gap-1 hover:border-primary-500/30 transition-colors">
                                     <div className="flex justify-between items-start">
                                       <span className="font-medium text-primary-400 text-sm truncate pr-2" title={ev.file_name}>{ev.file_name}</span>
                                       <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-medium tracking-wide uppercase">{ev.conf_class}</span>
                                     </div>
                                     <p className="text-xs text-slate-400 mt-1 line-clamp-2">{ev.description || "No description provided."}</p>
                                     <p className="text-xs text-slate-500 mt-2 flex items-center justify-between">
                                       <span>{new Date(ev.uploaded_at).toLocaleString()}</span>
                                       <span>{(ev.file_size / 1024).toFixed(1)} KB</span>
                                     </p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="p-4 rounded-lg border border-dashed border-slate-700 text-center text-sm text-slate-500">
                                No evidence attached to this case yet.
                              </div>
                            )
                          ) : (
                            <div className="flex justify-center p-4">
                              <span className="text-sm text-slate-500">Loading evidence details...</span>
                            </div>
                          )}
                        </motion.div>
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Create Case Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-900/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel w-full max-w-lg p-6"
          >
            <h2 className="text-xl font-bold text-white mb-4">Initialize New Case</h2>
            <form onSubmit={handleCreateCase} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Case Title</label>
                <input required type="text" className="input-field" value={formData.case_title} onChange={e => setFormData({...formData, case_title: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                <textarea rows="3" className="input-field resize-none" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Priority</label>
                <select className="input-field appearance-none" value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Case</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CasesPage;
