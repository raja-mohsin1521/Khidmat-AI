'use client';

import React from 'react';
import { MapPin, Star } from 'lucide-react';

const PROVIDERS = [
  {id:1, name:"Muhammad Ali", service:"AC Technician", sector:"G-13", top: '65%', left: '20%', rating:4.8, rate_pkr:1200, on_time_score:0.95, status:"available", color: "#8B5CF6"},
  {id:2, name:"Hassan Raza", service:"Plumber", sector:"F-7", top: '25%', left: '55%', rating:4.2, rate_pkr:800, on_time_score:0.78, status:"available", color: "#10B981"},
  {id:3, name:"Bilal Ahmed", service:"Electrician", sector:"I-8", top: '60%', left: '80%', rating:4.6, rate_pkr:1000, on_time_score:0.88, status:"busy", color: "#3B82F6"},
  {id:4, name:"Usman Khan", service:"AC Technician", sector:"G-9", top: '45%', left: '45%', rating:3.9, rate_pkr:900, on_time_score:0.71, status:"available", color: "#8B5CF6"},
  {id:5, name:"Tariq Mehmood", service:"Mechanic", sector:"E-11", top: '15%', left: '15%', rating:4.5, rate_pkr:1100, on_time_score:0.92, status:"available", color: "#F59E0B"}
];

export default function MockMap() {
  return (
    <div className="w-full h-full bg-gray-200 relative overflow-hidden flex items-center justify-center">
      {/* Abstract Map Background */}
      <div className="absolute inset-0 opacity-20 bg-[url('https://www.google.com/maps/vt/pb=!1m4!1m3!1i12!2i2445!3i1560!2m3!1e0!2sm!3i634125867!3m8!2sen!3spk!5e1105!12m4!1e68!2m2!1sset!2sRoadmap!4e0!5m1!1e0!23i4111425')] bg-cover" />
      
      {/* Sector Grids */}
      <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 pointer-events-none opacity-10">
        {[...Array(36)].map((_, i) => (
          <div key={i} className="border border-black flex items-center justify-center">
            <span className="text-[8px] text-black">SEC-{i+1}</span>
          </div>
        ))}
      </div>

      {PROVIDERS.map((p) => (
        <div 
          key={p.id} 
          className="absolute transform -translate-x-1/2 -translate-y-full cursor-pointer hover:z-20 group transition-all"
          style={{ top: p.top, left: p.left }}
        >
          {p.name === "Muhammad Ali" && (
            <div className="absolute -inset-4 border-2 border-purple-500 rounded-full animate-ping opacity-75" />
          )}
          <div className="relative">
            <MapPin size={32} fill={p.color} color="#000" strokeWidth={1} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-3/4 w-1.5 h-1.5 bg-white rounded-full shadow-inner" />
          </div>

          {/* Marker Label */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 bg-white px-2 py-1 rounded shadow-md border border-gray-100 whitespace-nowrap hidden group-hover:block animate-in fade-in zoom-in-95 duration-200">
            <p className="text-[10px] font-black text-gray-900">{p.name}</p>
            <p className="text-[8px] text-gray-400 font-bold uppercase">{p.service}</p>
          </div>

          {/* Info Card (Visible for Muhammad Ali by default for screenshot) */}
          {p.name === "Muhammad Ali" && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 bg-white p-3 rounded-xl shadow-2xl border border-gray-100 min-w-[180px] animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex flex-col gap-1">
                <h3 className="font-bold text-gray-900 leading-tight text-sm">{p.name}</h3>
                <p className="text-[10px] text-gray-500 flex items-center gap-1 uppercase tracking-tight font-bold">
                   {p.service} • {p.sector}
                </p>
              </div>
              
              <div className="flex items-center justify-between mt-2">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={10} fill={i < 4 ? "#F59E0B" : "none"} color="#F59E0B" />
                  ))}
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase bg-green-100 text-green-700">
                  95% On-Time
                </span>
              </div>

              <div className="flex items-center justify-between mt-2">
                <span className="text-xs font-black text-gray-800">PKR {p.rate_pkr}/hr</span>
                <span className="text-[10px] font-bold text-green-500 uppercase">● {p.status}</span>
              </div>

              <button className="w-full mt-2 bg-purple-600 text-white text-[10px] font-bold py-2 rounded-lg hover:bg-purple-700 transition-all">
                Select Provider
              </button>
              
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-white" />
            </div>
          )}
        </div>
      ))}

      {/* Floating Map Legend */}
      <div className="absolute bottom-6 left-6 bg-white/80 backdrop-blur-md p-3 rounded-xl border border-white shadow-lg flex flex-col gap-2">
        <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Islamabad Metro</h4>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-purple-500" />
            <span className="text-[9px] font-bold text-gray-600">AC</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-[9px] font-bold text-gray-600">PLUMBING</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-[9px] font-bold text-gray-600">ELECTRIC</span>
          </div>
        </div>
      </div>
    </div>
  );
}
