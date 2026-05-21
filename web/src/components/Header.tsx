"use client";

import React from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';

export default function Header() {
  const { user, loading } = useUser();
  
  return (
    <header className="app-header">
      <Link href="/" className="app-logo">
        <span className="app-logo-urdu">خدمت</span>
        <span className="app-logo-ai">AI</span>
      </Link>

      <div className="flex items-center gap-6">
        {!loading && user?.profile && (
          <div className="hidden md:flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100">
             <div className="text-right">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Loyalty Points</p>
                <p className="text-sm font-black text-gray-900">{user.profile.loyalty_points?.toLocaleString() || 0} pts</p>
             </div>
             <div className="h-8 w-px bg-gray-200"></div>
             <span className={`text-[10px] text-white px-2 py-1 rounded-md font-black uppercase ${
               user.profile.loyalty_tier === 'gold' ? 'bg-amber-500' : 
               user.profile.loyalty_tier === 'silver' ? 'bg-emerald-500' : 'bg-orange-600'
             }`}>
               {user.profile.loyalty_tier || 'BRONZE'}
             </span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold shadow-glow-blue">
            {loading ? '...' : (user?.profile?.name?.substring(0, 2).toUpperCase() || '??')}
          </div>
          <div className="hidden lg:block">
            <p className="text-xs font-black text-gray-900 leading-tight">{loading ? 'Loading...' : (user?.profile?.name || 'Guest User')}</p>
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
              {user?.role === 'worker' ? 'Verified Professional' : 'Premium Member'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
