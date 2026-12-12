"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Moon, Sun, CalendarCheck } from "lucide-react";
import { FEATURES } from "@/lib/features";
import { syncMetaThemeColor } from "@/lib/themeHelper";

interface NavItem {
  name: string;
  href: string;
  sectionId?: string;
}

export function HomeFitLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" className="fill-brand-green" />
      <path
        d="M9 17.5L18 10L27 17.5V26.5C27 27.0523 26.5523 27.5 26 27.5H10C9.44772 27.5 9 27.0523 9 26.5V17.5Z"
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 21H15.2L16.8 17.5L19.2 23.5L20.8 21H23.5"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncState = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    syncState();

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem("theme")) {
        document.documentElement.classList.toggle("dark", e.matches);
        setIsDark(e.matches);
        syncMetaThemeColor(undefined, e.matches);
      }
    };

    mediaQuery.addEventListener("change", handleMediaChange);
    return () => mediaQuery.removeEventListener("change", handleMediaChange);
  }, []);

  const toggleDarkMode = () => {
    const root = document.documentElement;
    const nextDark = !isDark;
    root.classList.toggle("dark", nextDark);
    localStorage.setItem("theme", nextDark ? "dark" : "light");
    setIsDark(nextDark);
    syncMetaThemeColor(undefined, nextDark);
  };

  const navLinks: NavItem[] = [
    { name: "Conditions", href: "/#conditions", sectionId: "conditions" },
    { name: "Treatments", href: "/#treatments", sectionId: "treatments" },
    { name: "Service Areas", href: "/#areas", sectionId: "areas" },
    { name: "About Me", href: "/#about", sectionId: "about" },
    ...(FEATURES.enablePatientHub
      ? [{ name: "Patient Hub", href: "/patienthub/login" }]
      : []),
  ];

  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection("");
      return;
    }

    const sectionIds = ["conditions", "treatments", "areas", "about"];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current = "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && scrollPos >= el.offsetTop && scrollPos < el.offsetTop + el.offsetHeight) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const isPortalSubroute =
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/patienthub") ||
    pathname === "/login";
  if (isPortalSubroute) {
    return null;
  }

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, link: NavItem) => {
    if (pathname === "/" && link.sectionId) {
      e.preventDefault();
      const el = document.getElementById(link.sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.pushState(null, "", `#${link.sectionId}`);
        setActiveSection(link.sectionId);
      }
    }
    setIsOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 select-none">
          <HomeFitLogo className="h-8 w-8 shrink-0" />
          <div className="flex flex-col leading-none">
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              HomeFit Physiotherapy
            </span>
            <span className="text-[11px] font-medium text-brand-green dark:text-teal-400">
              Home-Visit Care · Whitefield
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active =
              (pathname === "/" && link.sectionId && activeSection === link.sectionId) ||
              (pathname === link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "text-brand-green bg-brand-green/10 dark:text-teal-400 dark:bg-brand-green/20"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Desktop & Mobile Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleDarkMode}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            aria-label="Toggle Dark Mode"
            title="Toggle Dark Mode"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/book"
            className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-brand-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-green-hover transition-colors"
          >
            <CalendarCheck className="h-4 w-4" />
            Book Home Visit
          </Link>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900 md:hidden cursor-pointer"
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={(e) => handleNavClick(e, link)}
              className="flex items-center min-h-[44px] rounded-lg px-3 py-2.5 text-base font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900 transition-colors"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 pb-1">
            <Link
              href="/book"
              onClick={() => setIsOpen(false)}
              className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-lg bg-brand-green px-4 py-3 text-base font-semibold text-white hover:bg-brand-green-hover transition-colors"
            >
              <CalendarCheck className="h-5 w-5" />
              Book Home Visit
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
