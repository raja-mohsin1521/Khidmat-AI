"use client";

import React, { useState, useEffect } from 'react';
import { Clock, DollarSign, Calendar, CheckCircle, XCircle, ChevronRight, Bell } from 'lucide-react';

const MOCK_JOBS = [
  { id: '1', customer: 'Ahmad Khan', service: 'AC Repair', sector: 'G-13', quote: 1530, duration: 90, start: '10:00 AM', status: 'Booked', color: '#3b82f6' },
  { id: '2', customer: 'Sara Bibi', service: 'Deep Clean', sector: 'F-8', quote: 2500, duration: 120, start: '2:00 PM', status: 'Booked', color: '#10b981' },
];

const REQUESTS = [
  { id: 'r1', service: 'AC Repair', sector: 'G-13', time: 'Tomorrow 10AM', quote: 1530, duration: '90 min', expiry: 300 },
];

export default function WorkerPortal() {
  const [activeTab, setActiveTab] = useState('Schedule');
  const [isAvailable, setIsAvailable] = useState(false);
  const [bookings, setBookings] = useState<any>({ upcoming: [], in_progress: [], completed: [], cancelled: [] });
  const [earnings, setEarnings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(300);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bRes, eRes, pRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/worker/my-bookings`),
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/worker/earnings`),
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/auth/me`) // Get current worker profile
        ]);
        
        const bData = await bRes.json();
        const eData = await eRes.json();
        const pData = await pRes.json();
        
        setBookings(bData);
        setEarnings(eData);
        setIsAvailable(pData.profile?.is_available || false);
      } catch (e) {
        console.error("Failed to fetch worker data", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAvailabilityToggle = async () => {
    const newVal = !isAvailable;
    setIsAvailable(newVal);
    await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/worker/availability`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_available: newVal })
    });
  };

  const handleAccept = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/worker/accept-job/${id}`, { method: 'POST' });
    // Refresh bookings
    const bRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/worker/my-bookings`);
    setBookings(await bRes.json());
  };

  const handleDecline = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/worker/decline-job/${id}`, { method: 'POST' });
    // Refresh bookings
    const bRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/worker/my-bookings`);
    setBookings(await bRes.json());
  };

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `00:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return <div className="p-20 text-center font-black animate-pulse">LOADING WORKER CONSOLE...</div>;

  return (
    <div className="worker-portal min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 p-6 flex justify-between items-center sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl">👨‍🔧</div>
          <div>
            <h1 className="text-xl font-black text-gray-900">Muhammad Ali</h1>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">AC Technician · Islamabad</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
            <span className={`text-[10px] font-black uppercase tracking-widest ${isAvailable ? 'text-emerald-500' : 'text-gray-400'}`}>
              {isAvailable ? '● Available' : '○ Offline'}
            </span>
            <button 
              onClick={handleAvailabilityToggle}
              className={`w-12 h-6 rounded-full p-1 transition-colors ${isAvailable ? 'bg-emerald-500' : 'bg-gray-300'}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-transform ${isAvailable ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          <button className="p-2 text-gray-400 hover:text-blue-600 relative">
            <Bell size={24} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-8 flex flex-col lg:flex-row gap-8">
        {/* Main Content */}
        <div className="flex-1">
          <div className="flex gap-4 mb-8">
            {['Schedule', 'Earnings', 'History'].map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-xl font-black text-sm uppercase tracking-widest transition-all ${
                  activeTab === tab ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'Schedule' && (
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-2xl font-black text-gray-900">Today's Timeline</h2>
                <div className="flex items-center gap-2 text-sm font-bold text-gray-400">
                  <Calendar size={18} />
                  <span>October 13, 2023</span>
                </div>
              </div>

              {/* Visual Timeline */}
              <div className="relative pt-12 pb-8">
                {/* Time Indicators */}
                <div className="flex justify-between text-[10px] font-black text-gray-300 uppercase mb-4 px-2">
                  <span>9 AM</span>
                  <span>12 PM</span>
                  <span>3 PM</span>
                  <span>6 PM</span>
                  <span>8 PM</span>
                </div>

                <div className="h-16 bg-gray-100 rounded-2xl relative overflow-hidden flex">
                  {/* Slots */}
                  {[...bookings.upcoming, ...bookings.in_progress].map((job: any, idx) => (
                    <div 
                      key={job.booking_id}
                      className="absolute top-1 bottom-1 rounded-xl p-3 flex flex-col justify-center group cursor-pointer hover:brightness-110 transition-all z-10"
                      style={{ 
                        left: `${(idx * 20) + 10}%`,
                        width: '18%',
                        backgroundColor: '#3b82f6'
                      }}
                    >
                      <span className="text-[9px] font-black text-white uppercase opacity-80">{job.service_category}</span>
                      <span className="text-white text-xs font-bold truncate">{job.customer_name || 'Customer'}</span>
                      
                      {/* Tooltip */}
                      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none shadow-2xl">
                        <p className="font-black text-blue-400 uppercase tracking-widest mb-1">{job.service_category}</p>
                        <p className="font-bold">{job.customer_name || 'Customer'} · {job.sector}</p>
                        <p className="text-gray-400 mt-1">₨{job.quote_pkr?.toLocaleString()} · {job.slot_time}</p>
                      </div>
                    </div>
                  ))}

                  {/* Current Time Line */}
                  <div className="absolute top-0 bottom-0 w-[2px] bg-rose-500 z-20" style={{ left: '42%' }}>
                    <div className="absolute top-0 -translate-y-1/2 -translate-x-1/2 w-3 h-3 bg-rose-500 rounded-full border-2 border-white shadow-md"></div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 mt-8">
                {MOCK_JOBS.map(job => (
                  <div key={job.id} className="flex items-center gap-6 p-6 rounded-2xl border border-gray-100 hover:bg-gray-50 transition-all group">
                    <div className="text-xl font-black text-gray-400 w-20">{job.start}</div>
                    <div className="flex-1">
                      <h4 className="font-black text-gray-900">{job.customer}</h4>
                      <p className="text-sm font-bold text-gray-400">{job.service} · {job.sector}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-gray-900">₨{job.quote.toLocaleString()}</p>
                      <button className="text-blue-600 text-[10px] font-black uppercase tracking-widest hover:underline mt-1">Details</button>
                    </div>
                    <ChevronRight size={20} className="text-gray-200 group-hover:translate-x-1 transition-transform" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'Earnings' && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-blue-600 p-10 rounded-[2.5rem] shadow-glow-blue text-white">
                <p className="text-blue-200 font-bold uppercase tracking-[0.2em] text-xs mb-2">This Week's Total</p>
                <div className="flex items-end gap-4">
                  <h2 className="text-6xl font-black">₨ {earnings?.total_earnings?.toLocaleString() || '0'}</h2>
                  <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-black mb-2">↑ 15%</span>
                </div>
                <div className="flex gap-2 mt-8">
                  {(earnings?.daily_breakdown || Array.from({ length: 7 })).map((d: any, i: number) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full bg-white/20 rounded-lg h-24 relative overflow-hidden">
                        <div 
                          className="absolute bottom-0 left-0 right-0 bg-white rounded-lg transition-all"
                          style={{ height: `${(d?.earnings / 5000) * 100 || 10}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-black uppercase opacity-60">
                        {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                  <h3 className="text-lg font-black text-gray-900 mb-6">Pending Payout</h3>
                  <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
                        <DollarSign size={20} />
                      </div>
                      <span className="font-bold text-emerald-900">Scheduled for Oct 15</span>
                    </div>
                    <span className="font-black text-emerald-600">₨ 8,400</span>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                  <h3 className="text-lg font-black text-gray-900 mb-6">Service Quality</h3>
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-black text-blue-600">4.9</div>
                    <div className="flex-1 bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full w-[98%]"></div>
                    </div>
                    <span className="text-[10px] font-black text-gray-400 uppercase">Top 2%</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Requests */}
        <aside className="w-full lg:w-96 space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Job Requests</h3>
              <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">Live</span>
            </div>

            {bookings.upcoming.length > 0 ? (
              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 animate-pulse-subtle">
                <div className="flex justify-between items-center mb-4">
                  <span className="flex items-center gap-2 text-blue-600 text-xs font-black uppercase tracking-widest">
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-ping"></span>
                    New Request
                  </span>
                  <span className="font-mono text-blue-600 font-black">{formatTime(timeLeft)}</span>
                </div>
                
                <h4 className="text-xl font-black text-gray-900 mb-1">{bookings.upcoming[0].service_category.replace('_', ' ')}</h4>
                <p className="text-sm font-bold text-gray-500 mb-4">{bookings.upcoming[0].sector} · {bookings.upcoming[0].slot_time}</p>
                
                <div className="flex justify-between items-center mb-6 py-3 border-y border-blue-100">
                  <span className="text-2xl font-black text-blue-600">₨ {bookings.upcoming[0].quote_pkr}</span>
                  <span className="text-[10px] font-black text-gray-400 uppercase">Est. 90 min</span>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => handleAccept(bookings.upcoming[0].booking_id)}
                    className="flex-1 bg-blue-600 text-white font-black py-3 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all"
                  >
                    Accept
                  </button>
                  <button 
                    onClick={() => handleDecline(bookings.upcoming[0].booking_id)}
                    className="px-4 bg-white text-gray-400 border border-gray-200 font-black py-3 rounded-xl hover:text-rose-500 hover:border-rose-200 transition-all"
                  >
                    ✗
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 opacity-40">
                <div className="text-4xl mb-4">☕</div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">All clear!</p>
              </div>
            )}
          </div>

          <div className="bg-gray-900 p-8 rounded-3xl text-white">
            <h3 className="text-lg font-black mb-4">Pro Tip</h3>
            <p className="text-sm text-gray-400 font-medium leading-relaxed">
              Accepting jobs in F-7 and G-11 sectors today will earn you an extra 200 points towards your next milestone.
            </p>
            <button className="text-blue-400 text-[10px] font-black uppercase tracking-widest mt-6 hover:underline">Learn More →</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
