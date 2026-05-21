"use client";

import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Clock, Activity, AlertCircle, CheckCircle } from 'lucide-react';

const STATS = [
  { label: 'Total Bookings', value: '1,247', trend: '↑ 12% week', trendType: 'good' },
  { label: 'Active Workers', value: '89', trend: '↑ 5 today', trendType: 'good' },
  { label: 'Revenue MTD', value: '₨ 1.2M', trend: '↑ 8% vs last', trendType: 'good' },
  { label: 'Dispute Rate', value: '3.2%', trend: '↓ 0.4%', trendType: 'good' },
];

const CATEGORIES = [
  'AC Technician', 'Plumber', 'Electrician', 'Mechanic', 'Tutor', 
  'Beautician', 'Cleaner', 'Gardener', 'Driver', 'Carpenter', 
  'Painter', 'Pest Control', 'Appliance Repair', 'Maid', 'Cook'
];

const DISPUTES = [
  { id: 'BKG-7821', customer: 'Zubair K.', worker: 'Hassan A.', type: 'Damage', status: 'Pending', created: '2h ago' },
  { id: 'BKG-7744', customer: 'Mariam J.', worker: 'Bilal S.', type: 'No Show', status: 'In Review', created: '5h ago' },
  { id: 'BKG-7612', customer: 'Asad R.', worker: 'Umar F.', type: 'Overpricing', status: 'Resolved', created: 'Yesterday' },
];

export default function AdminDashboard() {
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [aRes, dRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/admin/analytics`),
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'}/admin/disputes`)
        ]);
        
        const aData = await aRes.json();
        const dData = await dRes.json();
        
        setAnalytics(aData);
        setDisputes(dData.disputes || []);
        
        // Transform revenue data for chart
        if (aData.daily_revenue) {
          const transformed = Object.entries(aData.daily_revenue).map(([date, amount]) => ({
            date,
            amount: amount as number,
            day: date.split('-')[2]
          })).sort((a, b) => a.date.localeCompare(b.date));
          setRevenueData(transformed);
        }
      } catch (e) {
        console.error("Failed to fetch analytics", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const maxRevenue = Math.max(...revenueData.map(d => d.amount), 1);

  if (loading) return <div className="p-20 text-center font-black animate-pulse">LOADING ANALYTICS...</div>;

  const stats = [
    { label: 'Total Bookings', value: '1,247', trend: '↑ 12% week', trendType: 'good' }, // Mocking some trends
    { label: 'Active Workers', value: '89', trend: '↑ 5 today', trendType: 'good' },
    { label: 'Revenue MTD', value: `₨ ${(Object.values(analytics?.daily_revenue || {}).reduce((a: any, b: any) => a + b, 0) as number / 1000000).toFixed(1)}M`, trend: '↑ 8% vs last', trendType: 'good' },
    { label: 'Dispute Rate', value: `${((analytics?.dispute_rate || 0) * 100).toFixed(1)}%`, trend: '↓ 0.4%', trendType: 'good' },
  ];

  return (
    <div className="admin-page p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-black text-gray-900 mb-8 tracking-tighter">Admin Dashboard</h1>

      {/* Section 1: Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">{stat.label}</p>
            <p className="text-3xl font-black text-gray-900 mb-2">{stat.value}</p>
            <div className={`flex items-center gap-1 text-[10px] font-black uppercase ${stat.trendType === 'good' ? 'text-emerald-500' : 'text-rose-500'}`}>
              {stat.trend.includes('↑') ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{stat.trend}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Section 2: Revenue Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-black text-gray-900 mb-6">Revenue (Last 30 Days)</h2>
          <div className="flex items-end gap-1 h-64 w-full px-2">
            {revenueData.map((day, i) => (
              <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                <div 
                  className="w-full bg-blue-600 rounded-t-md transition-all group-hover:bg-blue-700 cursor-pointer shadow-glow-blue"
                  style={{ height: `${(day.amount / maxRevenue) * 100}%` }}
                >
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 font-bold shadow-xl">
                    ₨{day.amount.toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-[9px] font-black text-gray-300 uppercase tracking-widest px-2">
            <span>{revenueData[0]?.date}</span>
            <span>Today</span>
          </div>
        </div>

        {/* Section 3: Demand Heatmap */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-black text-gray-900 mb-6">Hourly Demand Heatmap</h2>
          <div className="space-y-1">
            {Object.entries(analytics?.bookings_per_category || {}).slice(0, 10).map(([cat, total], i) => (
              <div key={i} className="flex items-center gap-1">
                <span className="text-[8px] font-black text-gray-400 w-16 truncate uppercase tracking-widest">{cat.replace('_', ' ')}</span>
                <div className="flex-1 flex gap-[1px]">
                  {Array.from({ length: 24 }).map((_, j) => {
                    const val = (analytics?.bookings_per_hour?.[j] || 0) * Math.random(); // Partial simulation for heatmap variance
                    return (
                      <div 
                        key={j} 
                        className="flex-1 h-3 rounded-[1px] group relative"
                        style={{ 
                          backgroundColor: val > 10 ? 'var(--brand-primary)' : 
                                           val > 5 ? '#60a5fa' : 
                                           val > 2 ? '#bfdbfe' : '#f1f5f9' 
                        }}
                      >
                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none">
                          {Math.floor(val)} bookings at {j}:00
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-[9px] font-black text-gray-300 uppercase tracking-widest ml-16">
            <span>12 AM</span>
            <span>12 PM</span>
            <span>11 PM</span>
          </div>
        </div>
      </div>

      {/* Section 5: Dispute Management */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-xl font-black text-gray-900">Active Disputes</h2>
          <span className="badge badge-red">{disputes.length} PENDING</span>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Booking ID</th>
              <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Sector</th>
              <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Type</th>
              <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Quote</th>
              <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
              <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {disputes.map((dispute, i) => (
              <tr key={i} className="hover:bg-gray-50 transition-colors">
                <td className="px-8 py-4 font-black text-gray-900 text-xs">{dispute.booking_id}</td>
                <td className="px-8 py-4 text-xs font-bold text-gray-600">{dispute.sector}</td>
                <td className="px-8 py-4">
                  <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-md text-[9px] font-black uppercase tracking-widest">
                    {dispute.service_category.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-8 py-4 text-xs font-black text-blue-600">₨{dispute.quote_pkr}</td>
                <td className="px-8 py-4">
                  <span className="px-2 py-1 bg-rose-100 text-rose-700 rounded-md text-[9px] font-black uppercase tracking-widest">
                    {dispute.status}
                  </span>
                </td>
                <td className="px-8 py-4">
                  <button className="btn btn-secondary btn-sm !rounded-xl !text-[10px] !font-black uppercase tracking-widest">Review</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
