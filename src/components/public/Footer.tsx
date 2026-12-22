"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Mail, Clock } from "lucide-react";
import { getClinicConfig, ClinicConfig, DEFAULT_CLINIC_CONFIG } from "@/lib/db";
import { getPrimaryDialNumber } from "@/lib/phoneUtils";

export default function Footer() {
  const pathname = usePathname();
  const [clinicConfig, setClinicConfig] = useState<ClinicConfig>(DEFAULT_CLINIC_CONFIG);

  useEffect(() => {
    let mounted = true;
    getClinicConfig()
      .then((conf) => {
        if (mounted && conf) setClinicConfig(conf);
      })
      .catch((err) => console.error("Footer config load error:", err));
    return () => {
      mounted = false;
    };
  }, []);

  const isPortalSubroute =
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/patienthub") ||
    pathname === "/login";
  if (isPortalSubroute) {
    return null;
  }

  const currentYear = new Date().getFullYear();
  const displayPhone = clinicConfig.phone || "+91 91875 17977";
  const displayEmail = clinicConfig.email || "roysourav5654@gmail.com";
  const hoursParts = (clinicConfig.operationalHoursText || DEFAULT_CLINIC_CONFIG.operationalHoursText)
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

  const footerLinks = [
    { name: "Services Directory", href: "/#services" },
    { name: "Our Specialists", href: "/#team" },
    { name: "Serviceable Locations", href: "/#locations" },
  ];

  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="space-y-4 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 font-semibold group select-none min-w-0">
              <img
                src="/images/homefit_logo.png"
                alt="HomeFit Physiotherapy Logo"
                className="h-9 w-9 object-contain shrink-0 group-hover:scale-105 transition-transform duration-300 drop-shadow-2xs"
              />
              <span
                style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                className="text-sm sm:text-base font-bold tracking-tight leading-tight group-hover:opacity-90 transition-opacity"
              >
                <span className="text-brand-green dark:text-white">HOME</span>
                <span className="text-homefit-green">FIT</span>{" "}
                <span className="text-brand-green dark:text-white">PHYSIOTHERAPY</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Expert Physiotherapy. Comfort of Home. Personalized 1-on-1 home-visit physiotherapy and rehabilitation across East Bengaluru.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Explore
            </h3>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 hover:text-brand-green dark:text-slate-400 dark:hover:text-brand-green/80 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details (No physical clinic address) */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-green shrink-0" />
                <a
                  href={`tel:${getPrimaryDialNumber(displayPhone)}`}
                  className="hover:text-brand-green transition-colors"
                >
                  {displayPhone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-green shrink-0" />
                <a
                  href={`mailto:${displayEmail}`}
                  className="hover:text-brand-green transition-colors"
                >
                  {displayEmail}
                </a>
              </li>
            </ul>
          </div>

          {/* Visiting Hours (Synced from Settings) */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Visiting Hours
            </h3>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              {hoursParts.map((part, idx) => {
                const colonIdx = part.indexOf(":");
                const label = colonIdx > 0 ? part.slice(0, colonIdx).trim() : null;
                const time = colonIdx > 0 ? part.slice(colonIdx + 1).trim() : part;
                return (
                  <li key={idx} className="flex gap-2">
                    <Clock className="h-4 w-4 text-brand-green shrink-0 mt-0.5" />
                    <div>
                      {label && (
                        <p className="font-medium text-slate-800 dark:text-slate-300">
                          {label}
                        </p>
                      )}
                      <p className="text-xs">{time}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 border-t border-slate-200 dark:border-slate-850 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            &copy; {currentYear} HomeFit Physiotherapy. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs text-slate-500 dark:text-slate-400">
            <Link href="/privacy" className="hover:text-brand-green transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-brand-green transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
