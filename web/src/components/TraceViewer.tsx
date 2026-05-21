'use client';

import React, { useState, useEffect } from 'react';
import { Bot, Activity, Clock, CheckCircle2, ChevronDown, ChevronUp, Copy, Check, Download, Share, List, Code, AlignLeft, Mic, Volume2 } from 'lucide-react';

interface TraceEntry {
  agent: string;
  action: string;
  reasoning: string;
  output: any;
  timestamp: string;
}

const AGENT_MAP: Record<string, string> = {
  IntentAgent: 'intent',
  MatchingAgent: 'matching',
  PricingAgent: 'pricing',
  SchedulingAgent: 'scheduling',
  BookingAgent: 'booking',
  DisputeAgent: 'dispute',
  VoiceAgent: 'voice',
  LoyaltyAgent: 'loyalty'
};

const TraceCard = ({ entry }: { entry: TraceEntry }) => {
  const [expanded, setExpanded] = useState(false);
  if (!entry) return null;
  const agentType = AGENT_MAP[entry.agent] || 'intent';

  return (
    <div className="trace-entry animate-fade-in">
      <div className="trace-entry-header" onClick={() => setExpanded(!expanded)}>
        <span className={`trace-agent-badge ${agentType}`}>
          {entry.agent.replace('Agent', '').toUpperCase()}
        </span>
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate flex-1">
          {entry.action.replace(/_/g, ' ')}
        </span>
        <div className="flex items-center gap-2 text-gray-500">
          <Clock size={10} />
          <span className="text-[9px] font-mono">{entry.timestamp.split('T')[1]?.substring(0, 5) || '--:--'}</span>
          {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </div>
      </div>
      
      <div className="trace-reasoning">
        {entry.reasoning}
      </div>

      {expanded && (
        <pre className="trace-output">
          {JSON.stringify(entry.output, null, 2)}
        </pre>
      )}
    </div>
  );
};

export default function TraceViewer({ traces = [], isRunning = false }: { traces?: TraceEntry[]; isRunning?: boolean }) {
  const [activeTab, setActiveTab] = useState<'live' | 'json' | 'summary' | 'voice'>('live');

  return (
    <div className="trace-viewer">
      <div className="trace-header">
        <div className="trace-title">
          <Bot size={18} className="text-blue-500" />
          Antigravity Reasoning
        </div>
        <div className="flex items-center gap-2">
           <div className="trace-status-dot"></div>
           <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">Live Engine</span>
        </div>
      </div>

      <div className="trace-tabs">
        <div 
          className={`trace-tab ${activeTab === 'live' ? 'active' : ''}`}
          onClick={() => setActiveTab('live')}
        >
          Live Feed
        </div>
        <div 
          className={`trace-tab ${activeTab === 'json' ? 'active' : ''}`}
          onClick={() => setActiveTab('json')}
        >
          JSON Trace
        </div>
        <div 
          className={`trace-tab ${activeTab === 'summary' ? 'active' : ''}`}
          onClick={() => setActiveTab('summary')}
        >
          Summary
        </div>
        <div 
          className={`trace-tab ${activeTab === 'voice' ? 'active' : ''}`}
          onClick={() => setActiveTab('voice')}
        >
          Voice 🎤
        </div>
      </div>

      <div className="trace-body custom-scrollbar">
        {activeTab === 'live' && (
          <div className="space-y-2">
            {traces.map((t, i) => (
              <TraceCard key={i} entry={t} />
            ))}
            {traces.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center py-20 opacity-20">
                <Activity size={48} className="text-white mb-4" />
                <p className="text-[10px] font-black text-white uppercase tracking-[0.3em]">System Idle</p>
              </div>
            )}
            {isRunning && (
              <div className="flex items-center gap-2 p-3 bg-white/5 rounded-lg border border-white/5">
                 <div className="loading-spinner"></div>
                 <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Agent is thinking...</span>
              </div>
            )}
          </div>
        )}

        {activeTab === 'json' && (
          <pre className="trace-output !bg-transparent !p-0 !border-none !text-[11px]">
            {JSON.stringify(traces, null, 2)}
          </pre>
        )}

        {activeTab === 'summary' && (
           <div className="space-y-4 py-4">
              {traces.map((t, i) => (
                <div key={i} className="flex gap-4 group">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
                    <div className="w-px h-full bg-white/10 my-1 group-last:hidden"></div>
                  </div>
                  <div>
                    <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">{t.agent}</span>
                    <p className="text-xs text-gray-300 mt-1 leading-relaxed">{t.reasoning}</p>
                  </div>
                </div>
              ))}
           </div>
        )}

        {activeTab === 'voice' && (
           <div className="space-y-6 py-4 px-2">
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                 <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-black text-pink-400 uppercase tracking-widest flex items-center gap-2">
                       <Mic size={12} /> Audio Analysis
                    </span>
                    <span className="badge !bg-pink-500/20 !text-pink-400 !text-[9px]">Roman Urdu (94%)</span>
                 </div>
                 <div className="flex items-end gap-1 h-12 mb-4 px-2">
                    {[0.2, 0.4, 0.8, 0.3, 0.9, 0.5, 0.7, 0.4, 0.6, 0.2, 0.5].map((h, i) => (
                      <div key={i} className="flex-1 bg-pink-500/30 rounded-t-sm" style={{ height: `${h * 100}%` }}></div>
                    ))}
                 </div>
                 <div className="text-sm leading-relaxed font-medium">
                    <span className="text-white">AC</span> <span className="text-white">chahiye</span> <span className="text-gray-500">emergency</span> <span className="text-white">mein</span> <span className="text-white">G-13</span> <span className="text-white">Islamabad</span>
                 </div>
              </div>

              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                 <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                    <Volume2 size={12} /> TTS Output
                 </span>
                 <p className="text-xs text-gray-300 italic mb-3">"Muhammad Ali aapke liye best match hain. Rate 1200 rupay per ghanta."</p>
                 <div className="flex items-center gap-2">
                    <button className="btn btn-sm !bg-white/10 !border-none !text-white flex items-center gap-2">
                       <Volume2 size={10} /> Replay
                    </button>
                    <span className="text-[9px] font-bold text-gray-500">Urdu (Standard A)</span>
                 </div>
              </div>

              <div className="pt-4 border-t border-white/5">
                 <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">STT → Intent Mapping</p>
                 <div className="space-y-2">
                    <div className="flex justify-between text-[10px]">
                       <span className="text-gray-400">Tokens</span>
                       <span className="text-green-400">Validated</span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                       <span className="text-gray-400">Intent</span>
                       <span className="text-blue-400">BOOKING_REQUEST</span>
                    </div>
                 </div>
              </div>
           </div>
        )}
      </div>

      <div className="p-3 bg-black/20 border-t border-white/5 flex justify-between items-center">
         <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">v1.0.2 Stable</span>
         <div className="flex gap-2">
            <button className="text-gray-500 hover:text-white transition-colors"><Copy size={12} /></button>
            <button className="text-gray-500 hover:text-white transition-colors"><Download size={12} /></button>
         </div>
      </div>
    </div>
  );
}
