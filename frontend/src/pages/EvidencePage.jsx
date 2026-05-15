import React, { useState, useEffect } from 'react';
import { ShieldCheck, Upload, Download, File, Search, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const EvidencePage = () => {
  const { user } = useAuth();
  const [evidenceList, setEvidenceList] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(false);

  // Upload state
  const [file, setFile] = useState(null);
  const [uploadData, setUploadData] = useState({ case_id: '', description: '', conf_class: 'CONFIDENTIAL' });
  const [uploadedDetails, setUploadedDetails] = useState(null);

  // We are keeping it simple: in a real app, evidence list would come from a dedicated GET /evidence endpoint.
  // Since we only made GET /cases, we can fetch cases and their evidence, or we can just show the upload UI here.
  // Let's implement the upload UI and a mock table for visual purposes.

  useEffect(() => {
    // Fetch cases for the dropdown
    const fetchCases = async () => {
      try {
        const response = await api.get('/cases');
        setCases(response.data.data);
      } catch (error) {}
    };
    fetchCases();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !uploadData.case_id) return alert("File and Case ID required");
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('case_id', uploadData.case_id);
    formData.append('description', uploadData.description);
    formData.append('conf_class', uploadData.conf_class);

    setLoading(true);
    try {
      const response = await api.post('/evidence', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const selectedCase = cases.find(c => String(c.case_id) === String(uploadData.case_id));
      setUploadedDetails({
        hash: response.data.data.integrity_hash,
        caseId: uploadData.case_id,
        caseTitle: selectedCase ? selectedCase.case_title : 'Unknown Case',
        filename: file.name
      });
      alert('Evidence securely uploaded and hashed.');
      // Reset
      setFile(null);
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Evidence Vault</h1>
          <p className="text-slate-400 text-sm mt-1">Secure storage with strict SHA-256 integrity validation.</p>
        </div>
      </div>

      <motion.div className="glass-panel p-6 border-l-4 border-l-primary-500">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary-400" />
            Secure Upload Protocol
          </h2>
          <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Select Case</label>
                <select required className="input-field appearance-none" value={uploadData.case_id} onChange={e => setUploadData({...uploadData, case_id: e.target.value})}>
                  <option value="">-- Select Case --</option>
                  {cases.map(c => <option key={c.case_id} value={c.case_id}>#{c.case_id} - {c.case_title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Description / Notes</label>
                <input type="text" className="input-field" value={uploadData.description} onChange={e => setUploadData({...uploadData, description: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Classification</label>
                <select className="input-field appearance-none" value={uploadData.conf_class} onChange={e => setUploadData({...uploadData, conf_class: e.target.value})}>
                  <option value="UNCLASSIFIED">Unclassified</option>
                  <option value="CONFIDENTIAL">Confidential</option>
                  <option value="SECRET">Secret</option>
                  <option value="TOP_SECRET">Top Secret</option>
                </select>
              </div>
            </div>
            
            <div className="flex flex-col">
              <label className="block text-sm font-medium text-slate-300 mb-1">Evidence File</label>
              <div className="flex-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-700 border-dashed rounded-lg hover:border-primary-500 transition-colors bg-dark-900/50">
                <div className="space-y-1 text-center flex flex-col items-center justify-center">
                  <File className="mx-auto h-12 w-12 text-slate-500" />
                  <div className="flex text-sm text-slate-400">
                    <label className="relative cursor-pointer rounded-md font-medium text-primary-500 hover:text-primary-400 focus-within:outline-none">
                      <span>Upload a file</span>
                      <input type="file" className="sr-only" onChange={e => setFile(e.target.files[0])} />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-slate-500">{file ? file.name : "Any file up to 50MB"}</p>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 flex items-center justify-between pt-4 border-t border-slate-800">
              <div className="text-xs text-slate-400 max-w-md">
                By uploading this evidence, a SHA-256 integrity hash will automatically be generated. This action is permanently logged to the audit trail.
              </div>
              <button type="submit" disabled={loading} className="btn-primary min-w-[150px]">
                {loading ? 'Processing...' : 'Upload to Vault'}
              </button>
            </div>
          </form>

          {uploadedDetails && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
              <div className="flex items-center gap-2 text-emerald-400 font-medium mb-2">
                <ShieldCheck className="w-5 h-5"/> 
                <span>Successfully Uploaded to Case #{uploadedDetails.caseId}: {uploadedDetails.caseTitle}</span>
              </div>
              <p className="text-sm text-slate-300 mb-1">File: <span className="text-white font-medium">{uploadedDetails.filename}</span></p>
              <p className="text-sm text-slate-300 mb-1">Integrity Hash (SHA-256):</p>
              <code className="text-xs text-slate-300 break-all select-all bg-dark-900 p-2 rounded block">{uploadedDetails.hash}</code>
            </motion.div>
          )}
        </motion.div>

      {/* Vault Table Placeholder */}
      <div className="glass-panel p-8 text-center">
        <ShieldCheck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-white">Vault Access Restricted</h3>
        <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto">
          Evidence viewing requires Case ID context. Navigate to a specific case in the "Cases" module to view its attached evidence securely.
        </p>
      </div>
    </div>
  );
};

export default EvidencePage;
