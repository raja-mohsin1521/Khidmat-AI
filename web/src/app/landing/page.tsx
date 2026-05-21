import React from 'react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Hero Section */}
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <h1 className="text-5xl font-extrabold mb-4 tracking-tight">
          <span className="text-primary-600 font-urdu mr-4">خدمت AI</span>
          KhidmatAI
        </h1>
        <p className="text-xl text-slate-600 mb-2 font-semibold">
          Agentic Service Marketplace for Pakistan
        </p>
        <p className="text-md text-slate-500 mb-10">
          AI Seekho Hackathon 2026
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center gap-4 mb-16">
          <a href="https://youtu.be/placeholder-link" target="_blank" rel="noreferrer"
             className="px-8 py-4 rounded-full bg-slate-900 text-white font-bold hover:bg-slate-800 transition shadow-lg flex items-center gap-2">
            <span>▶</span> Watch Demo
          </a>
          <Link href="/" 
                className="px-8 py-4 rounded-full bg-primary-600 text-white font-bold hover:bg-primary-700 transition shadow-lg flex items-center gap-2">
            <span>🌐</span> Open Web App
          </Link>
          <a href="https://drive.google.com/file/d/placeholder/view" target="_blank" rel="noreferrer"
             className="px-8 py-4 rounded-full bg-white text-slate-900 font-bold border-2 border-slate-200 hover:border-slate-300 transition shadow-sm flex items-center gap-2">
            <span>📱</span> Get APK
          </a>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap justify-center gap-3 mb-16">
          {['11 AI Agents', '15 Categories', 'Voice in Urdu', 'Fine-tuned Model', 'Real-time Tracking', 'AI Translation Chat'].map(badge => (
            <span key={badge} className="px-4 py-2 rounded-full bg-primary-50 text-primary-700 text-sm font-bold border border-primary-100">
              {badge}
            </span>
          ))}
        </div>

        <hr className="border-slate-200 mb-12" />

        {/* Screenshot Placeholder */}
        <div className="w-full bg-white rounded-3xl shadow-xl overflow-hidden mb-12 border border-slate-200 aspect-video flex items-center justify-center relative">
            <div className="absolute inset-0 bg-slate-100 animate-pulse"></div>
            <p className="text-slate-400 font-medium z-10">[ hero_01_main_dashboard.png ]</p>
            {/* Note: In a real environment, you would use next/image here */}
            {/* <img src="/screenshots/web/hero_01_main_dashboard.png" alt="KhidmatAI Dashboard" className="w-full h-full object-cover relative z-20" /> */}
        </div>

        <hr className="border-slate-200 mb-12" />

        {/* How It Works */}
        <div className="text-left max-w-2xl mx-auto mb-16">
          <h2 className="text-2xl font-bold mb-8 text-center">How It Works</h2>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-lg shrink-0">1</div>
              <div>
                <h3 className="font-bold text-lg mb-1">Speak or type in Urdu/English</h3>
                <p className="text-slate-600">Our voice interface and fine-tuned model understand informal, code-switched requests perfectly.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-lg shrink-0">2</div>
              <div>
                <h3 className="font-bold text-lg mb-1">AI agents match best provider</h3>
                <p className="text-slate-600">11 Antigravity agents orchestrate intent parsing, matching, and dynamic pricing in real time.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-lg shrink-0">3</div>
              <div>
                <h3 className="font-bold text-lg mb-1">Conversational booking</h3>
                <p className="text-slate-600">Get a confirmed slot and transparent quote in under 2 minutes through intelligent dialogue.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-lg shrink-0">4</div>
              <div>
                <h3 className="font-bold text-lg mb-1">Track, chat, pay, review</h3>
                <p className="text-slate-600">Real-time map tracking and AI-translated chat keep you in sync with your worker until the job is done.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Links */}
        <div className="flex justify-center gap-6 text-sm font-semibold text-slate-500">
          <a href="https://github.com/team/khidmatai" target="_blank" rel="noreferrer" className="hover:text-primary-600 transition">GitHub</a>
          <a href="/docs/guide" className="hover:text-primary-600 transition">Judge Guide</a>
          <a href="/docs" className="hover:text-primary-600 transition">Documentation</a>
        </div>
      </div>
    </div>
  );
}
