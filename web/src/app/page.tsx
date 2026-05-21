'use client';

import React, { useState } from 'react';
import { Bot, Search, Mic, MapPin, Filter, Star, Clock, ShieldCheck, ChevronRight, MessageSquare } from 'lucide-react';
import RealMap from '@/components/RealMap';
import TraceViewer from '@/components/TraceViewer';
import ProviderSidebar from '@/components/ProviderSidebar';
import ConversationalBookingModal from '@/components/ConversationalBookingModal';
import ChatPanel from '@/components/ChatPanel';

const CATEGORIES = [
  { id: 'all', name: 'All Services', urdu: 'تمام سروسز', icon: '🌐', color: 'var(--gray-500)' },
  { id: 'ac', name: 'AC Technician', urdu: 'اے سی ٹیکنیشن', icon: '❄️', color: 'var(--cat-ac)' },
  { id: 'plumber', name: 'Plumber', urdu: 'پلمبر', icon: '🔧', color: 'var(--cat-plumber)' },
  { id: 'electrician', name: 'Electrician', urdu: 'الیکٹریشن', icon: '⚡', color: 'var(--cat-electric)' },
  { id: 'mechanic', name: 'Mechanic', urdu: 'مکینک', icon: '🚗', color: 'var(--cat-mechanic)' },
  { id: 'tutor', name: 'Tutor', urdu: 'ٹیوٹر', icon: '📚', color: 'var(--cat-tutor)' },
  { id: 'beautician', name: 'Beautician', urdu: 'بیوٹیشن', icon: '💄', color: 'var(--cat-beauty)' },
  { id: 'carpenter', name: 'Carpenter', urdu: 'بڑھئی', icon: '🪚', color: 'var(--cat-carpenter)' },
  { id: 'painter', name: 'Painter', urdu: 'پینٹر', icon: '🖌️', color: 'var(--cat-painter)' },
  { id: 'appliance', name: 'Appliances', urdu: 'مشینیں', icon: '🧺', color: 'var(--cat-appliance)' },
  { id: 'security', name: 'Security', urdu: 'سیکیورٹی', icon: '🛡️', color: 'var(--cat-security)' },
  { id: 'gardener', name: 'Gardener', urdu: 'مالی', icon: '🏡', color: 'var(--cat-gardener)' },
  { id: 'driver', name: 'Driver', urdu: 'ڈرائیور', icon: '🚘', color: 'var(--cat-driver)' },
  { id: 'nurse', name: 'Nurse/Caretaker', urdu: 'نرس', icon: '🏥', color: 'var(--cat-nurse)' },
  { id: 'mason', name: 'Mason', urdu: 'معمار', icon: '🧱', color: 'var(--cat-mason)' },
  { id: 'cleaner', name: 'Cleaner', urdu: 'صفائی', icon: '🧹', color: 'var(--cat-cleaner)' },
];

const MOCK_PROVIDERS = [
  { id: 'p1', name: 'Arsalan Ahmed', urduName: 'ارسلان احمد', category: 'ac_technician', urduCategory: 'اے سی ٹیکنیشن', rating: 4.9, jobs: 142, speed: 'Fast', urduSpeed: 'تیز', distance: '1.2 km', urduDistance: '1.2 کلومیٹر', avatar: '👨‍🔧', score: 98, recommended: true },
  { id: 'p2', name: 'Zahid Khan', urduName: 'زاہد خان', category: 'ac_technician', urduCategory: 'اے سی ٹیکنیشن', rating: 4.7, jobs: 89, speed: 'Reliable', urduSpeed: 'قابل اعتماد', distance: '2.5 km', urduDistance: '2.5 کلومیٹر', avatar: '👷', score: 85 },
  { id: 'p3', name: 'Imran Malik', urduName: 'عمران ملک', category: 'plumber', urduCategory: 'پلمبر', rating: 4.8, jobs: 210, speed: 'Expert', urduSpeed: 'ماہر', distance: '3.1 km', urduDistance: '3.1 کلومیٹر', avatar: '🔧', score: 92 },
  { id: 'p4', name: 'Bilal Hussain', urduName: 'بلال حسین', category: 'electrician', urduCategory: 'الیکٹریشن', rating: 4.6, jobs: 56, speed: 'Quick', urduSpeed: 'جلدی', distance: '0.8 km', urduDistance: '0.8 کلومیٹر', avatar: '⚡', score: 79 },
  { id: 'p5', name: 'Sajid Mehmood', urduName: 'ساجد محمود', category: 'plumber', urduCategory: 'پلمبر', rating: 4.9, jobs: 320, speed: 'Veteran', urduSpeed: 'تجربہ کار', distance: '4.5 km', urduDistance: '4.5 کلومیٹر', avatar: '🛠️', score: 95 },
  { id: 'p6', name: 'Asma Bibi', urduName: 'اسماء بی بی', category: 'beautician', urduCategory: 'بیوٹیشن', rating: 4.7, jobs: 115, speed: 'Pro', urduSpeed: 'پرو', distance: '2.2 km', urduDistance: '2.2 کلومیٹر', avatar: '💄', score: 88 },
];

