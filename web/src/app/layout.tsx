import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../../styles/design-system.css";
import "../../styles/components.css";
import "../../styles/responsive.css";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { UserProvider } from "@/context/UserContext";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Khidmat Ai - Pakistan's #1 Service Marketplace",
  description: "AI-powered service booking and matching for Pakistan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="auto">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
        <UserProvider>
          <Header />
          {children}
          <BottomNav />
        </UserProvider>
      </body>
    </html>
  );
}
