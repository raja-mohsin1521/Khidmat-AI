'use client';

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Bot, Map as MapIcon, Search, SlidersHorizontal, Star, MapPin, CheckCircle2, Zap, Play, Square, ExternalLink } from 'lucide-react';
import TraceViewer from '@/components/TraceViewer';
import ProviderSidebar from '@/components/ProviderSidebar';
import BookingModal from '@/components/BookingModal';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const DEMO_SCENARIOS = [
  {
    title: 'Scenario 1: No Providers Available',
    input: 'Mujhe G-15 mein AC technician chahiye abhi',
    traces: [
      { agent: 'IntentAgent', action: 'parse_multilingual_request', confidence: 0.91, reasoning: 'Detected ac_technician request in G-15 sector.', fallback_triggered: false, fallback_reason: null, duration_ms: 820, timestamp: new Date().toISOString(), output: {}, input_summary: 'G-15 AC request' },
      { agent: 'MatchingAgent', action: 'rank_providers', confidence: 0.75, reasoning: 'Zero providers found in G-15. Triggering adjacent sector fallback to G-13 and G-11.', fallback_triggered: true, fallback_reason: 'No providers in requested sector. Searching adjacent sectors.', duration_ms: 310, timestamp: new Date().toISOString(), output: {}, input_summary: 'ac_technician in G-15' },
    ],
    providers: [
      { id: 'adj1', name: 'Ali (Adjacent - G-13)', service_type: 'ac_technician', location: 'G-13', rating: 4.7, review_count: 85, on_time_score: 0.88, years_experience: 5, hourly_rate_pkr: 1200, specializations: ['Split AC'], certifications: ['Govt Certified'], why_chosen: 'Ali is the closest available provider in the adjacent sector G-13.', score_breakdown: { rating: 0.22, on_time: 0.17, distance: 0.12, availability: 0.15, specialization: 0.08, cancellation: 0.09, price: 0.04 } },
      { id: 'adj2', name: 'Usman (Adjacent - G-11)', service_type: 'ac_technician', location: 'G-11', rating: 4.5, review_count: 120, on_time_score: 0.92, years_experience: 8, hourly_rate_pkr: 1500, specializations: ['Compressor Repair'], certifications: [], why_chosen: 'Usman has the highest reliability score among adjacent candidates.', score_breakdown: { rating: 0.20, on_time: 0.19, distance: 0.10, availability: 0.15, specialization: 0.07, cancellation: 0.08, price: 0.03 } }
    ],
  },
  {
    title: 'Scenario 2: Provider Cancels — Auto Reschedule',
    input: 'AC technician booking KHI-20260512-1234 cancel ho gaya',
    traces: [
      { agent: 'SchedulingAgent', action: 'reschedule', confidence: 0.99, reasoning: 'Provider cancelled with 2hr notice. Triggering auto-replacement from nearby available pool.', fallback_triggered: true, fallback_reason: 'Reschedule requested', duration_ms: 240, timestamp: new Date().toISOString(), output: {}, input_summary: 'Cancellation event' },
      { agent: 'MatchingAgent', action: 'rank_providers', confidence: 0.94, reasoning: 'Found 2 alternative providers with available morning slots within 5km.', fallback_triggered: false, fallback_reason: null, duration_ms: 185, timestamp: new Date().toISOString(), output: {}, input_summary: 'Auto-replacement search' },
    ],
    providers: [
      { id: 'rep1', name: 'Hamza (Replacement)', service_type: 'ac_technician', location: 'G-13', rating: 4.8, review_count: 45, on_time_score: 0.97, years_experience: 4, hourly_rate_pkr: 1300, specializations: ['Gas Refilling'], certifications: ['Brand Authorized'], why_chosen: 'Hamza is the best available replacement with immediate morning availability.', score_breakdown: { rating: 0.24, on_time: 0.19, distance: 0.14, availability: 0.15, specialization: 0.10, cancellation: 0.10, price: 0.04 } }
    ],
  },
  {
    title: 'Scenario 3: Ambiguous Request — Clarification',
    input: 'Kuch theek karna hai ghar mein',
    traces: [
      { agent: 'IntentAgent', action: 'parse_multilingual_request', confidence: 0.31, reasoning: 'Confidence 0.31 is below threshold 0.55. Service type cannot be determined. Halting pipeline.', fallback_triggered: true, fallback_reason: 'Low confidence score (< 0.55)', duration_ms: 910, timestamp: new Date().toISOString(), output: { clarification_question: 'Could you specify what service you need — AC, plumber, electrician?' }, input_summary: '"kuch theek karna"' },
    ],
    providers: [],
  },
  {
    title: 'Scenario 4: Double-Booking Conflict',
    input: 'Book karo Ali ko kal 10 AM G-13',
    traces: [
      { agent: 'SchedulingAgent', action: 'find_available_slot', confidence: 1.0, reasoning: 'Slot 2026-05-13T10:00 overlaps existing booking for Muhammad Ali (KHI-20260512-6213). ±120 min buffer violated.', fallback_triggered: true, fallback_reason: 'Slot conflict', duration_ms: 55, timestamp: new Date().toISOString(), output: { suggested_slots: ['2026-05-13T13:00', '2026-05-13T16:00', '2026-05-13T19:00'] }, input_summary: 'Slot check for 10:00 AM' },
    ],
    providers: [
      { id: 'p1', name: 'Muhammad Ali', service_type: 'ac_technician', location: 'G-13', rating: 4.8, review_count: 210, on_time_score: 0.95, years_experience: 12, hourly_rate_pkr: 1400, specializations: ['General Maintenance'], certifications: ['Professional Excellence'], why_chosen: 'Muhammad Ali is the requested provider but has a scheduling conflict.', score_breakdown: { rating: 0.24, on_time: 0.19, distance: 0.15, availability: 0.05, specialization: 0.10, cancellation: 0.09, price: 0.04 } }
    ],
  },
  {
    title: 'Scenario 5: Dispute Raised — Auto Resolution',
    input: 'Provider nahi aaya, full refund chahiye',
    traces: [
      { agent: 'BookingAgent', action: 'handle_no_show', confidence: 1.0, reasoning: 'Provider marked no-show after 45min wait window. Triggering DisputeAgent.', fallback_triggered: true, fallback_reason: 'No-show detected', duration_ms: 120, timestamp: new Date().toISOString(), output: { status: 'no_show' }, input_summary: 'No-show report' },
      { agent: 'DisputeAgent', action: 'resolve_dispute', confidence: 0.99, reasoning: 'No-show confirmed. Full refund authorised automatically. Provider reliability score deducted by 15 points.', fallback_triggered: false, fallback_reason: null, duration_ms: 90, timestamp: new Date().toISOString(), output: { resolution: 'full_refund', refund_amount_pkr: 1400, provider_penalty: -15 }, input_summary: 'Auto no-show resolution' },
    ],
    providers: [],
  },
];


