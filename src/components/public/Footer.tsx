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
    <footer className="bg-[#1a4b84] text-white mt-auto border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="space-y-4 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 font-semibold group select-none min-w-0">
              <span className="h-10 w-10 rounded-full bg-white p-1 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform duration-300">
                <img
                  src="/images/homefit_logo.png"
                  alt="HomeFit Physiotherapy Logo"
                  className="h-full w-full object-contain"
                />
              </span>
              <span
                style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                className="text-sm sm:text-base font-bold tracking-tight leading-tight group-hover:opacity-90 transition-opacity"
              >
                <span className="text-white">HOME</span>
                <span className="text-[#8ad834]">FIT</span>{" "}
                <span className="text-white">PHYSIOTHERAPY</span>
              </span>
            </Link>
            <p className="text-sm text-white/80 leading-relaxed">
              Expert Physiotherapy. Comfort of Home. Personalized 1-on-1 home-visit physiotherapy and rehabilitation across East Bengaluru.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Explore
            </h3>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/80 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details (No physical clinic address) */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#8ad834] shrink-0" />
                <a
                  href={`tel:${getPrimaryDialNumber(displayPhone)}`}
                  className="hover:text-white transition-colors"
                >
                  {displayPhone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#8ad834] shrink-0" />
                <a
                  href={`mailto:${displayEmail}`}
                  className="hover:text-white transition-colors"
                >
                  {displayEmail}
                </a>
              </li>
            </ul>
          </div>

          {/* Visiting Hours (Synced from Settings) */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Visiting Hours
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              {hoursParts.map((part, idx) => {
                const colonIdx = part.indexOf(":");
                const label = colonIdx > 0 ? part.slice(0, colonIdx).trim() : null;
                const time = colonIdx > 0 ? part.slice(colonIdx + 1).trim() : part;
                return (
                  <li key={idx} className="flex gap-2">
                    <Clock className="h-4 w-4 text-[#8ad834] shrink-0 mt-0.5" />
                    <div>
                      {label && (
                        <p className="font-semibold text-white">
                          {label}
                        </p>
                      )}
                      <p className="text-xs text-white/75">{time}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 border-t border-white/15 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/70">
            &copy; {currentYear} HomeFit Physiotherapy. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs text-white/75">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
