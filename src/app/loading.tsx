import React from "react";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white text-slate-800">
      <div className="text-center space-y-3 animate-fade-in flex flex-col items-center px-4">
        <img
          src="/images/homefit_logo.png"
          alt="HomeFit Physiotherapy"
          className="h-20 w-auto object-contain drop-shadow-sm animate-pulse"
        />
        <p
          style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
          className="text-base sm:text-lg font-bold tracking-tight flex items-center justify-center whitespace-nowrap"
        >
          <span className="text-brand-green">HOME</span>
          <span className="text-homefit-green">FIT</span>{" "}
          <span className="text-brand-green ml-1">PHYSIOTHERAPY</span>
        </p>
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium pt-1">
          <Loader2 className="h-4 w-4 animate-spin text-brand-green" />
          <span>Loading...</span>
        </div>
      </div>
    </div>
  );
}