// Mock Map for demo consistency
const MockMap = ({ providers, selectedId, onMarkerClick }: any) => {
  return (
    <div className="relative w-full h-full bg-slate-100 dark:bg-slate-900 overflow-hidden">
      <div className="absolute inset-0 opacity-20 dark:opacity-10 bg-[url('https://api.mapbox.com/styles/v1/mapbox/light-v10/static/73.0479,33.6844,12/800x600?access_token=pk.dummy')] bg-cover" />
      
      {providers.map((p: any, i: number) => (
        <motion.div
          key={p.id}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => onMarkerClick(p)}
          className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 z-10 transition-all ${selectedId === p.id ? 'z-20 scale-110' : ''}`}
          style={{ 
            left: `${30 + (i * 15)}%`, 
            top: `${35 + (i * 12)}%` 
          }}
        >
          <div className="relative group">
            {i === 0 && (
              <div className="absolute inset-0 -m-3 rounded-full bg-emerald-400 animate-ping opacity-20" />
            )}
            <div className={`p-2.5 rounded-2xl shadow-2xl border-2 flex items-center gap-2 transition-colors ${
              i === 0 ? 'bg-emerald-500 border-emerald-200 dark:border-emerald-700' : 
              selectedId === p.id ? 'bg-slate-900 border-slate-700 dark:bg-slate-700' : 'bg-white border-slate-100 dark:bg-slate-800 dark:border-slate-700'
            }`}>
              <div className={`w-6 h-6 rounded-xl flex items-center justify-center text-[11px] font-black ${
                i === 0 ? 'bg-white text-emerald-600' : 
                selectedId === p.id ? 'bg-white text-slate-900' : 'bg-slate-900 text-white dark:bg-slate-600'
              }`}>
                {i + 1}
              </div>
              <span className={`text-[12px] font-black tracking-tight ${
                i === 0 || selectedId === p.id ? 'text-white' : 'text-slate-800 dark:text-slate-200'
              }`}>
                {p.name.split(' ')[0]}
              </span>
            </div>
            {p.is_booked && (
              <div className="absolute -top-1.5 -right-1.5 bg-primary text-white rounded-full p-1 shadow-lg border-2 border-white dark:border-slate-800">
                <CheckCircle2 size={10} />
              </div>
            )}
          </div>
        </motion.div>
      ))}

      <div className="absolute bottom-6 right-6 glass-card p-3 rounded-2xl text-[11px] font-mono text-muted border border-border shadow-2xl">
        ISLAMABAD CORE | 33.6844, 73.0479
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [input, setInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [traces, setTraces] = useState<any[]>([]);
  const [providers, setProviders] = useState<any[]>([]);
  const [pricing, setPricing] = useState<any>(null);
  const [serviceType, setServiceType] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoStep, setDemoStep] = useState(0);
  const [demoRunning, setDemoRunning] = useState(false);
  const [clarificationQuestion, setClarificationQuestion] = useState('');
  const demoTimerRef = useRef<any>(null);

  const runDemo = async () => {
    setDemoRunning(true);
    setIsDemoMode(true);
    for (let i = 0; i < DEMO_SCENARIOS.length; i++) {
      setDemoStep(i);
      const scenario = DEMO_SCENARIOS[i];
      setInput(scenario.input);
      setTraces([]);
      setProviders([]);
      // Stream traces in one by one
      for (let j = 0; j < scenario.traces.length; j++) {
        await new Promise(r => setTimeout(r, 700));
        setTraces(prev => [...prev, scenario.traces[j]]);
      }
      await new Promise(r => setTimeout(r, 400));
      setProviders(scenario.providers);
      await new Promise(r => setTimeout(r, 3000));
    }
    setDemoRunning(false);
  };

  const stopDemo = () => {
    setDemoRunning(false);
    setIsDemoMode(false);
    setDemoStep(0);
  };



  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input) return;

    setIsSearching(true);
    setTraces([]);
    setProviders([]);
    
    try {
      const res = await axios.post('http://localhost:8000/orchestrate', {
        user_input: input,
        user_lat: 33.6844,
        user_lng: 73.0479
      });

      setTraces(res.data.trace || []);
      setProviders(res.data.providers || []);
      setPricing(res.data.pricing || null);
      setClarificationQuestion(res.data.question || '');
      
      if (res.data.service_type) {
        setServiceType(res.data.service_type);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleProviderClick = (p: any) => {
    setSelectedProvider(p);
    if (p.pricing) setPricing(p.pricing);
    setIsSidebarOpen(true);
  };

  const handleBook = () => {
    setIsSidebarOpen(false);
    setIsBookingModalOpen(true);
  };

  return (
    <div className="h-screen w-full bg-background flex flex-col lg:flex-row overflow-hidden font-sans">
      {/* Left Panel: Search & Results */}
      <div className="w-full lg:w-[420px] h-[55vh] lg:h-full shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-border shadow-2xl z-20">
        <div className="p-6 border-b border-border bg-card/30 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
              <Bot className="text-white" size={18} />
            </div>
            <h1 className="text-xl font-black tracking-tighter text-foreground">KHIDMAT<span className="text-primary">AI</span></h1>
            <Link href="/provider" className="ml-auto text-[11px] text-muted hover:text-primary transition-colors flex items-center gap-1.5 font-bold uppercase tracking-wider">
              Provider View <ExternalLink size={12} />
            </Link>
          </div>

          {/* Demo Mode Toggle */}
          <div className="mb-4 flex gap-2">
            {!demoRunning ? (
              <button
                onClick={runDemo}
                className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-colors"
              >
                <Play size={14} /> Demo Mode (5 Scenarios)
              </button>
            ) : (
              <button
                onClick={stopDemo}
                className="flex-1 flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-colors"
              >
                <Square size={14} /> Stop Demo
              </button>
            )}
          </div>

          {/* Demo scenario indicator */}
          {isDemoMode && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-4 bg-purple-50 border border-purple-200 rounded-xl p-3"
            >
              <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">Demo Mode Active</p>
              <p className="text-xs text-purple-600 mt-1">{DEMO_SCENARIOS[demoStep]?.title}</p>
              <div className="flex gap-1 mt-2">
                {DEMO_SCENARIOS.map((_, i) => (
                  <div key={i} className={`h-1 flex-1 rounded-full ${i <= demoStep ? 'bg-purple-600' : 'bg-purple-200'}`} />
                ))}
              </div>
            </motion.div>
          )}


          <form onSubmit={handleSearch} className="relative mb-4">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="How can we help you today?"
              className="w-full pl-12 pr-4 py-4 bg-muted/5 rounded-2xl text-sm border-2 border-transparent focus:border-primary focus:bg-background outline-none transition-all shadow-inner dark:placeholder-slate-500"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <button 
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-foreground text-background p-2.5 rounded-xl hover:opacity-90 transition-all active:scale-95 shadow-lg"
            >
              <Zap size={16} className={isSearching ? 'animate-pulse' : ''} />
            </button>
          </form>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-muted uppercase tracking-[0.2em]">
              {providers.length > 0 ? `${providers.length} AI Ranked Providers` : 'Trending: AC Repair, Cleaning'}
            </span>
            <button className="p-2 hover:bg-muted/10 rounded-xl transition-all active:scale-90 text-muted">
              <SlidersHorizontal size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {isSearching ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-24 bg-gray-50 rounded-2xl animate-pulse flex items-center p-4 gap-4">
                <div className="w-12 h-12 bg-gray-200 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-2 bg-gray-100 rounded w-1/3" />
                </div>
              </div>
            ))
          ) : providers.map((p, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={p.id}
              onClick={() => handleProviderClick(p)}
              className={`p-5 rounded-3xl cursor-pointer border-2 transition-all active:scale-[0.98] ${
                selectedProvider?.id === p.id 
                ? 'border-primary bg-primary/5 shadow-inner' 
                : 'border-transparent bg-muted/5 hover:bg-background hover:border-border hover:shadow-xl'
              }`}
            >
              <div className="flex items-center gap-5">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg ${
                  i === 0 ? 'bg-emerald-500 text-white' : 'bg-muted/10 text-muted'
                }`}>
                  {i + 1}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-black text-foreground tracking-tight">{p.name}</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 dark:bg-amber-900/20 rounded-full border border-amber-100 dark:border-amber-800">
                      <Star size={12} className="fill-amber-400 text-amber-400" />
                      <span className="text-[11px] font-black text-amber-700 dark:text-amber-300">{p.rating}</span>
                    </div>
                  </div>
                  <p className="text-[12px] text-muted font-medium">{p.location} • <span className="text-emerald-600 dark:text-emerald-400 font-bold">{p.on_time_score * 100}% reliable</span></p>
                </div>
              </div>
            </motion.div>
          ))}
          {providers.length === 0 && !isSearching && (
            <div className="h-full flex flex-col items-center justify-center text-center p-10">
              <div className="w-20 h-20 bg-muted/10 rounded-full flex items-center justify-center mb-6">
                <Search size={36} className="text-muted" />
              </div>
              <h3 className="font-black text-foreground text-lg tracking-tighter">
                {clarificationQuestion ? 'More Details Needed' : 'Ready for Khidmat?'}
              </h3>
              <p className="text-xs text-muted mt-2 uppercase font-bold tracking-[0.2em] max-w-[250px]">
                {clarificationQuestion || 'Enter a request in Roman Urdu or English'}
              </p>
              {clarificationQuestion && (
                <button 
                  onClick={() => setInput('')}
                  className="mt-6 text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
                >
                  Clear and try again
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Center Panel: Map */}
      <div className="flex-1 relative min-h-[45vh] lg:min-h-0">
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20">
          <AnimatePresence>
            {isSearching && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass-card px-8 py-4 rounded-full shadow-2xl border border-white/50 flex items-center gap-4"
              >
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin shadow-[0_0_10px_var(--primary)]" />
                <span className="text-xs font-black text-foreground uppercase tracking-[0.2em] italic">KhidmatAI agents thinking...</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <MockMap 
          providers={providers} 
          selectedId={selectedProvider?.id} 
          onMarkerClick={handleProviderClick}
        />
      </div>

      {/* Right Panel: Trace Viewer */}
      <div className="w-full lg:w-[450px] hidden lg:block shrink-0 border-t lg:border-t-0">
        <TraceViewer traces={traces} isRunning={isSearching} />
      </div>

      {/* Overlays */}
      <ProviderSidebar 
        provider={selectedProvider}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onBook={handleBook}
      />

      {selectedProvider && pricing && (
        <BookingModal 
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          provider={selectedProvider}
          pricing={pricing}
          serviceType={serviceType}
        />
      )}
    </div>
  );
}