export default function Dashboard() {
  const [query, setQuery] = useState('');
  const [voiceState, setVoiceState] = useState<'idle' | 'listening' | 'processing'>('idle');
  const [confidenceBadge, setConfidenceBadge] = useState<number | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<any>(null);
  const [showBooking, setShowBooking] = useState(false);
  const [activeTab, setActiveTab] = useState('search');
  const [traces, setTraces] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [providers, setProviders] = useState(MOCK_PROVIDERS);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [language, setLanguage] = useState<'ur' | 'en'>('ur');

  const speakResponse = (text: string, lang = language === 'en' ? 'en-US' : 'ur-PK') => {
    if (typeof window === 'undefined') return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  };

  const startVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser doesn't support Speech Recognition.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'en' ? 'en-US' : 'ur-PK';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => setVoiceState('listening');
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      const confidence = event.results[0][0].confidence;
      setQuery(transcript);
      if (event.results[0].isFinal) {
        setConfidenceBadge(Math.round(confidence * 100));
        setVoiceState('processing');
        setTimeout(() => {
          handleSearch(transcript);
          setVoiceState('idle');
        }, 1500);
      }
    };

    recognition.onerror = () => setVoiceState('idle');
    recognition.onend = () => setVoiceState('idle');

    recognition.start();
  };

  const handleSearch = async (text: string) => {
    if (!text.trim()) return;
    
    setIsSearching(true);
    setTraces([]);
    setQuery(text);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/orchestrate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_input: text,
          user_lat: 33.6844,
          user_lng: 73.0479
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      
      const result = await response.json();
      
      // Fix: API returns 'trace' (not 'traces')
      if (result.trace && Array.isArray(result.trace)) {
        setTraces(result.trace.map((t: any) => ({ ...t, timestamp: t.timestamp || new Date().toISOString() })));
      }

      if (result.status === 'clarification_needed') {
        // Show clarification question as a system message
        speakResponse(result.question || 'Kaunsi service chahiye aapko?');
        setIsSearching(false);
        return;
      }

      // Fix: API returns 'providers' (not 'matched_providers')
      const apiProviders = result.providers;
      if (apiProviders && apiProviders.length > 0) {
        // Map API provider schema → frontend display schema
        const mapped = apiProviders.map((p: any, i: number) => ({
          ...p, // Spread to include all snake_case fields for Sidebar
          id: p.id || `api-${i}`,
          name: p.name,
          urduName: p.name, 
          category: p.service_type?.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) || 'Service',
          urduCategory: p.service_type === 'electrician' ? 'الیکٹریشن' :
                        p.service_type === 'plumber' ? 'پلمبر' :
                        p.service_type === 'ac_technician' ? 'اے سی ٹیکنیشن' :
                        p.service_type === 'mechanic' ? 'میکینک' :
                        p.service_type === 'cleaner' ? 'صفائی' :
                        p.service_type || 'سروس',
          rating: p.rating || 4.5,
          distance: `${p.distance_km?.toFixed(1) || '?'} km`,
          urduDistance: `${p.distance_km?.toFixed(1) || '?'} کلومیٹر`,
          speed: p.response_time_mins <= 10 ? 'Fast' : p.response_time_mins <= 20 ? 'Reliable' : 'Expert',
          urduSpeed: p.response_time_mins <= 10 ? 'تیز' : p.response_time_mins <= 20 ? 'قابل اعتماد' : 'ماہر',
          price: p.pricing?.standard_quote || p.hourly_rate_pkr || 1500,
          avatar: p.service_type === 'electrician' ? '⚡' :
                  p.service_type === 'plumber' ? '🔧' :
                  p.service_type === 'ac_technician' ? '❄️' :
                  p.service_type === 'mechanic' ? '🔩' : '🛠️',
          verified: true,
          recommended: i === 0,
          jobs: p.jobs || Math.floor(Math.random() * 200) + 50,
        }));
        setProviders(mapped);
        const top = mapped[0];
        if (top) setSelectedProvider(top);
        speakResponse(
          language === 'ur'
            ? `${top.name} آپ کے لیے بہترین انتخاب ہیں۔`
            : `${top.name} is the best match for you. Rate starts at PKR ${top.price}.`
        );
      }
    } catch (e) {
      console.error("Orchestration failed", e);
    } finally {
      setIsSearching(false);
    }
  };


  const handleCategoryClick = (catId: string) => {
    setSelectedCategory(catId);
    if (catId === 'all') {
      setProviders(MOCK_PROVIDERS);
    } else {
      const filtered = MOCK_PROVIDERS.filter(p => p.category.startsWith(catId));
      setProviders(filtered);
    }
  };

  return (
    <main className="dashboard-layout">
      {/* Left Panel: Search & Discovery */}
      <section className="panel-left">
        <div className="panel-left-header">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="avatar !bg-blue-600 !text-white !rounded-xl shadow-glow-blue">
                 <Bot size={20} />
              </div>
              <div>
                <h2 className="text-sm font-black text-gray-900 uppercase tracking-tighter">Khidmat Ai Orchestrator</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{language === 'en' ? 'Islamabad Node Active' : 'اسلام آباد نوڈ فعال ہے'}</p>
              </div>
            </div>
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button 
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 text-xs font-bold rounded-md ${language === 'en' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                EN
              </button>
              <button 
                onClick={() => setLanguage('ur')}
                className={`px-3 py-1 text-xs font-bold rounded-md ${language === 'ur' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                اردو
              </button>
            </div>
          </div>

          <div className="relative group mb-6">
            <input 
              type="text" 
              placeholder={language === 'en' ? "Describe your service or use mic..." : "Apni service likhein ya bolein..."} 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
              className={`input input-voice ${voiceState === 'listening' ? 'listening' : ''}`}
            />
            {confidenceBadge && voiceState === 'idle' && (
              <div className="absolute left-4 -bottom-6 px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded-md animate-fade-in">
                {confidenceBadge}% confident
              </div>
            )}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {voiceState === 'listening' && (
                <div className="waveform mr-2">
                  <div className="waveform-bar" />
                  <div className="waveform-bar" />
                  <div className="waveform-bar" />
                  <div className="waveform-bar" />
                  <div className="waveform-bar" />
                </div>
              )}
              <button 
                onClick={startVoiceSearch}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${voiceState === 'listening' ? 'bg-red-500 text-white animate-pulse shadow-glow-red' : 'bg-gray-50 text-gray-400 hover:text-blue-600'}`}
              >
                <Mic size={20} />
              </button>
            </div>
          </div>

          <div className="category-scroll custom-scrollbar">
            {CATEGORIES.map(cat => (
              <button 
                key={cat.id} 
                className={`chip chip-category ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat.id)}
                style={selectedCategory === cat.id ? { backgroundColor: cat.color, borderColor: cat.color } : {}}
              >
                <span className="text-lg">{cat.icon}</span>
                {language === 'en' ? cat.name : cat.urdu}
              </button>
            ))}
          </div>
          {selectedCategory !== 'all' && (
            <div className="mt-2 px-1">
               <span className="badge badge-blue">
                 {providers.length} {language === 'en' ? CATEGORIES.find(c => c.id === selectedCategory)?.name + ' professionals available' : CATEGORIES.find(c => c.id === selectedCategory)?.urdu + ' دستیاب ہیں'}
               </span>
            </div>
          )}
        </div>

        <div className="panel-left-body custom-scrollbar">
          <div className="flex items-center justify-between px-4 py-2">
             <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">{language === 'en' ? 'Verified Professionals' : 'تصدیق شدہ پیشہ ور'}</h3>
             <button 
              onClick={() => alert('Filtering options opened.')}
              className="text-[10px] font-bold text-blue-600 uppercase tracking-widest flex items-center gap-1"
             >
               {language === 'en' ? 'Filter' : 'فلٹر'} <Filter size={10} />
             </button>
          </div>

          <div className="space-y-3 p-1">
            {providers.map((p, i) => (
              <div 
                key={p.id} 
                onClick={() => setSelectedProvider(p)}
                className={`provider-card ${p.recommended ? 'recommended' : ''} ${selectedProvider?.id === p.id ? 'active' : ''}`}
                style={{ '--service-color': 'var(--cat-ac)' } as any}
              >
                <div className="flex gap-4">
                  <div className="avatar avatar-lg !rounded-2xl">
                    {p.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-black text-gray-900 truncate">{language === 'en' ? p.name : p.urduName}</h4>
                      <div className="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded-lg border border-yellow-100">
                         <Star size={10} className="text-yellow-500 fill-yellow-500" />
                         <span className="text-[10px] font-black text-yellow-700">{p.rating}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                       <span className="badge badge-gray !text-[10px] uppercase tracking-widest">{language === 'en' ? p.category.replace('_', ' ') : p.urduCategory}</span>
                       <span className="text-[10px] text-gray-400 font-bold">• {p.jobs} {language === 'en' ? 'jobs' : 'کام'}</span>
                    </div>
                    <div className="flex gap-2">
                       <span className="badge badge-green !py-1 !px-2 !text-[9px] uppercase tracking-widest">{language === 'en' ? p.speed : p.urduSpeed}</span>
                       <span className="badge badge-blue !py-1 !px-2 !text-[9px] uppercase tracking-widest">{language === 'en' ? p.distance : p.urduDistance}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Middle Panel: Map View */}
      <section className="panel-map">
        <RealMap />
        
        {/* Floating Search Controls */}
        <div className="absolute top-6 left-6 right-6 flex gap-4 pointer-events-none">
           <div className="bg-white/90 backdrop-blur-md px-6 py-3 rounded-2xl shadow-xl border border-white/50 flex items-center gap-3 pointer-events-auto">
              <MapPin size={18} className="text-blue-600" />
              <span className="font-bold text-gray-900">Islamabad, Sector G-13</span>
           </div>
        </div>

        {/* Selected Provider Overlay */}
        {selectedProvider && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-full max-w-sm px-6 animate-in slide-in-from-bottom duration-500">
             <div className="card !p-6 shadow-2xl !rounded-[2.5rem]">
                <div className="flex justify-between items-center mb-6">
                   <div className="flex items-center gap-4">
                      <div className="avatar avatar-lg">{selectedProvider.avatar}</div>
                      <div>
                         <h3 className="font-black text-gray-900 text-lg">{language === 'en' ? selectedProvider.name : selectedProvider.urduName}</h3>
                         <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">{language === 'en' ? 'Available Now' : 'ابھی دستیاب ہے'}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{language === 'en' ? 'Starting from' : 'شروع'}</p>
                      <p className="text-xl font-black text-gray-900">PKR 1,200</p>
                   </div>
                </div>
                 <div className="flex gap-3">
                    <button 
                     onClick={(e) => {
                       e.stopPropagation();
                       setShowBooking(true);
                     }} 
                     className="btn btn-primary btn-full py-4 rounded-2xl shadow-glow-blue flex-[2]"
                    >
                      {language === 'en' ? 'Book Appointment' : 'بکنگ کریں'}
                    </button>
                    <button 
                      onClick={() => setIsChatOpen(true)}
                      className="btn btn-secondary flex-1 rounded-2xl"
                    >
                      <MessageSquare size={20} />
                    </button>
                 </div>
             </div>
          </div>
        )}
      </section>

      {/* Right Panel: AI Trace Viewer */}
      <section className="panel-right">
        <TraceViewer traces={traces} isRunning={isSearching} />
      </section>

      {/* Modals */}
      <ProviderSidebar 
        provider={selectedProvider} 
        isOpen={!!selectedProvider && !showBooking} 
        onClose={() => setSelectedProvider(null)}
        onBook={() => setShowBooking(true)}
      />

      {showBooking && selectedProvider && (
        <ConversationalBookingModal 
          isOpen={true}
          provider={selectedProvider} 
          onClose={() => setShowBooking(false)} 
          serviceType={selectedProvider?.category || 'Service'}
          language={language}
        />
      )}

      <ChatPanel 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        bookingId="BK-9921" 
        onTraceUpdate={(newTrace) => {
          setTraces(prev => [...newTrace.map((t: any) => ({ ...t, timestamp: t.timestamp || new Date().toISOString() })), ...prev]);
          setActiveTab('ai'); // Switch to AI trace tab to show the reasoning
        }}
      />

      {/* Bottom Nav (Mobile) */}
      <nav className="bottom-nav">
        <a href="#" className={`bottom-nav-item ${activeTab === 'search' ? 'active' : ''}`} onClick={() => setActiveTab('search')}>
           <Search /> <span>Explore</span>
        </a>
        <a href="#" className={`bottom-nav-item ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
           <ShieldCheck /> <span>Bookings</span>
        </a>
        <a href="#" className={`bottom-nav-item ${activeTab === 'ai' ? 'active' : ''}`} onClick={() => setActiveTab('ai')}>
           <Bot /> <span>AI Trace</span>
        </a>
      </nav>
    </main>
  );
}
