"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Clock } from "lucide-react";
import { HomeFitLogo } from "./Navbar";

const SERVICE_AREAS = [
  "Whitefield",
  "Channasandra",
  "Hope Farm Circle",
  "ITPL",
  "Nagondanahalli",
  "Varthur",
];

export default function Footer() {
  const pathname = usePathname();

  const isPortalSubroute =
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/patienthub") ||
    pathname === "/login";
  if (isPortalSubroute) {
    return null;
  }

  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 mt-auto pb-20 sm:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 select-none">
              <HomeFitLogo className="h-8 w-8 shrink-0" />
              <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                HomeFit Physiotherapy
              </span>
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              Doorstep physiotherapy and rehabilitation by Dr. Sourav (PT). Clinical pain relief, manual therapy, and guided recovery in the comfort of your home.
            </p>
          </div>

          {/* Service Areas */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Home-Visit Areas (Bengaluru)
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-600 dark:text-slate-400">
              {SERVICE_AREAS.map((area) => (
                <li key={area} className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-brand-green shrink-0" />
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Appointments & Support
            </h3>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-brand-green shrink-0" />
              <a
                href="mailto:souravroyphysio@gmail.com"
                className="hover:text-brand-green transition-colors"
              >
                souravroyphysio@gmail.com
              </a>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-brand-green mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-slate-800 dark:text-slate-200">
                  Home Visits Available Daily
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Flexible morning & evening doorstep slots
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            &copy; {currentYear} HomeFit Physiotherapy. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <Link href="/privacy" className="hover:text-brand-green transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-brand-green transition-colors">
              Terms & Conditions
            </Link>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <Link
              href="/login"
              className="font-medium text-slate-700 hover:text-brand-green dark:text-slate-300 dark:hover:text-teal-400 transition-colors"
            >
              Therapist Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
