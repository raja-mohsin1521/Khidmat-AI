'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, Star, Clock, Zap, CheckCircle2, 
  AlertCircle, BarChart3, Target, ChevronRight, Bot
} from 'lucide-react';
import Link from 'next/link';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const EARNINGS_THIS_WEEK = [3200, 4500, 2800, 5100, 4200, 6800, 3900];
const EARNINGS_LAST_WEEK = [2900, 3800, 3200, 4700, 3900, 5200, 4100];

const DEMAND_GRID = [
  // Day 1 (Tomorrow)
  { day: 'Tomorrow', time: 'Morning', level: 'surge', label: 'SURGE' },
  { day: 'Tomorrow', time: 'Afternoon', level: 'medium', label: 'MEDIUM' },
  { day: 'Tomorrow', time: 'Evening', level: 'surge', label: 'SURGE' },
  // Day 2
  { day: 'Wed', time: 'Morning', level: 'low', label: 'LOW' },
  { day: 'Wed', time: 'Afternoon', level: 'medium', label: 'MEDIUM' },
  { day: 'Wed', time: 'Evening', level: 'high', label: 'HIGH' },
  // Day 3
  { day: 'Thu', time: 'Morning', level: 'low', label: 'LOW' },
  { day: 'Thu', time: 'Afternoon', level: 'low', label: 'LOW' },
  { day: 'Thu', time: 'Evening', level: 'medium', label: 'MEDIUM' },
];

const SCHEDULE = [
  { time: '09:00', status: 'completed', client: 'Ahsan Raza', service: 'AC Gas Refill', earning: 1400 },
  { time: '11:00', status: 'en_route', client: 'Sara Ahmed', service: 'AC Installation', earning: 2800 },
  { time: '13:00', status: 'available', client: null, service: null, earning: 0 },
  { time: '14:00', status: 'confirmed', client: 'Bilal Khan', service: 'Filter Cleaning', earning: 900 },
  { time: '16:00', status: 'available', client: null, service: null, earning: 0 },
  { time: '18:00', status: 'confirmed', client: 'Nadia Hussain', service: 'AC Repair', earning: 1800 },
];

const RECOMMENDED_SLOTS = [
  { day: 'Wed', time: '09:00 AM', premium: '+20%', reason: 'Peak hour surge active' },
  { day: 'Thu', time: '11:00 AM', premium: '+12%', reason: 'High demand in G-13 sector' },
  { day: 'Fri', time: '06:00 PM', premium: '+15%', reason: 'Weekend surge begins' },
];

const demandColors: Record<string, string> = {
  low: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  medium: 'bg-amber-50 border-amber-200 text-amber-700',
  high: 'bg-orange-50 border-orange-200 text-orange-700',
  surge: 'bg-red-50 border-red-200 text-red-700',
};

const demandDot: Record<string, string> = {
  low: 'bg-emerald-500', medium: 'bg-amber-500', high: 'bg-orange-500', surge: 'bg-red-500'
};

const statusColors: Record<string, string> = {
  completed: 'bg-gray-200 border-l-4 border-gray-400',
  en_route: 'bg-amber-100 border-l-4 border-amber-500',
  confirmed: 'bg-blue-100 border-l-4 border-blue-500',
  available: 'bg-white border border-dashed border-gray-200',
};

