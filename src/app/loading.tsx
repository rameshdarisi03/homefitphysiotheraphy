import React from "react";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white text-slate-800">
      <div className="text-center space-y-4 animate-fade-in flex flex-col items-center">
        <img
          src="/images/homefit_pwa_512.png"
          alt="HomeFit Physiotherapy"
          className="h-32 w-32 object-contain drop-shadow-sm animate-pulse"
        />
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium pt-2">
          <Loader2 className="h-4 w-4 animate-spin text-brand-green" />
          <span>Loading...</span>
        </div>
      </div>
    </div>
  );
}
