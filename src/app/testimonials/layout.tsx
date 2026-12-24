import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Patient Reviews",
  description:
    "Read real 5-star patient reviews and recovery stories from individuals treated at home by HomeFit Physiotherapy across Bengaluru.",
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
