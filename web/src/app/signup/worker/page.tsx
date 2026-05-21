'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

const CATEGORIES = [
  { id: 'ac', name: 'AC Technician', urdu: 'اے سی ٹیکنیشن', icon: '❄️', color: 'var(--cat-ac)', specs: ['split', 'window', 'chiller'] },
  { id: 'plumber', name: 'Plumber', urdu: 'پلمبر', icon: '🔧', color: 'var(--cat-plumber)', specs: ['leakage', 'geyser', 'motor'] },
  { id: 'electrician', name: 'Electrician', urdu: 'الیکٹریشن', icon: '⚡', color: 'var(--cat-electric)', specs: ['wiring', 'ups', 'lights'] },
  { id: 'mechanic', name: 'Mechanic', urdu: 'مکینک', icon: '🚗', color: 'var(--cat-mechanic)', specs: ['engine', 'suspension', 'tuning'] },
  { id: 'tutor', name: 'Tutor', urdu: 'ٹیوٹر', icon: '📚', color: 'var(--cat-tutor)', specs: ['math', 'science', 'urdu'] },
  { id: 'beautician', name: 'Beautician', urdu: 'بیوٹیشن', icon: '💄', color: 'var(--cat-beauty)', specs: ['makeup', 'hair', 'nails'] },
  { id: 'carpenter', name: 'Carpenter', urdu: 'بڑھئی', icon: '🪚', color: 'var(--cat-carpenter)', specs: ['furniture', 'door', 'kitchen'] },
  { id: 'painter', name: 'Painter', urdu: 'پینٹر', icon: '🖌️', color: 'var(--cat-painter)', specs: ['wall', 'ceiling', 'polish'] },
  { id: 'appliance', name: 'Appliance Repair', urdu: 'سامان کی مرمت', icon: '📺', color: 'var(--cat-appliance)', specs: ['fridge', 'oven', 'tv'] },
  { id: 'security', name: 'Security Guard', urdu: 'سیکیورٹی گارڈ', icon: '🛡️', color: 'var(--cat-security)', specs: ['armed', 'unarmed', 'event'] },
  { id: 'gardener', name: 'Gardener', urdu: 'مالی', icon: '🌿', color: 'var(--cat-gardener)', specs: ['lawn', 'plants', 'trimming'] },
  { id: 'driver', name: 'Driver', urdu: 'ڈرائیور', icon: '🚙', color: 'var(--cat-driver)', specs: ['automatic', 'manual', 'heavy'] },
  { id: 'nurse', name: 'Nurse/Caretaker', urdu: 'نرس/کیئر ٹیکر', icon: '🏥', color: 'var(--cat-nurse)', specs: ['elderly', 'child', 'post-op'] },
  { id: 'mason', name: 'Mason/Mistri', urdu: 'مستری', icon: '🧱', color: 'var(--cat-mason)', specs: ['tiles', 'bricks', 'cement'] },
  { id: 'cleaner', name: 'Cleaner', urdu: 'صفائی والا', icon: '🧹', color: 'var(--cat-cleaner)', specs: ['sofa', 'carpet', 'deep'] },
];

const SECTORS = ['G-13', 'F-7', 'I-8', 'G-11', 'E-7', 'F-10', 'H-13', 'Bani Gala', 'DHA Phase 2', 'Bahria Phase 7'];

