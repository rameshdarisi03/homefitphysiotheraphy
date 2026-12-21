"use client";

import { useEffect } from "react";
import { syncMetaThemeColor } from "@/lib/themeHelper";

export type ThemeKey = "royal";

export interface ThemeOption {
  id: ThemeKey;
  name: string;
  badge: string;
  primaryColor: string;
  accentColor: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "royal",
    name: "Kinetic Royal Blue",
    badge: "Brand",
    primaryColor: "#1a4b84",
    accentColor: "#61a615",
  },
];

export default function ThemeSwitcher() {
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("gpc_public_theme", "royal");
      document.documentElement.setAttribute("data-theme", "royal");
      syncMetaThemeColor("royal");
    }
  }, []);

  return null;
}
