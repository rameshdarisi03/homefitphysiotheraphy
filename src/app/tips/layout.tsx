import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Physiotherapy & Ergonomic Wellness Tips",
  description:
    "Expert physiotherapy advice on daily posture correction, desk ergonomics, joint pain relief, and stretching routines from HomeFit Physiotherapy specialists.",
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app/tips",
  },
};

export default function TipsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