export default function ProviderDashboard() {
  const [capacityPct] = useState(78);
  const totalThisWeek = EARNINGS_THIS_WEEK.reduce((a, b) => a + b, 0);
  const totalLastWeek = EARNINGS_LAST_WEEK.reduce((a, b) => a + b, 0);
  const weekGrowth = ((totalThisWeek - totalLastWeek) / totalLastWeek * 100).toFixed(1);
  const maxEarning = Math.max(...EARNINGS_THIS_WEEK, ...EARNINGS_LAST_WEEK);
  const todayEarning = SCHEDULE.reduce((a, s) => a + s.earning, 0);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
            <Bot className="text-white" size={18} />
          </div>
          <h1 className="text-xl font-black tracking-tighter text-gray-900">
            KHIDMAT<span className="text-purple-600"> Ai</span>
            <span className="ml-2 text-xs font-normal text-gray-400 tracking-normal">Provider Portal</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">← User View</Link>
          <div className="flex items-center gap-2 bg-gray-900 text-white px-3 py-1.5 rounded-full text-xs font-bold">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Muhammad Ali • Online
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Today's Earnings", value: `PKR ${todayEarning.toLocaleString()}`, sub: '+18% vs yesterday', icon: TrendingUp, positive: true },
            { label: 'Overall Rating', value: '4.8 ★', sub: '234 verified reviews', icon: Star, positive: true },
            { label: 'Jobs This Week', value: '12', sub: '3 in progress today', icon: CheckCircle2, positive: true },
            { label: 'Response Rate', value: '96%', sub: 'Top 5% in G-13', icon: Zap, positive: true },
          ].map((kpi, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-gray-500 font-medium">{kpi.label}</p>
                  <p className="text-2xl font-black text-gray-900 mt-1">{kpi.value}</p>
                  <p className="text-xs text-emerald-600 font-medium mt-1">{kpi.sub}</p>
                </div>
                <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
                  <kpi.icon size={20} className="text-purple-600" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* TODAY'S SCHEDULE */}
          <div className="lg:col-span-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-gray-900 text-sm">Today's Schedule</h2>
                <p className="text-xs text-gray-400 mt-0.5">Tue, 13 May 2026</p>
              </div>
              <Clock size={16} className="text-gray-400" />
            </div>
            <div className="p-4 space-y-2">
              {SCHEDULE.map((slot, i) => (
                <div key={i} className={`rounded-xl p-3 ${statusColors[slot.status]}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-black text-gray-900">{slot.time}</p>
                      {slot.client ? (
                        <>
                          <p className="text-xs font-medium text-gray-700 mt-0.5">{slot.client}</p>
                          <p className="text-xs text-gray-500">{slot.service}</p>
                        </>
                      ) : (
                        <p className="text-xs text-gray-400 italic mt-0.5">Available — accept a job</p>
                      )}
                    </div>
                    {slot.earning > 0 && (
                      <span className="text-xs font-bold text-gray-900 bg-white/80 px-2 py-0.5 rounded-full">
                        +{slot.earning}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* EARNINGS CHART */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-gray-900 text-sm">Weekly Earnings</h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-2xl font-black text-gray-900">PKR {totalThisWeek.toLocaleString()}</span>
                  <span className={`text-xs font-bold flex items-center gap-1 ${Number(weekGrowth) > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {Number(weekGrowth) > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {weekGrowth}% vs last week
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1.5"><span className="w-3 h-1.5 rounded-full bg-purple-600 inline-block" /> This week</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-1.5 rounded-full bg-gray-200 inline-block" /> Last week</span>
              </div>
            </div>
            <div className="p-5">
              {/* CSS-only Bar Chart */}
              <div className="flex items-end justify-between gap-2 h-36">
                {DAYS.map((day, i) => (
                  <div key={day} className="flex-1 flex flex-col items-center gap-1.5">
                    <div className="w-full flex items-end justify-center gap-1" style={{ height: '112px' }}>
                      {/* Last week bar */}
                      <div
                        className="w-1/3 rounded-t-md bg-gray-100 transition-all duration-700"
                        style={{ height: `${(EARNINGS_LAST_WEEK[i] / maxEarning) * 100}%` }}
                      />
                      {/* This week bar */}
                      <div
                        className="w-1/3 rounded-t-md bg-purple-600 transition-all duration-700"
                        style={{ height: `${(EARNINGS_THIS_WEEK[i] / maxEarning) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium">{day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* DEMAND FORECAST GRID */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2">
              <BarChart3 size={16} className="text-purple-600" />
              <div>
                <h2 className="font-bold text-gray-900 text-sm">3-Day Demand Forecast</h2>
                <p className="text-xs text-gray-400">Red = surge premium opportunity • Green = accept discounted jobs</p>
              </div>
            </div>
            <div className="p-5 grid grid-cols-3 gap-3">
              {DEMAND_GRID.map((cell, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className={`rounded-xl border p-3 ${demandColors[cell.level]}`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className={`w-2 h-2 rounded-full ${demandDot[cell.level]}`} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">{cell.label}</span>
                  </div>
                  <p className="text-xs font-bold text-gray-900">{cell.day}</p>
                  <p className="text-xs text-gray-500">{cell.time}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* SIDEBAR: Capacity + Recommendations */}
          <div className="space-y-4">
            {/* Workload Capacity */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Target size={16} className="text-purple-600" />
                <h2 className="font-bold text-gray-900 text-sm">Capacity This Week</h2>
              </div>
              <div className="relative w-28 h-28 mx-auto mb-3">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f0f0f0" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke="#7c3aed"
                    strokeWidth="3"
                    strokeDasharray={`${capacityPct} ${100 - capacityPct}`}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-gray-900">{capacityPct}%</span>
                  <span className="text-[10px] text-gray-400">Utilized</span>
                </div>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>12 / 15 slots filled</span>
                <span className="text-amber-600 font-medium">3 open</span>
              </div>
            </div>

            {/* Recommended Slots */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-50">
                <h2 className="font-bold text-gray-900 text-sm">Best Times This Week</h2>
                <p className="text-xs text-gray-400 mt-0.5">AI-recommended earning windows</p>
              </div>
              <div className="divide-y divide-gray-50">
                {RECOMMENDED_SLOTS.map((slot, i) => (
                  <div key={i} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                    <div>
                      <p className="text-xs font-bold text-gray-900">{slot.day} · {slot.time}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">{slot.reason}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">{slot.premium}</span>
                      <ChevronRight size={14} className="text-gray-300" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Alert for missed surge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3"
        >
          <AlertCircle size={18} className="text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-bold text-amber-900">Surge opportunity tomorrow morning!</p>
            <p className="text-xs text-amber-700 mt-0.5">
              ProviderOptimizer detected high demand in G-13 from 9AM–11AM. You can charge a 15% premium on all AC jobs. 
              Consider accepting more bookings in that window.
            </p>
          </div>
        </motion.div>

      </main>
    </div>
  );
}
