"use client";

import React from 'react';
import Link from 'next/link';
import { Search, Bot, ShieldCheck } from "lucide-react";
import { usePathname } from 'next/navigation';

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bottom-nav">
      <Link href="/" className={`bottom-nav-item ${pathname === '/' ? 'active' : ''}`}>
        <Search />
        <span>Explore</span>
      </Link>
      <Link href="/bookings" className={`bottom-nav-item ${pathname === '/bookings' ? 'active' : ''}`}>
        <ShieldCheck />
        <span>Bookings</span>
      </Link>
      <Link href="/trace" className={`bottom-nav-item ${pathname === '/trace' ? 'active' : ''}`}>
        <Bot />
        <span>AI Trace</span>
      </Link>
    </nav>
  );
}
