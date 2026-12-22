"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getClinicConfig } from "@/lib/db";
import { getCleanWhatsAppNumber } from "@/lib/phoneUtils";

const DEFAULT_WHATSAPP = "919187517977";

export default function FloatingWhatsAppButton() {
  const pathname = usePathname();
  const [waNumber, setWaNumber] = useState(DEFAULT_WHATSAPP);

  // Hide on internal staff portal, login, and patient hub routes
  const isInternalRoute =
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/patienthub");

  useEffect(() => {
    if (isInternalRoute) return;
    let active = true;
    getClinicConfig()
      .then((cfg) => {
        if (!active) return;
        const clean = getCleanWhatsAppNumber(cfg?.phone);
        if (clean) setWaNumber(clean);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isInternalRoute]);

  if (isInternalRoute) return null;

  const message = encodeURIComponent(
    "Hello HomeFit Physiotherapy, I would like to inquire about booking a home visit."
  );

  return (
    <a
      href={`https://wa.me/${waNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 group flex items-center justify-center"
    >
      {/* Subtle pulsing halo ring */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-[#25D366]/35 animate-ping pointer-events-none"
        style={{ animationDuration: "2.4s" }}
      />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-[0_6px_24px_rgba(37,211,102,0.45)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-7 w-7"
          aria-hidden="true"
        >
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.78 14.12c-.24.68-1.4 1.3-1.93 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.15-.2-1.18-1.57-1.18-2.99 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.19-.29.39-.24.66-.15.27.1 1.69.8 1.98.94.29.15.48.22.56.34.07.13.07.72-.17 1.4z" />
        </svg>
      </span>
    </a>
  );
}