export default function WorkerSignup() {
  const [step, setStep] = useState(1);
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [rate, setRate] = useState(1200);
  const [experience, setExperience] = useState(5);
  const router = useRouter();

  const currentCat = CATEGORIES.find(c => c.id === selectedCat);

  return (
    <div className="min-h-screen bg-gray-50/50 py-12 px-6 lg:px-20 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-50/20 -skew-x-12 transform origin-top-right"></div>
      
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="mb-16">
          <div className="grid grid-cols-4 gap-4 mb-6">
            {['Account', 'Category', 'Expertise', 'Verify'].map((label, i) => (
              <div key={label} className="flex flex-col gap-3">
                <div className={`h-1.5 rounded-full transition-all duration-1000 ${step > i ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${step > i ? 'text-blue-600' : 'text-gray-400'}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card rounded-[3rem] !shadow-2xl overflow-hidden !border-gray-100">
          <div className="p-10 lg:p-20">
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-bottom duration-700 max-w-md mx-auto text-center">
                <div className="avatar avatar-xl mx-auto mb-8 shadow-glow-blue !rounded-[2rem] !text-4xl">👷</div>
                <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Become a Partner</h1>
                <p className="text-gray-500 mb-12 text-lg font-medium leading-relaxed">Join Pakistan's elite network of service professionals.</p>
                
                <div className="space-y-6 text-left">
                  <div className="input-wrap">
                    <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest !mb-3">Mobile Number</label>
                    <div className="flex">
                      <span className="bg-gray-50 border-2 border-r-0 border-gray-100 rounded-l-2xl px-5 flex items-center font-bold text-gray-500">🇵🇰 +92</span>
                      <input type="tel" placeholder="300 1234567" className="input !rounded-l-none !rounded-r-2xl !py-5 !px-6 !text-xl !font-bold" />
                    </div>
                  </div>
                  <button onClick={() => setStep(2)} className="btn btn-primary btn-xl btn-full !rounded-2xl shadow-glow-blue">
                    Start Application →
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-in fade-in duration-1000">
                <div className="flex justify-between items-end mb-12">
                  <div>
                    <h1 className="text-4xl font-black text-gray-900 mb-3 tracking-tight">What is your trade?</h1>
                    <p className="text-gray-500 text-lg font-medium">Select your primary service category.</p>
                  </div>
                  <div className="badge badge-blue !py-3 !px-6 !rounded-2xl">
                    <span className="font-black text-sm uppercase tracking-widest">15 Categories Available</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-16 category-picker-grid">
                  {CATEGORIES.map(cat => (
                    <div 
                      key={cat.id}
                      onClick={() => setSelectedCat(cat.id)}
                      className={`
                        cursor-pointer p-8 rounded-[2rem] border-2 transition-all duration-500 relative group
                        ${selectedCat === cat.id ? 'border-blue-600 bg-blue-50/50 shadow-lg scale-105' : 'border-gray-50 hover:border-gray-200 hover:shadow-md'}
                      `}
                      style={{ '--service-color': cat.color } as any}
                    >
                      {selectedCat === cat.id && (
                        <div className="absolute -top-3 -right-3 bg-blue-600 text-white rounded-2xl w-10 h-10 flex items-center justify-center text-xl shadow-glow-blue animate-in zoom-in duration-300 font-bold">✓</div>
                      )}
                      <div className="avatar avatar-lg !rounded-2xl !text-4xl mb-6 group-hover:rotate-6 transition-transform" style={{ backgroundColor: `${cat.color}15` }}>
                        {cat.icon}
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{cat.name}</h3>
                      <p className="font-urdu text-[12px] text-gray-400 opacity-60 leading-none">{cat.urdu}</p>
                    </div>
                  ))}
                </div>

                {selectedCat && (
                  <div className="animate-in slide-in-from-top duration-700 p-12 bg-gray-50 rounded-[3rem] border border-gray-100 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-2 h-full" style={{ backgroundColor: currentCat?.color }}></div>
                    <div className="relative z-10">
                      <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-4">
                        <span className="avatar avatar-sm !rounded-xl" style={{ backgroundColor: `${currentCat?.color}20` }}>📍</span>
                        Select your sub-specializations
                      </h3>
                      <div className="flex flex-wrap gap-4">
                        {currentCat?.specs.map(s => (
                          <label key={s} className="chip !h-auto !py-4 !px-8 !rounded-2xl !border-2 has-[:checked]:!bg-blue-600 has-[:checked]:!text-white has-[:checked]:!border-blue-600 transition-all duration-300 shadow-sm">
                            <input type="checkbox" className="hidden" />
                            <span className="text-sm font-black uppercase tracking-widest">{s}</span>
                          </label>
                        ))}
                      </div>
                      <button onClick={() => setStep(3)} className="btn btn-primary btn-xl btn-full !mt-12 !py-6 !rounded-2xl shadow-glow-blue">
                        Next Step: Professional Info
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="animate-in slide-in-from-right duration-700 grid lg:grid-cols-2 gap-20">
                <div className="space-y-12">
                  <div>
                    <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Professional Profile</h1>
                    <p className="text-gray-500 text-lg font-medium leading-relaxed">Let customers know why you are the best choice.</p>
                  </div>
                  
                  <div className="bg-gray-50 p-10 rounded-[2.5rem] border border-gray-100">
                    <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest !mb-8">Tajurbah (Years of Experience)</label>
                    <div className="flex items-center justify-between">
                      <button onClick={() => setExperience(Math.max(1, experience - 1))} className="btn btn-secondary !w-16 !h-16 !rounded-2xl !text-3xl !font-black active:scale-90">-</button>
                      <div className="text-center">
                        <span className="text-6xl font-black text-blue-600 tracking-tighter">{experience}</span>
                        <span className="block text-sm font-bold text-gray-400 uppercase tracking-widest mt-2">Years</span>
                      </div>
                      <button onClick={() => setExperience(experience + 1)} className="btn btn-secondary !w-16 !h-16 !rounded-2xl !text-3xl !font-black active:scale-90">+</button>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-end mb-6">
                      <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest">Hourly Rate (PKR)</label>
                      <div className="text-right">
                        <span className="text-4xl font-black text-blue-600">Rs. {rate}</span>
                        <span className="block text-[10px] text-green-600 font-black uppercase tracking-widest mt-1">▲ Rs. 200 vs Average</span>
                      </div>
                    </div>
                    <div className="relative py-4">
                      <input type="range" min="300" max="5000" step="50" value={rate} onChange={(e) => setRate(parseInt(e.target.value))} className="w-full h-3 bg-gray-200 rounded-full appearance-none cursor-pointer accent-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div>
                    <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest !mb-6">Service Area (Islamabad)</label>
                    <div className="flex flex-wrap gap-2 p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
                      {SECTORS.map(s => (
                        <button key={s} className="chip !text-xs !font-bold hover:!border-blue-600">{s}</button>
                      ))}
                    </div>
                  </div>
                  <div className="input-wrap">
                    <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest !mb-3">Short Bio</label>
                    <textarea placeholder="Tell customers about your previous work and reliability..." className="input !h-48 !p-8 !rounded-[2rem] !text-lg !font-medium" maxLength={200}></textarea>
                  </div>
                  <button onClick={() => setStep(4)} className="btn btn-primary btn-xl btn-full !py-6 !rounded-2xl shadow-glow-blue">
                    Almost Done! →
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="animate-in fade-in slide-in-from-bottom duration-1000 text-center max-w-2xl mx-auto">
                <div className="avatar avatar-xl mx-auto mb-10 shadow-lg !bg-purple-100 !text-5xl !rounded-[2.5rem]">🛡️</div>
                <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Identity Verification</h1>
                <p className="text-gray-500 mb-12 text-lg font-medium leading-relaxed">Security is our top priority. Please provide minimal verification details.</p>
                
                <div className="space-y-8 text-left">
                  <div className="bg-gray-50 p-10 rounded-[2.5rem] border border-gray-100">
                    <label className="input-label !text-xs !font-black !text-gray-400 !uppercase !tracking-widest !mb-4">CNIC Last 4 Digits</label>
                    <input type="text" placeholder="1234" className="input !bg-white !p-6 !text-3xl !font-black !tracking-[0.5em] !text-center !rounded-2xl" maxLength={4} />
                    <p className="text-[10px] text-gray-400 mt-4 text-center italic font-bold">Privacy Note: We only store the last 4 digits for identity matching.</p>
                  </div>

                  <div className="group border-3 border-dashed border-gray-200 rounded-[2.5rem] p-16 text-center hover:border-blue-400 hover:bg-blue-50/20 transition-all cursor-pointer relative overflow-hidden">
                    <div className="relative z-10">
                      <div className="text-5xl mb-4 group-hover:scale-125 transition-transform duration-500">📸</div>
                      <p className="text-gray-900 font-black text-lg mb-2">Upload Profile Photo</p>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">JPG, PNG up to 10MB</p>
                    </div>
                  </div>

                  <label className="flex items-start gap-5 cursor-pointer bg-blue-50/30 p-6 rounded-2xl border border-blue-100 group">
                    <input type="checkbox" className="mt-1.5 w-6 h-6 rounded-lg text-blue-600 border-2 border-blue-200 transition-all group-hover:scale-110" />
                    <span className="text-sm text-gray-700 font-bold leading-relaxed">I certify that all information provided is accurate and I agree to Khidmat Ai's Professional Partner Terms and Conditions.</span>
                  </label>

                  <button 
                    onClick={() => setStep(5)}
                    className="btn btn-primary btn-xl btn-full !py-6 !rounded-2xl shadow-glow-blue !text-2xl"
                  >
                    Submit Application ✓
                  </button>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="animate-in zoom-in duration-700 flex flex-col items-center text-center">
                <div className="avatar avatar-xl mx-auto mb-10 shadow-glow-green !bg-green-100 !text-6xl !rounded-[3rem] animate-bounce">✨</div>
                <h1 className="text-5xl font-black text-gray-900 mb-4 tracking-tighter">Application Sent!</h1>
                <p className="text-xl text-gray-500 mb-16 font-medium">Muhammad Ali — <span className="badge badge-blue !ml-2 !py-2 !px-4 !rounded-xl !tracking-widest !uppercase !text-xs !font-black">{currentCat?.name}</span></p>
                
                <div className="card w-full max-w-lg !rounded-[3rem] p-12 !shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
                  
                  <div className="flex justify-between items-center mb-10 relative">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <React.Fragment key={i}>
                        <div className="flex flex-col items-center z-10">
                          <div className={`avatar avatar-sm !rounded-xl !font-black !text-sm transition-all duration-1000 ${i === 1 ? '!bg-blue-600 !text-white shadow-glow-blue' : '!bg-gray-100 !text-gray-400'}`}>
                            {i === 1 ? '✓' : i}
                          </div>
                        </div>
                        {i < 5 && <div className={`flex-1 h-1 mx-[-5px] mt-[-10px] rounded-full ${i === 1 ? 'bg-blue-100' : 'bg-gray-100'}`}></div>}
                      </React.Fragment>
                    ))}
                  </div>

                  <div className="space-y-4 mb-10">
                    <p className="text-sm font-black text-gray-400 uppercase tracking-[0.3em]">Status: Under Review</p>
                    <p className="text-xl text-gray-800 font-bold leading-relaxed">
                      Our verification team is checking your credentials. Expect a notification within <span className="text-blue-600">2-4 hours</span>.
                    </p>
                  </div>

                  <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-2xl text-yellow-700 text-xs font-bold uppercase tracking-widest">
                    ⚠️ Keep your phone nearby for a verification call.
                  </div>
                </div>

                <button onClick={() => router.push('/')} className="btn btn-ghost !mt-12 !text-gray-400 !font-black !uppercase !tracking-[0.2em] !text-xs">Back to Marketplace Home</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
