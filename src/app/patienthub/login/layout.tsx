import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Patient Hub Portal Login",
  description:
    "Sign in to HomeFit Physiotherapy Patient Hub to access your home exercises and treatment records.",
  manifest: "/manifest-patient.json",
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app/patienthub/login",
  },
  openGraph: {
    title: "Patient Hub | HomeFit Physiotherapy",
    description:
      "Access your prescribed home physiotherapy exercises, visit schedule, and treatment records.",
    url: "https://homefitphysiotheraphy.vercel.app/patienthub/login",
  },
};

export default function PatientLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
