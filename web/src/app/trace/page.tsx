'use client';

import React, { useState, useEffect } from 'react';
import TraceViewer from '@/components/TraceViewer';
import { Bot, ShieldCheck, Database, ArrowLeft } from 'lucide-react';

const DEMO_TRACES = [
  {
    agent: 'IntentAgent',
    action: 'LANGUAGE_PARSING',
    reasoning: 'Detected Roman Urdu mixed with English: "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, budget zyada nahi hai." Confidence: 94%. Extracted intent: AC repair, Severity: High, Location: G-13 Islamabad, Timing: Tomorrow Morning, Constraint: Budget sensitive.',
    output: { service: 'ac_technician', severity: 'high', location: 'G-13', urgency: 'tomorrow_morning', constraints: 'low_budget' },
    timestamp: new Date(Date.now() - 10000).toISOString()
  },
  {
    agent: 'MatchingAgent',
    action: 'MULTI_FACTOR_RANKING',
    reasoning: 'Evaluated 12 AC technicians near G-13. Provider A is 3km away but has 98% reliability and matches budget constraints. Provider B is 1km away but has a high cancellation rate (15%) and premium pricing. Selected Provider A (Arsalan Ahmed) to maximize trust score and meet user budget.',
    output: { selected: 'Arsalan Ahmed', scores: { 'Arsalan': 92, 'Zahid': 85 }, factors: ['distance', 'rating', 'reliability', 'price'] },
    timestamp: new Date(Date.now() - 8000).toISOString()
  },
  {
    agent: 'PricingAgent',
    action: 'DYNAMIC_QUOTE_GENERATION',
    reasoning: 'Calculated fair quote. Base rate: PKR 1000. Urgency multiplier: x1.0 (Standard). Complexity charge: PKR 200 (High severity). Surge: None. Applied 10% loyalty discount for user. Total generated quote: PKR 1,080.',
    output: { base: 1000, complexity: 200, discount: -120, final_total: 1080 },
    timestamp: new Date(Date.now() - 6000).toISOString()
  },
  {
    agent: 'SchedulingAgent',
    action: 'CONFLICT_RESOLUTION',
    reasoning: 'Attempted to lock slot 10:00 AM for Arsalan Ahmed. Detected a travel buffer conflict (previous job ends at 9:45 AM, 25 mins travel required). Adjusted proposed slot to 10:15 AM to ensure on-time arrival and prevent no-show risk.',
    output: { locked_slot: '10:15 AM', buffer_added: '25 mins' },
    timestamp: new Date(Date.now() - 4000).toISOString()
  },
  {
    agent: 'BookingAgent',
    action: 'STATE_TRANSITION',
    reasoning: 'User confirmed slot and price. Committed booking to Firestore. Triggered WhatsApp notification gateway. Initiated Job Tracking Simulation.',
    output: { booking_id: 'BK-8472', status: 'CONFIRMED', worker_notified: true },
    timestamp: new Date(Date.now() - 2000).toISOString()
  }
];

export default function GlobalTracePage() {
  const [traces, setTraces] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    // Simulate real-time trace streaming for the video demo
    setIsRunning(true);
    let currentIdx = 0;
    
    const interval = setInterval(() => {
      if (currentIdx < DEMO_TRACES.length) {
        setTraces(prev => [...prev, DEMO_TRACES[currentIdx]]);
        currentIdx++;
      } else {
        setIsRunning(false);
        clearInterval(interval);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <a href="/" className="text-blue-600 flex items-center gap-2 font-bold mb-4 hover:underline">
            <ArrowLeft size={16} /> Back to Dashboard
          </a>
          <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
            <Bot className="text-blue-600" />
            Antigravity Global Trace Center
          </h1>
          <p className="text-gray-500 font-medium mt-1">Live monitoring of AI reasoning, agent state transitions, and orchestrator logs.</p>
        </div>
        
        <div className="flex gap-4">
           <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-3">
             <ShieldCheck className="text-green-500" />
             <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">System Health</p>
                <p className="text-sm font-black text-gray-900">100% OPERATIONAL</p>
             </div>
           </div>
           <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-3">
             <Database className="text-blue-500" />
             <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Nodes</p>
                <p className="text-sm font-black text-gray-900">11 AGENTS ONLINE</p>
             </div>
           </div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden relative">
        {/* Render the TraceViewer component inside a styled container to take full height */}
        <div className="absolute inset-0">
          <TraceViewer traces={traces} isRunning={isRunning} />
        </div>
      </div>
    </div>
  );
}
