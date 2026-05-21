"use client";

import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Globe, MessageSquare, Check, CheckCheck } from 'lucide-react';

interface Message {
  message_id: string;
  sender_role: 'customer' | 'worker';
  sender_uid: string;
  content: string;
  translated_content?: string;
  timestamp: any;
  read: boolean;
}

const formatTimestamp = (ts: any) => {
  if (!ts) return '';
  const date = ts._seconds ? new Date(ts._seconds * 1000) : new Date(ts);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};


export default function ChatPanel({ isOpen, onClose, bookingId, onTraceUpdate }: { 
  isOpen: boolean, 
  onClose: () => void, 
  bookingId: string,
  onTraceUpdate?: (trace: any[]) => void 
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [showOriginal, setShowOriginal] = useState<Record<string, boolean>>({});
  const [isDisputeLoading, setIsDisputeLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !bookingId) return;

    const fetchMessages = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/chat/${bookingId}/messages`);
        const data = await res.json();
        setMessages(data.messages || []);
      } catch (e) {
        console.error("Chat fetch failed", e);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [isOpen, bookingId]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const toggleTranslation = (id: string) => {
    setShowOriginal(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;
    
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/chat/${bookingId}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: inputText })
      });
      setInputText('');
    } catch (e) {
      console.error("Send failed", e);
    }
  };

  const handleRaiseDispute = async (type: string) => {
    if (!confirm(`Are you sure you want to report a ${type.replace('_', ' ')}? Antigravity will investigate.`)) return;
    
    setIsDisputeLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/dispute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id: bookingId,
          dispute_type: type,
          details: "Reported via chat panel."
        })
      });
      const result = await res.json();
      if (result.trace && onTraceUpdate) {
        onTraceUpdate(result.trace);
        alert(`Dispute ${result.dispute_id} raised. Resolution: ${result.resolution}`);
      }
    } catch (e) {
      alert("Failed to raise dispute. Please try again.");
    } finally {
      setIsDisputeLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed top-0 right-0 h-screen w-96 bg-white shadow-2xl z-[100] flex flex-col transition-transform duration-300 transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex flex-col gap-4 bg-gray-50">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">MA</div>
            <div>
              <h3 className="font-black text-gray-900 leading-tight">Muhammad Ali</h3>
              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">● Online</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-xl transition-colors">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
           <button 
            disabled={isDisputeLoading}
            onClick={() => handleRaiseDispute('no_show')}
            className="flex-1 text-[9px] font-black uppercase tracking-widest py-2 rounded-lg bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 transition-colors"
           >
             No-Show
           </button>
           <button 
            disabled={isDisputeLoading}
            onClick={() => handleRaiseDispute('quality_complaint')}
            className="flex-1 text-[9px] font-black uppercase tracking-widest py-2 rounded-lg bg-orange-50 text-orange-600 border border-orange-100 hover:bg-orange-100 transition-colors"
           >
             Bad Quality
           </button>
           <button 
            disabled={isDisputeLoading}
            onClick={() => handleRaiseDispute('theft_damage')}
            className="flex-1 text-[9px] font-black uppercase tracking-widest py-2 rounded-lg bg-black text-white hover:bg-gray-800 transition-colors"
           >
             Critical
           </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
        {messages.map((msg) => (
          <div key={msg.message_id} className={`flex flex-col ${msg.sender_role === 'customer' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 relative group ${
              msg.sender_role === 'customer' ? 'bg-blue-600 text-white rounded-tr-none shadow-glow-blue' : 'bg-gray-100 text-gray-800 rounded-tl-none'
            }`}>
              <p className="text-sm font-medium leading-relaxed">
                {msg.translated_content && !showOriginal[msg.message_id] ? msg.translated_content : msg.content}
              </p>

              {msg.translated_content && (
                <button 
                  onClick={() => toggleTranslation(msg.message_id)}
                  className={`mt-2 flex items-center gap-1 text-[9px] font-black uppercase tracking-widest opacity-60 hover:opacity-100 transition-opacity ${
                    msg.sender_role === 'customer' ? 'text-blue-100' : 'text-blue-600'
                  }`}
                >
                  <Globe size={10} />
                  {showOriginal[msg.message_id] ? 'Show Translated' : 'Show Original'}
                </button>
              )}

              {msg.translated_content && !showOriginal[msg.message_id] && (
                <div className={`mt-2 p-2 rounded-lg text-[10px] italic font-medium ${
                  msg.sender_role === 'customer' ? 'bg-white/10 text-blue-100' : 'bg-white text-gray-400 border border-gray-100'
                }`}>
                  {msg.content}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 mt-1 px-1">
              <span className="text-[9px] font-black text-gray-300 uppercase">{formatTimestamp(msg.timestamp)}</span>
              {msg.sender_role === 'customer' && (
                msg.read ? <CheckCheck size={12} className="text-blue-500" /> : <Check size={12} className="text-gray-300" />
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 border-t border-gray-100 bg-gray-50">
        <div className="relative">
          <input 
            type="text" 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="w-full bg-white border border-gray-200 rounded-2xl py-4 pl-6 pr-14 text-sm font-medium outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm"
          />
          <button 
            onClick={handleSend}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
