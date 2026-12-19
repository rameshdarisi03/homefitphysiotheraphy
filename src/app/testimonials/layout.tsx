import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Patient Reviews | HomeFit Physiotherapy",
  description:
    "Read real patient reviews and recovery stories from individuals treated at home by HomeFit Physiotherapy across East Bengaluru.",
  alternates: {
    canonical: "https://homefitphysiotheraphy.vercel.app/testimonials",
  },
};

export default function TestimonialsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
