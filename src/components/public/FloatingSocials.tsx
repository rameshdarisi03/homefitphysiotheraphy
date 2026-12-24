"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun, ChevronRight, ChevronLeft } from "lucide-react";

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
  </svg>
);

export default function FloatingSocials() {
  const pathname = usePathname();
  const [isDark, setIsDark] = useState(false);
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    // Check initial dark mode state
    if (typeof window !== "undefined") {
      setIsDark(document.documentElement.classList.contains("dark") || localStorage.getItem("theme") === "dark");
      
      // Collapse by default on mobile/tablet (less than lg breakpoint / 1024px)
      const isMobileOrTablet = window.innerWidth < 1024;
      setIsOpen(!isMobileOrTablet);
    }
  }, []);

  const toggleDarkMode = () => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setIsDark(false);
    } else {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setIsDark(true);
    }
  };

  // Hide on portal and dashboard pages
  const isPortalSubroute = pathname?.startsWith("/dashboard") || pathname?.startsWith("/patienthub") || pathname === "/login";
  if (isPortalSubroute) return null;

  return (
    <div
      className={`fixed top-1/2 left-0 -translate-y-1/2 z-50 flex items-center transition-transform duration-300 ease-in-out ${
        isOpen ? "translate-x-0" : "-translate-x-[48px]"
      }`}
    >
      {/* Socials bar content */}
      <div className="flex flex-col gap-4 bg-brand-green/95 backdrop-blur-md px-3 py-5 rounded-r-2xl border border-l-0 border-white/20 shadow-[4px_0_24px_rgba(93,122,109,0.3)]">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleDarkMode}
          className="text-white hover:text-brand-sand hover:scale-110 transition-transform p-1 mb-2 border-b border-white/20 pb-4"
          aria-label="Toggle Dark Mode"
          title="Toggle Dark Mode"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <Link
          href="https://www.facebook.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white hover:text-brand-sand hover:scale-110 transition-transform p-1"
          aria-label="Facebook"
        >
          <FacebookIcon className="w-5 h-5" />
        </Link>
        <Link
          href="https://www.linkedin.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white hover:text-brand-sand hover:scale-110 transition-transform p-1"
          aria-label="LinkedIn"
        >
          <LinkedinIcon className="w-5 h-5" />
        </Link>
      </div>

      {/* Toggle Tab Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-12 w-5 bg-brand-green/95 hover:bg-brand-green text-white border border-l-0 border-white/20 rounded-r-xl flex items-center justify-center cursor-pointer shadow-[2px_0_10px_rgba(93,122,109,0.2)] focus:outline-none transition-colors"
        aria-label={isOpen ? "Collapse Widget" : "Expand Widget"}
        title={isOpen ? "Collapse Social Links" : "Expand Social Links"}
      >
        {isOpen ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
