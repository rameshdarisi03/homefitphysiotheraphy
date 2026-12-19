import React from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  subtitle?: string;
}

export default function PageHeader({ title, description, subtitle }: PageHeaderProps) {
  const displayText = description || subtitle || "";

  return (
    <section
      className={`relative overflow-hidden bg-brand-sand dark:bg-slate-900/80 ${
        displayText ? "py-12 sm:py-14" : "py-9 sm:py-11"
      } text-center border-b border-slate-200/70 dark:border-slate-800 transition-colors`}
    >
      {/* Decorative blurred circles in HomeFit Royal Blue & Fit Green */}
      <div className="absolute -top-6 right-10 w-36 h-36 bg-homefit-green/12 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-8 left-10 w-44 h-44 bg-brand-green/8 rounded-full blur-3xl pointer-events-none" />
      
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 relative z-10 space-y-3 sm:space-y-4">
        <h1
          style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
          className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-brand-green dark:text-white"
        >
          {title}
        </h1>
        {displayText && (
          <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium leading-relaxed">
            {displayText}
          </p>
        )}
      </div>
    </section>
  );
}
