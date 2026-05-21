'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Mic, Send, Volume2, ShieldCheck, Clock, MapPin, ChevronLeft, Bot, Sparkles, Zap } from 'lucide-react';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  options?: string[];
  spoken?: boolean;
}

export default function ConversationalBookingModal({ isOpen, provider, onClose, serviceType, language = 'ur' }: any) {
  const initialGreeting = language === 'en' 
    ? `Hello! I am Khidmat Ai. I will help you book ${provider.name}.`
    : `Assalam-o-Alaikum! Main Khidmat Ai hoon. Aap ke liye ${provider.name} ko book karne mein madad karunga.`;
  const initialOptions = language === 'en' ? ['Okay', 'Have a question?'] : ['Theek hai', 'Zaroori sawal?'];

  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'ai', text: initialGreeting, options: initialOptions }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputText, setInputText] = useState('');
  const [price, setPrice] = useState(0);
  const [step, setStep] = useState(1);
  const [isComplete, setIsComplete] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [useLocalFlow, setUseLocalFlow] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [dynamicPrice, setDynamicPrice] = useState(provider?.pricing?.standard_quote || 1380);
  const [dynamicBreakdown, setDynamicBreakdown] = useState(provider?.pricing?.breakdown);
  const [dynamicReasoning, setDynamicReasoning] = useState(provider?.pricing?.ai_reasoning);

  // Local 5-step booking conversation flow (works without backend)
  const LOCAL_STEPS = [
    null, // step 0 unused
    { // step 1 - already shown as greeting
      question: initialGreeting,
      options: initialOptions,
    },
    {
      question: language === 'en'
        ? `Great! Please share your exact address (Area, Street, House #).`
        : `Theek hai! Aapka mukammal address kya hai? (Area, Gali, Makan number)`,
      options: language === 'en' ? ['G-13/1', 'F-7/2', 'I-8/4'] : ['جی 13', 'ایف 7', 'آئی 8'],
    },
    {
      question: language === 'en'
        ? `What time should I send the professional? (e.g., 2:00 PM today)`
        : `Kis waqt professional ko bhejun? (Maslan: Aaj dopahar 2 baje)`,
      options: language === 'en' ? ['Right now', '2:00 PM today', '10:00 AM tomorrow'] : ['Abhi bhej dein', 'Aaj 2 baje', 'Kal subah 10 baje'],
    },
    {
      question: language === 'en'
        ? `What exactly needs fixing? If you're not sure, we can do an inspection for PKR 500.`
        : `Theek hai! Masla kya hai? Agar nahi pata toh hum 500 PKR mein inspection kar sakte hain.`,
      options: language === 'en' ? ['Fan Repair', 'Wiring Short', 'Not sure (Inspection)'] : ['پنکھا ٹھیک کرنا', 'شارٹ سرکٹ', 'نہیں پتہ (انسپیکشن)'],
    },
    {
      question: language === 'en'
        ? `Perfect! Booking confirmed. The professional will visit your location. Total: PKR ${dynamicPrice}.`
        : `Bohat khoob! Aapki booking confirm ho gayi hai. Total: PKR ${dynamicPrice}.`,
      options: [],
      isComplete: true,
    },
  ];

  useEffect(() => {
    if (isOpen) {
      const startPrice = price;
      const target = dynamicPrice;
      if (startPrice === target) return;

      let startTime: number | null = null;
      const duration = 800; // 800ms animation

      const animate = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const currentPrice = Math.floor(startPrice + (target - startPrice) * progress);
        
        setPrice(currentPrice);

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      requestAnimationFrame(animate);
    }
  }, [isOpen, dynamicPrice]);


  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen && !sessionId) {
      const startConv = async () => {
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/conversation/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              customer_uid: 'user_123',
              service_category: serviceType,
              initial_text: language === 'en' ? `I want to book ${provider.name}` : `Mujhe ${provider.name} book karna hai`,
              language: language,
              provider: provider
            })
          });
          const data = await res.json();
          setSessionId(data.session_id);
          if (data.suggested_price) setDynamicPrice(data.suggested_price);
          if (data.price_breakdown) setDynamicBreakdown(data.price_breakdown);
          if (data.ai_reasoning) setDynamicReasoning(data.ai_reasoning);
          
          if (data.next_message) {
             setMessages([{ id: 'start', sender: 'ai', text: data.next_message, options: data.options }]);
          }
        } catch (e) {
          setSessionId('local');
          setUseLocalFlow(true);
        }
      };
      startConv();
    }
  }, [isOpen, sessionId, provider.name, serviceType]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), sender: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Local flow: no backend needed
    if (useLocalFlow || !sessionId || sessionId === 'local') {
      await new Promise(r => setTimeout(r, 700)); // realistic delay
      
      const isUr = language === 'ur';
      const fillerWords = ['theek hai', 'okay', 'ok', 'yes', 'no', 'ji', 'acha', 'han', 'haan', 'fine', 'ready', 'hi', 'hello'];
      const cleanText = text.trim().toLowerCase();
      
      let isValid = text.length > 2;
      if (step > 1 && (fillerWords.includes(cleanText) || text.length < 4)) {
        isValid = false;
      }
      
      if (isValid) {
        const nextStep = step + 1;
        const stepData = LOCAL_STEPS[Math.min(nextStep, LOCAL_STEPS.length - 1)];
        
        // Dynamic price update for local flow
        if (text.toLowerCase().includes('not sure') || text.includes('نہیں پتہ') || text.includes('inspection')) {
          setDynamicPrice(500);
          setDynamicBreakdown({
            arrival_fee: 200,
            urgency_fee: 100,
            inspection_fee: 200,
            labour_fee: 0,
            total: 500
          });
          setDynamicReasoning({
            summary_en: "Price set to PKR 500 base inspection fee.",
            summary_ur: "PKR 500 inspection fee apply kar di gayi hai.",
            value_score: 'good'
          });
        }

        const aiMsg: Message = {
          id: Date.now().toString(),
          sender: 'ai',
          text: stepData?.question || (isUr ? 'شکریہ!' : 'Thank you!'),
          options: stepData?.options || [],
        };
        setMessages(prev => [...prev, aiMsg]);
        setStep(nextStep);
        if (stepData?.isComplete || nextStep >= LOCAL_STEPS.length) setIsComplete(true);
      } else {
        // Stay on same step
        const aiMsg: Message = {
          id: Date.now().toString(),
          sender: 'ai',
          text: isUr ? "Mazaarat! Thoda detail mein batayein?" : "Sorry, could you please provide more details?",
          options: LOCAL_STEPS[step]?.options || [],
        };
        setMessages(prev => [...prev, aiMsg]);
      }
      
      setIsTyping(false);
      return;
    }

    // Backend flow
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/conversation/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, answer: text }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      const data = await res.json();
      
      if (data.suggested_price) setDynamicPrice(data.suggested_price);
      if (data.price_breakdown) setDynamicBreakdown(data.price_breakdown);
      if (data.ai_reasoning) setDynamicReasoning(data.ai_reasoning);

      const aiMsg: Message = {
        id: Date.now().toString(),
        sender: 'ai',
        text: data.next_message,
        options: data.options
      };
      setMessages(prev => [...prev, aiMsg]);
      setStep(data.current_step);
      if (data.is_complete) setIsComplete(true);
    } catch (e) {
      setUseLocalFlow(true);
    } finally {
      setIsTyping(false);
    }
  };

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'en' ? 'en-US' : 'ur-PK';
    window.speechSynthesis.speak(utterance);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay !p-0">
      <div className="modal !max-w-none !w-full !h-full !rounded-none flex animate-fade-in">
        
        {/* Left Side: Info & Price */}
         <div className="w-[40%] bg-gray-50 border-r border-gray-200 p-10 flex flex-col justify-center items-center">
            <div className="w-full max-w-sm">
              <div className="flex items-center gap-4 mb-6">
                 <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-glow-blue">
                    <ShieldCheck size={28} />
                 </div>
                 <div>
                    <h2 className="text-xl font-black text-gray-900">{serviceType.replace('_', ' ').toUpperCase()}</h2>
                    <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">{provider.name}</p>
                 </div>
              </div>

              {/* Live Price Card */}
              <div className="glass-card !p-7 shadow-premium !rounded-[2.5rem] mb-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:rotate-12 transition-transform duration-700">
                   <Sparkles size={100} />
                </div>
                <div className="relative z-10">
                   <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">🤖 Antigravity Live Estimate</p>
                   <div className="flex items-baseline gap-2 mb-2">
                      <span className="text-5xl font-black text-slate-900 tracking-tighter">Rs {price.toLocaleString()}</span>
                      {dynamicPrice === 500 ? (
                        <span className="text-[10px] font-black px-3 py-1.5 rounded-xl text-orange-600 bg-orange-50 border border-orange-100 animate-pulse">
                          INSPECTION ONLY
                        </span>
                      ) : dynamicReasoning?.value_score && (
                        <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl border ${
                          dynamicReasoning.value_score === 'excellent' ? 'text-green-600 bg-green-50 border-green-100' :
                          dynamicReasoning.value_score === 'good' ? 'text-blue-600 bg-blue-50 border-blue-100' :
                          'text-orange-600 bg-orange-50 border-orange-100'
                        }`}>
                          {dynamicReasoning.value_score?.toUpperCase()} VALUE
                        </span>
                      )}
                   </div>
                    {dynamicReasoning && (
                      <p className="text-[11px] text-gray-500 mb-3 leading-relaxed">
                        {language === 'en'
                          ? dynamicReasoning.summary_en
                          : dynamicReasoning.summary_ur}
                      </p>
                    )}
                    {dynamicReasoning?.min_estimate && (
                      <div className="flex items-center gap-2 text-[10px] text-gray-400 mb-3">
                        <span>Range: Rs {dynamicReasoning.min_estimate.toLocaleString()} – {dynamicReasoning.max_estimate.toLocaleString()}</span>
                      </div>
                    )}

                    {dynamicBreakdown && (
                      <div className="mt-4 pt-4 border-t border-dashed border-gray-100 space-y-2 mb-4">
                        <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-gray-400">
                          <span>Arrival Fee</span>
                          <span className="text-gray-900">Rs {dynamicBreakdown.arrival_fee}</span>
                        </div>
                        <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-gray-400">
                          <span>Urgency ({dynamicBreakdown.urgency_level || 'medium'})</span>
                          <span className="text-gray-900">Rs {dynamicBreakdown.urgency_fee}</span>
                        </div>
                        <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-gray-400">
                          <span>{dynamicPrice === 500 ? 'Inspection Fee' : 'Labour Fee'}</span>
                          <span className="text-gray-900">Rs {dynamicPrice === 500 ? dynamicBreakdown.inspection_fee : dynamicBreakdown.labour_fee}</span>
                        </div>
                      </div>
                    )}
                 </div>
              </div>

              <div className="space-y-3">
                 <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-gray-500">Progress</span>
                    <span className="font-black text-blue-600">Step {step}/5</span>
                 </div>
                 <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                     className="h-full bg-blue-600 transition-all duration-700 ease-out"
                     style={{ width: `${(step/5) * 100}%` }}
                    />
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                 <div className="flex items-center gap-2 text-[11px] font-bold text-gray-600">
                    <MapPin size={12} className="text-blue-500" />
                    {provider?.location || 'Islamabad'}
                 </div>
                 <div className="flex items-center gap-2 text-[11px] font-bold text-gray-600">
                    <Clock size={12} className="text-blue-500" /> ~90 min
                 </div>
              </div>

              {/* Cost saving tip */}
              {dynamicReasoning?.cost_saving_tip_en && (
                <div className="bg-green-50 border border-green-100 rounded-2xl p-4 my-4">
                  <p className="text-[10px] font-black text-green-700 uppercase mb-1">💡 Cost Saving Tip</p>
                  <p className="text-[11px] text-green-700">
                    {language === 'en'
                      ? dynamicReasoning.cost_saving_tip_en
                      : dynamicReasoning.cost_saving_tip_ur}
                  </p>
                </div>
              )}

              <button onClick={onClose} className="btn btn-ghost !text-gray-400 gap-2 mt-4">
                 <ChevronLeft size={18} /> {language === 'en' ? 'Go back' : 'Pichay chalein'}
              </button>
            </div>
         </div>

         {/* Right Side: Chat Interface */}
         <div className="flex-1 bg-white flex flex-col relative">
           <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-20">
              <div className="flex items-center gap-3">
                 <div className="avatar !bg-blue-50 !text-blue-600">
                    <Bot size={20} />
                 </div>
                 <div className="flex-1">
                    <h3 className="font-black text-gray-900 leading-tight">Khidmat Ai Chat Agent</h3>
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest flex items-center gap-1">
                       <Zap size={10} className="fill-blue-600 animate-pulse" /> Antigravity AI Active
                    </p>
                 </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                 <X size={24} />
              </button>
           </div>

           <div className="flex-1 overflow-y-auto p-12 space-y-8 custom-scrollbar">
              {messages.map(msg => (
                <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`chat-bubble ${msg.sender === 'ai' ? 'chat-bubble-ai' : 'chat-bubble-user'}`}>
                    {msg.sender === 'ai' && (
                      <button onClick={() => speak(msg.text)} className="absolute -right-10 top-2 text-gray-300 hover:text-blue-600 transition-colors">
                        <Volume2 size={16} />
                      </button>
                    )}
                    {msg.text}
                  </div>
                  {msg.options && (
                    <div className="flex gap-2 mt-4 flex-wrap">
                       {msg.options.map(opt => (
                         <button key={opt} onClick={() => handleSend(opt)} className="chip chip-category hover:bg-blue-50 hover:border-blue-200">
                           {opt}
                         </button>
                       ))}
                    </div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="flex flex-col items-start">
                   <div className="typing-dots">
                      <div className="typing-dot" />
                      <div className="typing-dot" />
                      <div className="typing-dot" />
                   </div>
                </div>
              )}
              <div ref={chatEndRef} />
           </div>

           {isComplete && (
             <div className="confetti-container">
                {[...Array(50)].map((_, i) => (
                  <div 
                    key={i} 
                    className="confetti" 
                    style={{ 
                      left: `${Math.random() * 100}%`, 
                      backgroundColor: ['#2563EB', '#059669', '#D97706', '#DC2626', '#7C3AED'][Math.floor(Math.random() * 5)],
                      animationDelay: `${Math.random() * 3}s`,
                      transform: `rotate(${Math.random() * 360}deg)`
                    }} 
                  />
                ))}
                <div className="absolute inset-0 bg-white/95 flex flex-center flex-col animate-fade-in p-20 text-center">
                   <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-8 animate-bounce">
                      <ShieldCheck size={48} />
                   </div>
                   <h2 className="text-4xl font-black text-gray-900 mb-4">{language === 'en' ? 'Booking Confirmed!' : 'Booking Confirmed!'}</h2>
                   <p className="text-xl text-gray-500 mb-12 max-w-md mx-auto">
                     {language === 'en' 
                        ? `Your appointment is confirmed. ${provider.name} will contact you shortly.`
                        : `Aap ka appointment confirm ho gaya hai. ${provider.name} jald hi aap se raabta karein ge.`}
                   </p>
                   <button onClick={onClose} className="btn btn-primary btn-lg !rounded-2xl px-12">
                     {language === 'en' ? 'Back to Dashboard' : 'Dashboard per wapis'}
                   </button>
                </div>
             </div>
           )}

           <div className="p-8 border-t border-gray-100 bg-white sticky bottom-0">
              <div className="relative flex items-center gap-4">
                 <div className="flex-1 relative">
                    <input 
                      type="text" 
                      placeholder={language === 'en' ? "Type your answer or use the mic..." : "Apna jawab likhein ya mic use karein..."}
                      className="input !py-4 !px-6 !pr-16 !rounded-2xl !text-base"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSend(inputText)}
                    />
                    <button className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors">
                       <Mic size={20} />
                    </button>
                  </div>
                  <button onClick={() => handleSend(inputText)} className="btn btn-primary !p-4 !rounded-2xl">
                     <Send size={24} />
                  </button>
              </div>
           </div>
         </div>

      </div>
    </div>
  );
}
