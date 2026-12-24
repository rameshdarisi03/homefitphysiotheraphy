import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book Home Visit",
  description:
    "Book the best home physiotherapy services in Bengaluru with HomeFit Physiotherapy — 1-on-1 doorstep care across Whitefield, Varthur, Hoodi, Panathur, Immadihalli & Balagere.",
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
