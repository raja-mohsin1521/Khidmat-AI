"use client";

import React, { useState, useEffect } from 'react';
import { Search, Filter, ArrowUpDown, CheckCircle, XCircle, MoreHorizontal } from 'lucide-react';

export default function AdminWorkers() {
  const [tab, setTab] = useState('Pending');
  const [pendingWorkers, setPendingWorkers] = useState<any[]>([]);
  const [verifiedWorkers, setVerifiedWorkers] = useState<any[]>([]);
  const [rejectedWorkers, setRejectedWorkers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    const fetchPending = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/admin/pending-workers`);
        const data = await res.json();
        setPendingWorkers(data.workers || []);
      } catch (e) {
        console.error("Failed to fetch pending workers", e);
      } finally {
        setLoading(false);
      }
    };
    fetchPending();
  }, []);

  const handleApprove = async (uid: string) => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/auth/verify-worker/${uid}`, { method: 'POST' });
      const worker = pendingWorkers.find(w => w.uid === uid);
      setPendingWorkers(prev => prev.filter(w => w.uid !== uid));
      if (worker) setVerifiedWorkers(prev => [worker, ...prev]);
    } catch (e) {
      alert("Verification failed.");
    }
  };

  const handleReject = (uid: string) => {
    const worker = pendingWorkers.find(w => w.uid === uid);
    setPendingWorkers(prev => prev.filter(w => w.uid !== uid));
    if (worker) setRejectedWorkers(prev => [worker, ...prev]);
  };

  const currentWorkers = tab === 'Pending' ? pendingWorkers : tab === 'Verified' ? verifiedWorkers : rejectedWorkers;
  const filteredWorkers = currentWorkers.filter(w => filterCategory === 'all' || w.category === filterCategory);

  if (loading) return <div className="p-20 text-center font-black animate-pulse">LOADING APPLICATIONS...</div>;

  return (
    <div className="min-h-screen p-8 lg:p-20 relative bg-gray-50">
      <div className="max-w-7xl mx-auto z-10 relative">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-4">
               <span className="badge badge-blue">Admin Dashboard</span>
               <span className="text-gray-300">/</span>
               <span className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">Approvals</span>
            </div>
            <h1 className="text-5xl font-black text-gray-900 tracking-tighter">Partner Onboarding</h1>
            <p className="text-xl text-gray-500 font-medium mt-2">Manage and verify new service professionals.</p>
          </div>
          
          <div className="flex bg-white p-1 rounded-2xl shadow-md border border-gray-100">
            {['Pending', 'Verified', 'Rejected'].map(t => (
              <button 
                key={t}
                onClick={() => setTab(t)}
                className={`btn btn-sm ${tab === t ? 'btn-primary shadow-lg' : 'btn-ghost text-gray-400'}`}
              >
                {t}
                {t === 'Pending' && pendingWorkers.length > 0 && (
                  <span className="ml-2 bg-white text-blue-600 px-1.5 py-0.5 rounded-md text-[10px] font-black">
                    {pendingWorkers.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm">
            <Filter size={16} className="text-gray-400" />
            <select 
              className="text-sm font-bold bg-transparent outline-none"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              <option value="ac_technician">AC Technician</option>
              <option value="plumber">Plumber</option>
              <option value="electrician">Electrician</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredWorkers.map(worker => (
            <div key={worker.uid} className="card group animate-fade-in bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-10">
                <div className="flex items-center gap-6 mb-8">
                  <div className="text-4xl w-16 h-16 flex items-center justify-center bg-gray-50 rounded-2xl transition-transform group-hover:scale-110 duration-500">
                    {worker.avatar || '👨‍🔧'}
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">{worker.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="badge badge-amber uppercase tracking-widest text-[10px]">{worker.category.replace('_', ' ')}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-10 bg-gray-50/50 p-6 rounded-3xl border border-gray-50">
                  <div>
                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Sector</p>
                    <p className="font-bold text-gray-700">{worker.sector || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Experience</p>
                    <p className="font-bold text-gray-700">{worker.years_experience || '0'} Years</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Proposed Rate</p>
                    <p className="font-black text-blue-600">PKR {worker.base_rate || '0'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Identity</p>
                    <p className="font-bold text-gray-700 font-mono tracking-widest">****{worker.cnic_last4 || '0000'}</p>
                  </div>
                </div>

                {tab === 'Pending' ? (
                  <div className="flex gap-4">
                    <button 
                      onClick={() => handleApprove(worker.uid)}
                      className="btn btn-primary btn-full py-4 shadow-glow-blue flex-1"
                    >
                      Approve
                    </button>
                    <button 
                      onClick={() => handleReject(worker.uid)}
                      className="btn btn-secondary px-6 py-4 hover:border-red-200 hover:text-red-500"
                    >
                      ✗
                    </button>
                  </div>
                ) : (
                  <div className={`flex items-center justify-center gap-2 py-4 rounded-2xl font-black uppercase text-xs tracking-widest ${
                    tab === 'Verified' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                  }`}>
                    {tab === 'Verified' ? <CheckCircle size={16} /> : <XCircle size={16} />}
                    {tab} Partner
                  </div>
                )}
              </div>
              
              <div className="bg-gray-50/50 px-10 py-5 border-t border-gray-50 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-gray-300 rounded-full"></div>
                  <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Application Node Active</span>
                </div>
                <button className="text-blue-600 text-[10px] font-black uppercase tracking-widest hover:underline decoration-2 underline-offset-4 transition-all">Full Bio</button>
              </div>
            </div>
          ))}

          {filteredWorkers.length === 0 && (
            <div className="col-span-full py-40 text-center bg-white rounded-[3rem] border-4 border-dashed border-gray-100">
              <div className="text-6xl mb-6 opacity-20">☕</div>
              <h3 className="text-2xl font-black text-gray-300 uppercase tracking-widest">No applications found</h3>
              <p className="text-gray-400 font-medium mt-2">Try changing your filters or check other tabs.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
