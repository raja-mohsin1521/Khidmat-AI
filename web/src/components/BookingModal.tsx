'use client';

import React, { useState } from 'react';
import { X, Calendar, CheckCircle2, AlertCircle, Smartphone } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: any;
  pricing?: any;
  serviceType: string;
}

export default function BookingModal({ isOpen, onClose, provider, pricing, serviceType }: BookingModalProps) {
  const [selectedSlot, setSelectedSlot] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [useBudget, setUseBudget] = useState(false);

  const slots = ["10:00 AM", "01:00 PM", "04:00 PM"];

  const handleConfirm = async () => {
    if (!selectedSlot) return;
    setIsBooking(true);
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'}/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider_id: provider.uid || provider.id,
          provider_name: provider.name,
          user_id: 'user_123', // Demo user
          slot: selectedSlot,
          service_type: serviceType,
          quote: useBudget ? 1100 : 1273
        })
      });
      
      const result = await response.json();
      if (result.booking_id) {
        setBookingId(result.booking_id);
      }
    } catch (e) {
      console.error("Booking failed", e);
    } finally {
      setIsBooking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        {bookingId ? (
          <div className="modal-body text-center !p-12 animate-in zoom-in duration-500">
            <div className="avatar avatar-xl !w-24 !h-24 !bg-green-100 !text-green-600 !rounded-full mx-auto mb-8 shadow-glow-green">
              <CheckCircle2 size={56} />
            </div>
            <h2 className="text-4xl font-black text-gray-900 mb-3 tracking-tighter">Success!</h2>
            <p className="text-gray-500 font-medium text-lg mb-10 leading-tight">Your booking is confirmed. {provider.name} is on the way.</p>
            
            <div className="bg-gray-50 p-8 rounded-3xl mb-10 border border-gray-100 shadow-inner">
              <div className="flex justify-between text-sm mb-4">
                <span className="text-gray-400 font-black uppercase tracking-widest text-[11px]">Booking ID</span>
                <span className="text-gray-900 font-mono font-black">{bookingId}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400 font-black uppercase tracking-widest text-[11px]">Confirmed Slot</span>
                <span className="text-gray-900 font-black tracking-tight">{selectedSlot}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-center text-blue-600 bg-blue-50 py-4 px-6 rounded-2xl mb-10 border border-blue-100">
              <Smartphone size={20} className="animate-bounce" />
              <span className="text-xs font-black uppercase tracking-widest">Notification sent to provider</span>
            </div>

            <button 
              onClick={onClose}
              className="btn btn-primary btn-xl btn-full !rounded-3xl"
            >
              CLOSE PORTAL
            </button>
          </div>
        ) : (
          <>
            <div className="modal-header">
              <div>
                <h2 className="modal-title !text-3xl !font-black !tracking-tighter">Confirm Booking</h2>
                <p className="text-xs font-black text-blue-600 uppercase tracking-[0.2em]">{serviceType.replace('_', ' ')}</p>
              </div>
              <button onClick={onClose} className="btn btn-ghost !p-2 !rounded-xl">
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="mb-10">
                <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] mb-5 flex items-center gap-2">
                  <Calendar size={16} /> Select Preferred Slot
                </h3>
                <div className="flex gap-3">
                  {slots.map(slot => (
                    <button
                      key={slot}
                      onClick={() => setSelectedSlot(slot)}
                      className={`chip !h-auto !py-4 !flex-1 !rounded-2xl !text-xs !font-black transition-all !border-2 ${
                        selectedSlot === slot 
                        ? '!border-blue-600 !bg-blue-600 !text-white shadow-lg scale-105' 
                        : '!border-gray-100 !text-gray-400 hover:!border-blue-300'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-10">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em]">Price Breakdown</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Budget Alt</span>
                    <button 
                      onClick={() => setUseBudget(!useBudget)}
                      className={`w-12 h-6 rounded-full transition-all relative shadow-inner ${useBudget ? 'bg-green-500' : 'bg-gray-200'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${useBudget ? 'left-7' : 'left-1'}`} />
                    </button>
                  </div>
                </div>

                <div className="price-card !p-8 !rounded-[2.5rem]">
                  <div className="price-row">
                    <span className="price-row-label">Base Service Quote</span>
                    <span className="price-row-value">{pricing?.breakdown?.base_rate ?? 1200} PKR</span>
                  </div>
                  <div className="price-row">
                    <span className="price-row-label">Urgency Surcharge</span>
                    <span className="price-row-value">+{pricing?.breakdown?.urgency_surcharge ?? 0} PKR</span>
                  </div>
                  <div className="price-row">
                    <span className="price-row-label">Travel Distance</span>
                    <span className="price-row-value">+{pricing?.breakdown?.distance_cost ?? 150} PKR</span>
                  </div>
                  <div className="price-row !text-emerald-600 bg-emerald-50 -mx-4 px-4 py-2 rounded-xl mt-2">
                    <span className="price-row-label !text-emerald-600 flex items-center gap-2">
                      <span className="text-[10px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-md font-black">🥈 SILVER</span>
                      Loyalty Discount (5%)
                    </span>
                    <span className="price-row-value font-black">-77 PKR</span>
                  </div>
                  <div className="pt-6 mt-4 border-t border-dashed border-blue-200 flex justify-between items-center">
                    <span className="font-black text-gray-900 uppercase text-[11px] tracking-[0.1em]">Total Due</span>
                    <span className="price-total">
                      <span className="price-currency">PKR</span> {useBudget ? 1100 : 1273}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-amber-50 rounded-2xl mb-10 flex items-start gap-4 border border-amber-100 shadow-sm">
                <AlertCircle size={22} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-900 leading-relaxed font-medium">
                  <strong>Final verification</strong>: Our pricing agent determined this quote based on real-time factors. Actual cost may vary by ±5% upon inspection.
                </p>
              </div>

              <button 
                onClick={handleConfirm}
                disabled={!selectedSlot || isBooking}
                className="btn btn-primary btn-xl btn-full !py-6 !rounded-3xl shadow-glow-blue !text-sm"
              >
                {isBooking ? 'PROCESSING...' : 'CONFIRM & BOOK NOW'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
