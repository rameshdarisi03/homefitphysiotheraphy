import React from "react";
import Link from "next/link";
import PageHeader from "@/components/public/PageHeader";
import { Award, ShieldCheck, HeartHandshake, CheckCircle2, Calendar, GraduationCap } from "lucide-react";
import { getClinicConfig, DEFAULT_TEAM_MEMBERS } from "@/lib/db";

export const revalidate = 60;

export default async function TeamPage() {
  const config = await getClinicConfig();
  const members = (config.teamMembers && config.teamMembers.length > 0
    ? config.teamMembers
    : DEFAULT_TEAM_MEMBERS)
    .filter((m) => m.isActive !== false)
    .sort((a, b) => (a.displayOrder || 1) - (b.displayOrder || 1));

  const enableBooking = config.enablePublicBooking !== false;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-['Inter',sans-serif]">
      <PageHeader
        title="About HomeFit & Our Specialists"
        subtitle="Meet Dr. Sourav (PT) and Dr. Anand (PT) — delivering personalized, evidence-based physiotherapy straight to your home."
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        {/* Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 reveal-stagger">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-green/10 text-brand-green dark:bg-slate-800 dark:text-homefit-green flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black text-brand-green dark:text-white">Certified Specialists</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Qualified physiotherapists trained in manual therapy, dry needling, cupping, and electrotherapy modalities.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-homefit-green/12 text-homefit-green flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black text-brand-green dark:text-white">Portable Clinical Care</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                We bring TENS, IFT, Ultrasound, and rehab tools directly to your home — no traffic or waiting rooms.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-green/10 text-brand-green dark:bg-slate-800 dark:text-homefit-green flex items-center justify-center shrink-0">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black text-brand-green dark:text-white">1-on-1 Dedicated Time</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Every home visit gives you uninterrupted hands-on treatment and guided recovery exercises.
              </p>
            </div>
          </div>
        </div>

        {/* Team Members List (Typographic Cards, No Photos) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch reveal-stagger">
          {members.map((member) => {
            const initials = member.name
              .replace(/^Dr\.?\s*/i, "")
              .replace(/\(PT\)/gi, "")
              .trim()
              .split(/\s+/)
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                id={member.id}
                key={member.id || member.name}
                className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs flex flex-col justify-between scroll-mt-28"
              >
                <div>
                  <div className="h-1.5 w-full bg-gradient-to-r from-brand-green to-homefit-green" />
                  <div className="p-6 sm:p-8 space-y-5">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-green text-white font-bold text-lg ring-2 ring-homefit-green/40">
                        {initials ? `D${initials[0]}` : "PT"}
                      </div>
                      <div>
                        <h2
                          style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                          className="text-xl sm:text-2xl font-bold text-brand-green dark:text-white"
                        >
                          {member.name}
                        </h2>
                        <p className="text-xs sm:text-sm font-bold text-homefit-green mt-0.5">
                          {member.role}
                        </p>
                        {member.qualifications && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5 mt-1">
                            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                            <span>{member.qualifications}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {member.bio && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {member.bio}
                      </p>
                    )}

                    {member.specialties && member.specialties.length > 0 && (
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                          Core Specializations
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {member.specialties.map((spec) => (
                            <div
                              key={spec}
                              className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-homefit-green shrink-0" />
                              <span>{spec}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {enableBooking && (
                  <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-2">
                    <Link
                      href={`/book?therapist=${encodeURIComponent(member.name)}`}
                      className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 bg-[#4f8a0f] hover:bg-[#3f710a] text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-xs transition-colors"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Book Home Visit with {member.name}</span>
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
