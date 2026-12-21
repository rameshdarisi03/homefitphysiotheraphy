"use client";

import { useEffect, useState } from "react";
import {
  MessageSquare,
  RefreshCw,
  Send,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

interface UsageData {
  success: boolean;
  verifiedName: string;
  displayPhone: string;
  qualityRating: string;
  status: string;
  past14Days: {
    sent: number;
    delivered: number;
    estimatedCostINR: string;
  };
  past30Days: {
    sent: number;
    delivered: number;
    estimatedCostINR: string;
  };
  dailyBreakdown: Array<{
    date: string;
    timestamp: number;
    sent: number;
    delivered: number;
  }>;
  lastUpdated: string;
}

export default function WhatsAppUsageCard() {
  const [data, setData] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dispatching, setDispatching] = useState(false);
  const [dispatchSuccess, setDispatchSuccess] = useState<string | null>(null);

  const fetchUsage = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/whatsapp-usage");
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load usage.");
      }
      setData(json);
    } catch (err: any) {
      setError(err.message || "Unable to connect.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsage();
  }, []);

  const handleSendFortnightReport = async () => {
    setDispatching(true);
    setDispatchSuccess(null);
    try {
      const res = await fetch("/api/cron/fortnight-usage", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to send digest.");
      }
      setDispatchSuccess("Usage digest sent to Dr. Sourav Roy.");
      setTimeout(() => setDispatchSuccess(null), 5000);
    } catch (err: any) {
      alert(err.message || "Could not send digest.");
    } finally {
      setDispatching(false);
    }
  };

  const isNotConfigured = Boolean(error && /token|not configured/i.test(error));

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 rounded-3xl shadow-sm space-y-4">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <MessageSquare className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-brand-charcoal dark:text-white text-sm sm:text-base truncate">
              WhatsApp Cloud API
            </h3>
            <p className="text-[11px] text-slate-400 font-medium truncate">
              {data?.displayPhone || "+91 60029 17410"}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 border ${
            isNotConfigured
              ? "bg-slate-100 text-slate-500 border-slate-200"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isNotConfigured ? "bg-slate-400" : "bg-emerald-500 animate-pulse"
            }`}
          />
          {isNotConfigured ? "Setup Pending" : "Live"}
        </span>
      </div>

      {/* Action Row */}
      <div className="flex items-center gap-2">
        <button
          onClick={fetchUsage}
          disabled={loading}
          title="Refresh"
          type="button"
          className="h-9 w-9 inline-flex items-center justify-center border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 text-slate-500 transition-colors shrink-0 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-brand-green" : ""}`} />
        </button>

        <button
          onClick={handleSendFortnightReport}
          disabled={dispatching || loading || isNotConfigured}
          type="button"
          className="flex-1 sm:flex-none h-9 inline-flex items-center justify-center gap-2 px-4 bg-[#4f8a0f] hover:bg-[#42750c] text-white rounded-xl text-xs font-bold shadow-xs transition-all disabled:opacity-45 cursor-pointer whitespace-nowrap"
        >
          <Send className={`h-3.5 w-3.5 ${dispatching ? "animate-spin" : ""}`} />
          <span>Send Digest</span>
        </button>
      </div>

      {dispatchSuccess && (
        <div className="px-3 py-2 bg-[#f2f9e8] border border-[#cde4aa] rounded-xl text-[#365f0a] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4f8a0f]" />
          <span>{dispatchSuccess}</span>
        </div>
      )}

      {error && (
        <div
          className={`px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
            isNotConfigured
              ? "bg-slate-50 border-slate-200 text-slate-600"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          <AlertCircle
            className={`h-4 w-4 shrink-0 ${
              isNotConfigured ? "text-slate-400" : "text-rose-500"
            }`}
          />
          <span>
            {isNotConfigured
              ? "WhatsApp token not connected yet. Add it when ready to enable live sync."
              : error}
          </span>
        </div>
      )}

      {/* Clean 2x2 KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-200/70">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
            30D Spend
          </p>
          <p className="text-lg sm:text-xl font-black text-brand-green tabular-nums mt-0.5 whitespace-nowrap">
            ₹{data?.past30Days?.estimatedCostINR || "0.00"}
          </p>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">~₹0.115 / msg</p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-200/70">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
            Delivered
          </p>
          <p className="text-lg sm:text-xl font-black text-[#4f8a0f] tabular-nums mt-0.5">
            {data?.past30Days?.delivered ?? "—"}
          </p>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">
            {data?.past30Days?.sent ?? "—"} sent
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-200/70">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
            14D Usage
          </p>
          <p className="text-lg sm:text-xl font-black text-slate-800 tabular-nums mt-0.5">
            {data?.past14Days?.delivered ?? "—"}
          </p>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">
            ₹{data?.past14Days?.estimatedCostINR || "0.00"}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-200/70">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
            Health
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                isNotConfigured ? "bg-slate-400" : "bg-emerald-500"
              }`}
            />
            <span className="text-sm font-extrabold text-slate-800 truncate">
              {isNotConfigured
                ? "Paused"
                : data?.qualityRating === "GREEN"
                ? "Optimal"
                : data?.qualityRating || "Optimal"}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">Meta Cloud</p>
        </div>
      </div>

      {/* Compact Daily Breakdown */}
      {data?.dailyBreakdown && data.dailyBreakdown.length > 0 && (
        <div className="space-y-2 pt-1">
          <p className="text-[11px] font-bold text-slate-600">Recent Daily</p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {data.dailyBreakdown.slice(-6).map((day, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-center"
              >
                <div className="text-[10px] font-semibold text-slate-400">{day.date}</div>
                <div className="text-sm font-black text-slate-800 tabular-nums mt-0.5">
                  {day.delivered}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtle Footer Note */}
      <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-[#4f8a0f] shrink-0" />
        <span className="truncate">
          Digest scheduled 1st &amp; 15th to <strong className="text-slate-700">Dr. Sourav Roy</strong>
        </span>
      </div>
    </div>
  );
}
