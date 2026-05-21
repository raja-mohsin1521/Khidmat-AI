'use client';

import React from 'react';
import { X, Star, MapPin, Award, Zap, ShieldCheck, Briefcase, Sparkles, Send } from 'lucide-react';

interface Provider {
  id: string;
  name: string;
  service_type: string;
  location: string;
  rating: number;
  review_count: number;
  on_time_score: number;
  years_experience: number;
  certifications: string[];
  specializations: string[];
  hourly_rate_pkr: number;
  score_breakdown: Record<string, number>;
  why_chosen?: string;
}

const ScoreBar = ({ label, value }: { label: string; value: number }) => {
  const percentage = Math.min(100, (value / 0.25) * 100);
  const status = percentage > 80 ? 'high' : percentage > 50 ? 'medium' : 'low';
  
  return (
    <div className="score-bar-row">
      <span className="score-bar-label">{label}</span>
      <div className="score-bar-track">
        <div 
          className={`score-bar-fill ${status}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="score-bar-value">{Math.round(percentage)}%</span>
    </div>
  );
};

export default function ProviderSidebar({ provider, isOpen, onClose, onBook }: { provider: Provider | null; isOpen: boolean; onClose: () => void; onBook: () => void }) {
  if (!provider) return null;

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md transition-opacity duration-500" onClick={onClose} />
          
          <div className="relative w-full max-w-md bg-white/95 h-full shadow-premium animate-in slide-in-from-right duration-500 overflow-y-auto border-l border-white/20 custom-scrollbar">
            <div className="p-10">
              <button onClick={onClose} className="p-3 absolute top-8 right-8 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all duration-300">
                <X size={24} />
              </button>

              <div className="flex items-center gap-6 mb-12 mt-8">
                <div className="relative">
                   <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-glow-blue animate-float">
                      <Briefcase size={40} />
                   </div>
                   <div className="absolute -bottom-2 -right-2 bg-green-500 border-4 border-white w-8 h-8 rounded-full shadow-lg flex items-center justify-center">
                      <Zap size={14} className="text-white fill-white" />
                   </div>
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-2">{provider.name}</h2>
                  <p className="text-xs font-black text-blue-600 uppercase tracking-[0.25em]">{provider.service_type?.replace('_', ' ') || 'Expert Professional'}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="flex items-center px-3 py-1 bg-amber-50 text-amber-600 rounded-full border border-amber-100">
                      <Star size={14} className="fill-amber-500 mr-1.5" />
                      <span className="text-sm font-black">{provider.rating || '4.9'}</span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest italic">({provider.review_count || 0} reviews)</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-12">
                {[
                  { icon: MapPin, label: "Location", val: provider.location || 'Islamabad' },
                  { icon: Award, label: "Experience", val: `${provider.years_experience || 5}+ Years` },
                  { icon: Zap, label: "Reliability", val: `${Math.round((provider.on_time_score || 0.95) * 100)}%` },
                  { icon: ShieldCheck, label: "Base Rate", val: `${provider.hourly_rate_pkr || 1200} PKR` },
                ].map((stat, i) => (
                  <div key={i} className="glass-card !p-5 !rounded-[1.5rem] hover:scale-[1.02] transition-transform duration-300">
                    <div className="flex items-center gap-2 text-slate-400 mb-2.5">
                      <stat.icon size={12} className="text-blue-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest">{stat.label}</span>
                    </div>
                    <p className="text-[15px] font-black text-slate-900">{stat.val}</p>
                  </div>
                ))}
              </div>

              <div className="mb-12">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-6 border-b border-slate-100 pb-3 flex items-center justify-between">
                  <span>Agentic Analysis</span>
                  <Sparkles size={14} className="text-blue-600" />
                </h3>
                <div className="p-7 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-[2rem] mb-10 border border-blue-100/50 shadow-sm">
                   <p className="text-[15px] text-slate-700 leading-relaxed font-medium italic opacity-90">
                     "{provider.why_chosen || 'Identified as a top-tier provider based on local demand patterns, historical consistency, and proximity to your current location.'}"
                   </p>
                </div>
                
                <div className="space-y-6">
                  <ScoreBar label="Rating Factor" value={provider.score_breakdown?.rating ?? 0.22} />
                  <ScoreBar label="Reliability Index" value={provider.score_breakdown?.on_time ?? 0.18} />
                  <ScoreBar label="Proximity Score" value={provider.score_breakdown?.distance ?? 0.15} />
                  <ScoreBar label="Availability" value={provider.score_breakdown?.availability ?? 0.15} />
                  <ScoreBar label="Experience Weight" value={provider.score_breakdown?.specialization ?? 0.12} />
                </div>
              </div>

              <div className="mb-14">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-5 border-b border-slate-100 pb-3">Skills & Certifications</h3>
                <div className="flex flex-wrap gap-2.5">
                  {(provider.specializations || ['General Repair']).map(s => (
                    <span key={s} className="px-4 py-2 rounded-xl text-[11px] font-bold bg-slate-50 text-slate-600 border border-slate-100 hover:bg-slate-100 transition-colors cursor-default">{s}</span>
                  ))}
                  {(provider.certifications || ['Verified Professional']).map(c => (
                    <span key={c} className="flex items-center px-4 py-2 bg-green-50 text-green-700 border border-green-100 rounded-xl text-[11px] font-black tracking-widest uppercase">
                      <ShieldCheck size={14} className="mr-2 fill-green-500/20" /> {c}
                    </span>
                  ))}
                </div>
              </div>

              <button 
                onClick={onBook}
                className="btn-premium w-full py-6 rounded-[2rem] text-white font-black text-lg tracking-wider hover:shadow-glow-blue flex items-center justify-center gap-3 group"
              >
                <span>BOOK THIS PROVIDER</span>
                <Send size={20} className="group-hover:translate-x-2 transition-transform duration-300" />
              </button>
              
              <p className="text-center text-[11px] font-medium text-slate-400 mt-6 tracking-wide">
                Secure payment handled via KhidmatAI Pay
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
