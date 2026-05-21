'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CustomerSignup() {
  const [step, setStep] = useState(1);
  const [language, setLanguage] = useState('ur');
  const router = useRouter();

  const categories = [
    'AC', 'Plumber', 'Electrician', 'Mechanic', 'Tutor', 'Beautician', 
    'Carpenter', 'Painter', 'Appliances', 'Security', 'Gardener', 
    'Driver', 'Nurse', 'Mason', 'Cleaner'
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 lg:p-20 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-100 rounded-full blur-3xl opacity-50"></div>

      <div className="card w-full max-w-[540px] rounded-[2.5rem] !shadow-2xl overflow-hidden relative z-10 !border-gray-100">
        {/* Progress Header */}
        <div className="bg-gray-50/50 backdrop-blur-md px-10 py-8 border-b border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em]">Step {step} of 3</h2>
            <div className="flex gap-2">
              {[1, 2, 3].map((s) => (
                <div 
                  key={s} 
                  className={`h-1.5 rounded-full transition-all duration-700 ${step === s ? 'w-10 bg-blue-600' : 'w-4 bg-gray-200'}`}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="avatar avatar-lg !bg-blue-600 !text-white !rounded-2xl shadow-glow-blue !font-black !text-xl">
               {step}
             </div>
             <div>
               <h3 className="font-bold text-gray-900 text-lg">
                 {step === 1 && "Phone Verification"}
                 {step === 2 && "Personal Profile"}
                 {step === 3 && "Service Preferences"}
               </h3>
               <p className="text-xs text-gray-500 font-medium">Takes less than 2 minutes</p>
             </div>
          </div>
        </div>

        <div className="p-10 lg:p-14">
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom duration-700">
              <h1 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Khush Amdeed!</h1>
              <p className="text-gray-500 mb-10 text-lg leading-relaxed font-medium">Pehle apna phone number verify karein taake hum aapki booking confirm kar sakein.</p>
              
              <div className="space-y-6">
                <div className="input-wrap">
                  <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest !mb-2">Mobile Number</label>
                  <div className="flex gap-0 group">
                    <span className="bg-gray-50 border-2 border-r-0 border-gray-200 rounded-l-2xl px-5 flex items-center font-bold text-gray-600 transition-all group-focus-within:border-blue-600 group-focus-within:bg-blue-50/30">
                      🇵🇰 +92
                    </span>
                    <input 
                      type="tel" 
                      placeholder="300 1234567" 
                      className="input !rounded-l-none !rounded-r-2xl !py-5 !px-6 !text-xl !font-bold !border-gray-200 focus:!border-blue-600"
                    />
                  </div>
                </div>
                
                <button 
                  onClick={() => setStep(2)}
                  className="btn btn-primary btn-xl btn-full !rounded-2xl shadow-glow-blue"
                >
                  OTP Bhejein
                </button>

                <div className="relative my-10">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
                  <div className="relative flex justify-center text-xs"><span className="px-4 bg-white text-gray-400 font-bold uppercase tracking-[0.3em]">ya phir</span></div>
                </div>

                <button className="btn btn-secondary btn-full py-4 !rounded-2xl !gap-4">
                  <img src="https://www.google.com/favicon.ico" className="w-5 h-5" />
                  Google se join karein
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-bottom duration-700">
              <h1 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Apni Profile</h1>
              <p className="text-gray-500 mb-10 text-lg leading-relaxed font-medium">Hum aapka naam aur ilaqah janna chahte hain.</p>
              
              <div className="space-y-8">
                <div className="input-wrap">
                  <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest !mb-2">Pura Naam</label>
                  <input type="text" placeholder="Muhammad Ali" className="input !rounded-2xl !py-5 !px-6 !text-lg !font-bold" />
                </div>

                <div>
                  <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest !mb-3">Zaban (Language)</label>
                  <div className="flex bg-gray-50 p-1.5 rounded-[1.25rem] border border-gray-100">
                    <button 
                      onClick={() => setLanguage('ur')}
                      className={`flex-1 py-3 rounded-xl font-bold transition-all duration-300 ${language === 'ur' ? 'bg-white shadow-md text-blue-600' : 'text-gray-400'}`}
                    >
                      اردو
                    </button>
                    <button 
                      onClick={() => setLanguage('en')}
                      className={`flex-1 py-3 rounded-xl font-bold transition-all duration-300 ${language === 'en' ? 'bg-white shadow-md text-blue-600' : 'text-gray-400'}`}
                    >
                      English
                    </button>
                  </div>
                </div>

                <div className="input-wrap">
                  <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest !mb-2">Ilaqah (City/Sector)</label>
                  <div className="relative">
                    <select className="input !rounded-2xl !py-5 !px-6 !text-lg !font-bold cursor-pointer">
                      <option>Islamabad - G-13</option>
                      <option>Islamabad - F-7</option>
                      <option>Islamabad - I-8</option>
                      <option>Rawalpindi - Saddar</option>
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 font-bold">↓</div>
                  </div>
                </div>

                <button 
                  onClick={() => setStep(3)}
                  className="btn btn-primary btn-xl btn-full !rounded-2xl shadow-glow-blue"
                >
                  Aage Barho
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-bottom duration-700">
              <h1 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Makhsoos Pasand</h1>
              <p className="text-gray-500 mb-10 text-lg leading-relaxed font-medium">Aap kin services mein zyada dilchaspi rakhte hain?</p>
              
              <div className="flex flex-wrap gap-3 mb-10">
                {categories.map(c => (
                  <button key={c} className="chip !px-5 !py-2.5 !rounded-2xl !text-sm !font-bold !border-2">
                    {c}
                  </button>
                ))}
              </div>

              <div className="space-y-6 mb-12">
                <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest">Notification Channels</label>
                <div className="grid grid-cols-3 gap-4">
                  {['SMS', 'WhatsApp', 'App'].map(m => (
                    <label key={m} className="chip !h-auto !py-4 !rounded-2xl !border-2 !flex-center has-[:checked]:!bg-blue-600 has-[:checked]:!text-white has-[:checked]:!border-blue-600">
                      <input type="checkbox" className="hidden" />
                      <span className="text-sm font-black uppercase tracking-widest">{m}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => router.push('/')}
                className="btn btn-success btn-xl btn-full !rounded-2xl shadow-glow-green"
              >
                Profile tayar hai <span className="text-2xl ml-2">✓</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
