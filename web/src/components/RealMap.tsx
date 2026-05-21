"use client";

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Star, MapPin } from 'lucide-react';

// Dynamically import Leaflet components to avoid SSR errors
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });

const PROVIDERS = [
  { id: 1, name: "Muhammad Ali", service: "AC Technician", sector: "G-13", lat: 33.6687, lng: 72.9649, rating: 4.8, rate_pkr: 1200, status: "available", color: "#8B5CF6" },
  { id: 2, name: "Hassan Raza", service: "Plumber", sector: "F-7", lat: 33.7226, lng: 73.0592, rating: 4.2, rate_pkr: 800, status: "available", color: "#10B981" },
  { id: 3, name: "Bilal Ahmed", service: "Electrician", sector: "I-8", lat: 33.6685, lng: 73.0768, rating: 4.6, rate_pkr: 1000, status: "busy", color: "#3B82F6" },
  { id: 4, name: "Usman Khan", service: "AC Technician", sector: "G-9", lat: 33.6891, lng: 73.0361, rating: 3.9, rate_pkr: 900, status: "available", color: "#8B5CF6" },
  { id: 5, name: "Tariq Mehmood", service: "Mechanic", sector: "E-11", lat: 33.6961, lng: 72.9818, rating: 4.5, rate_pkr: 1100, status: "available", color: "#F59E0B" }
];

export default function RealMap() {
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    // Only run on client
    import('leaflet').then((leaflet) => {
      // Fix default marker icon issue in Leaflet + Webpack/Next.js
      delete (leaflet.Icon.Default.prototype as any)._getIconUrl;
      leaflet.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
      });
      setL(leaflet);
    });
  }, []);

  if (!L) return <div className="w-full h-full bg-gray-100 animate-pulse flex items-center justify-center">Loading Map...</div>;

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={[33.6844, 73.0479]} 
        zoom={13} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {PROVIDERS.map(p => (
          <Marker key={p.id} position={[p.lat, p.lng]}>
            <Popup className="premium-popup">
              <div className="p-1 min-w-[150px]">
                <h3 className="font-black text-gray-900 text-sm mb-0.5">{p.name}</h3>
                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-2">{p.service} • {p.sector}</p>
                
                <div className="flex items-center justify-between mb-3">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={10} fill={i < Math.floor(p.rating) ? "#F59E0B" : "none"} color="#F59E0B" />
                    ))}
                  </div>
                  <span className="text-[9px] font-black text-gray-900">₨{p.rate_pkr}/hr</span>
                </div>

                <button className="w-full bg-blue-600 text-white text-[10px] font-black py-2 rounded-lg shadow-glow-blue hover:bg-blue-700 transition-all">
                  Select Professional
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Floating Legend Overlay */}
      <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-white shadow-2xl z-[1000] flex flex-col gap-3">
        <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-[0.2em]">Metropolitan Hub</h4>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-glow-blue" />
            <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">Active</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
            <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">Offline</span>
          </div>
        </div>
      </div>
    </div>
  );
}
