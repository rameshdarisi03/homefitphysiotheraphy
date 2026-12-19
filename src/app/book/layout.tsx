import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book Home Visit",
  description:
    "Schedule your 1-on-1 home-visit physiotherapy session with HomeFit Physiotherapy across Whitefield, Varthur, ITPL, and East Bengaluru.",
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app/book",
  },
};

export default function BookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
