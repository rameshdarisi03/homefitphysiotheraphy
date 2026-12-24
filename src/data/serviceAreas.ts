export interface AreaFAQ {
  q: string;
  a: string;
}

export interface ServiceArea {
  slug: string;
  name: string;
  pinCode: string;
  coverageSummary: string;
  landmarks: string;
  timing: string;
  headline: string;
  intro: string;
  whyHomeVisit: string[];
  faqs: AreaFAQ[];
  nearbySlugs: string[];
}

export const SERVICE_AREAS: ServiceArea[] = [
  {
    slug: "varthur",
    name: "Varthur",
    pinCode: "560087",
    coverageSummary: "Varthur Kodi, Varthur Main Road, Gunjur-Varthur stretch & gated residential communities",
    landmarks: "Varthur Kodi, Main Rd & surrounding residential layouts",
    timing: "Morning & Evening Home Visits (Mon–Sat 9:30 AM – 8:00 PM, Sun 9:00 AM – 5:00 PM)",
    headline: "Home Physiotherapy in Varthur, Bengaluru",
    intro:
      "Skip Varthur traffic and crowded waiting rooms. HomeFit Physiotherapy brings certified 1-on-1 home-visit physiotherapy directly to apartments, villas, and independent homes across Varthur — complete with portable TENS, IFT, therapeutic ultrasound, dry needling, cupping, and manual therapy.",
    whyHomeVisit: [
      "Zero travel stress along Varthur Main Road or Kodi junction",
      "Same-day or next-day morning & evening doorstep slots",
      "Dedicated 1-on-1 care by Dr. Sourav Roy (PT) & team",
      "Portable hospital-grade electrotherapy and rehab kit brought home",
    ],
    faqs: [
      {
        q: "Do you provide home-visit physiotherapy in Varthur?",
        a: "Yes. HomeFit Physiotherapy offers daily 1-on-1 home-visit physiotherapy across Varthur Kodi, Varthur Main Road, and nearby residential layouts and gated communities in Bengaluru.",
      },
      {
        q: "Which conditions do you treat at home in Varthur?",
        a: "We treat low back pain, neck pain, knee pain, frozen shoulder, shoulder pain, heel pain, ankle sprains, arthritis, radiating pain (sciatica), Bell's palsy, and post-surgical rehabilitation.",
      },
      {
        q: "Do you bring physiotherapy equipment to my home?",
        a: "Yes. Our physiotherapists carry portable clinical equipment including TENS, IFT, ultrasound, sterile dry needling kits, cupping sets, and guided rehab bands directly to your doorstep.",
      },
    ],
    nearbySlugs: ["balagere", "panathur", "whitefield", "immadihalli"],
  },
  {
    slug: "whitefield",
    name: "Whitefield",
    pinCode: "560066",
    coverageSummary: "ITPL, Hope Farm Circle, Whitefield Main Road, ECC Road, Brookefield & gated communities",
    landmarks: "ITPL, Hope Farm Circle, Main Rd & gated communities",
    timing: "Morning & Evening Home Visits (Mon–Sat 9:30 AM – 8:00 PM, Sun 9:00 AM – 5:00 PM)",
    headline: "Home Physiotherapy in Whitefield, Bengaluru",
    intro:
      "Get expert 1-on-1 physiotherapy without stepping out into Whitefield traffic. HomeFit Physiotherapy serves working professionals, seniors, and post-surgical patients across ITPL, Hope Farm Circle, ECC Road, and surrounding residential communities in Whitefield with flexible morning and evening home visits.",
    whyHomeVisit: [
      "Ideal for busy IT professionals with neck, shoulder & desk-related back pain",
      "Safe, comfortable home rehab for seniors and post-surgery patients",
      "No waiting rooms or rushed 10-minute clinic handoffs",
      "Digital Patient Hub with guided exercise routines & visit records",
    ],
    faqs: [
      {
        q: "How do I book a physiotherapist at home in Whitefield?",
        a: "You can book online at homefitphysiotheraphy.vercel.app/book or call/WhatsApp +91 91875 17977 to choose your preferred morning or evening slot in Whitefield.",
      },
      {
        q: "Do you offer dry needling and cupping at home in Whitefield?",
        a: "Yes. Our certified physiotherapists perform dry needling, myofascial cupping, manual therapy, myofascial release, TENS, IFT, and ultrasound safely in your home.",
      },
      {
        q: "Are weekend home visits available in Whitefield?",
        a: "Yes, we operate Monday to Saturday from 9:30 AM to 8:00 PM and Sundays from 9:00 AM to 5:00 PM.",
      },
    ],
    nearbySlugs: ["hoodi", "immadihalli", "varthur", "panathur"],
  },
  {
    slug: "hoodi",
    name: "Hoodi",
    pinCode: "560048",
    coverageSummary: "Hoodi Circle, ITPL Main Road, Graphite India stretch & nearby apartment complexes",
    landmarks: "Hoodi Circle, ITPL Main Rd & nearby apartments",
    timing: "Morning & Evening Home Visits (Mon–Sat 9:30 AM – 8:00 PM, Sun 9:00 AM – 5:00 PM)",
    headline: "Home Physiotherapy in Hoodi, Bengaluru",
    intro:
      "HomeFit Physiotherapy delivers personalized, evidence-based home-visit physiotherapy across Hoodi Circle, ITPL Main Road, and surrounding apartment communities in Bengaluru. Whether you're recovering from surgery, managing chronic knee or lower back pain, or need posture relief after long desk hours, we bring complete care to your living room.",
    whyHomeVisit: [
      "Skip congestion around Hoodi Circle and Graphite India junction",
      "Convenient doorstep rehab tailored to your home setup",
      "Portable TENS, IFT, ultrasound & hands-on manual therapy",
      "Clear recovery tracking with home exercise plans in the Patient Hub",
    ],
    faqs: [
      {
        q: "Is home physiotherapy available near Hoodi Circle?",
        a: "Yes. HomeFit Physiotherapy covers Hoodi Circle, ITPL Main Road, and surrounding residential apartments with flexible morning and evening appointments.",
      },
      {
        q: "Can seniors get arthritis and knee pain physiotherapy at home in Hoodi?",
        a: "Yes. Gentle, 1-on-1 geriatric mobility training, knee pain relief, arthritis care, and post-surgical rehab at home are among our most requested services in Hoodi.",
      },
      {
        q: "How long does each home physiotherapy session take?",
        a: "Sessions are tailored to your condition and typically last 40–60 minutes, combining hands-on assessment, targeted therapy, and guided exercises.",
      },
    ],
    nearbySlugs: ["whitefield", "panathur", "immadihalli", "varthur"],
  },
  {
    slug: "panathur",
    name: "Panathur",
    pinCode: "560103",
    coverageSummary: "Panathur Main Road, Balagere-Panathur corridor, ORR side & residential apartments",
    landmarks: "Panathur Main Rd, ORR side & residential complexes",
    timing: "Morning & Evening Home Visits (Mon–Sat 9:30 AM – 8:00 PM, Sun 9:00 AM – 5:00 PM)",
    headline: "Home Physiotherapy in Panathur, Bengaluru",
    intro:
      "Navigating Panathur Main Road and the ORR crossing while dealing with back pain, sciatica, or a sprained ankle is exhausting. HomeFit Physiotherapy brings certified 1-on-1 physiotherapy straight to your home in Panathur with complete portable electrotherapy, manual therapy, and guided exercise rehab.",
    whyHomeVisit: [
      "Zero commute across Panathur Main Road or railway crossing traffic",
      "Flexible slots for working couples, parents, and senior citizens",
      "Single-therapist continuity focused on root-cause pain relief",
      "Includes TENS, IFT & ultrasound, dry needling, cupping & stretching",
    ],
    faqs: [
      {
        q: "Do you visit apartments on Panathur Main Road?",
        a: "Yes. We provide regular doorstep home-visit physiotherapy across Panathur Main Road, the Panathur–Balagere corridor, and nearby gated communities.",
      },
      {
        q: "Can I book physiotherapy for radiating back pain (sciatica) in Panathur?",
        a: "Yes. We offer thorough assessment and targeted treatment for radiating pain and sciatica using gentle manual therapy, myofascial release, TENS/IFT, and nerve-friendly exercises.",
      },
      {
        q: "How do I reach HomeFit Physiotherapy for a quick consultation?",
        a: "Call or WhatsApp us directly on +91 91875 17977, or request a preferred slot online via our booking page.",
      },
    ],
    nearbySlugs: ["balagere", "varthur", "whitefield", "hoodi"],
  },
  {
    slug: "immadihalli",
    name: "Immadihalli",
    pinCode: "560066",
    coverageSummary: "Immadihalli Main Road, Nagondanahalli borders & surrounding residential streets and villas",
    landmarks: "Immadihalli Main Rd & surrounding residential streets",
    timing: "Morning & Evening Home Visits (Mon–Sat 9:30 AM – 8:00 PM, Sun 9:00 AM – 5:00 PM)",
    headline: "Home Physiotherapy in Immadihalli, Bengaluru",
    intro:
      "HomeFit Physiotherapy provides trusted, 1-on-1 doorstep physiotherapy throughout Immadihalli Main Road and nearby residential lanes in Bengaluru. From knee arthritis and frozen shoulder to post-operative rehabilitation and sports ankle sprains, recover comfortably at home with our certified physiotherapists.",
    whyHomeVisit: [
      "Doorstep visits tailored to apartments and independent houses in Immadihalli",
      "Ideal for post-surgical recovery when travel is painful or restricted",
      "Portable hospital-grade electrotherapy equipment brought every visit",
      "Personal follow-through with digital prescriptions and home workouts",
    ],
    faqs: [
      {
        q: "Do you provide post-surgical physiotherapy at home in Immadihalli?",
        a: "Yes. We support step-by-step home recovery after knee replacement, ligament surgery, fractures, and spine procedures right at your home in Immadihalli.",
      },
      {
        q: "What therapies are offered during home visits in Immadihalli?",
        a: "Depending on your assessment, sessions can include TENS, IFT & ultrasound, dry needling, cupping, manual therapy, myofascial release, and structured exercise plans.",
      },
      {
        q: "Are home visits available on Sundays in Immadihalli?",
        a: "Yes, Sunday home visits are available between 9:00 AM and 5:00 PM by appointment.",
      },
    ],
    nearbySlugs: ["whitefield", "varthur", "hoodi", "balagere"],
  },
  {
    slug: "balagere",
    name: "Balagere",
    pinCode: "560087",
    coverageSummary: "Balagere Main Road, Gunjur-Balagere stretch, Panathur link & nearby gated communities",
    landmarks: "Balagere Rd, Panathur-Balagere stretch & gated villas",
    timing: "Morning & Evening Home Visits (Mon–Sat 9:30 AM – 8:00 PM, Sun 9:00 AM – 5:00 PM)",
    headline: "Home Physiotherapy in Balagere, Bengaluru",
    intro:
      "Skip the commute from Balagere to crowded city clinics. HomeFit Physiotherapy brings experienced, 1-on-1 physiotherapy right to your doorstep along Balagere Road, the Panathur–Balagere stretch, and nearby gated communities — helping you relieve pain and restore movement in the comfort of home.",
    whyHomeVisit: [
      "Saves long round-trips from Balagere to distant clinics",
      "100% focused 1-on-1 session at your villa or apartment",
      "Certified in manual therapy, dry needling, cupping & electrotherapy",
      "Transparent digital invoices & exercise guidance in Patient Hub",
    ],
    faqs: [
      {
        q: "Does HomeFit Physiotherapy cover Balagere Road and nearby villas?",
        a: "Yes. We provide daily home-visit physiotherapy across Balagere Road, the Balagere–Panathur corridor, and nearby apartment and villa communities.",
      },
      {
        q: "Can I book a home visit for heel pain or ankle sprain in Balagere?",
        a: "Yes. We treat heel pain (plantar fasciitis) and ankle sprains with ultrasound/IFT, gentle manual therapy, soft-tissue release, and progressive stability exercises at home.",
      },
      {
        q: "How can I book my first assessment in Balagere?",
        a: "Book online anytime at homefitphysiotheraphy.vercel.app/book or call/WhatsApp +91 91875 17977 to confirm a slot.",
      },
    ],
    nearbySlugs: ["varthur", "panathur", "whitefield", "immadihalli"],
  },
];

export function getServiceAreaBySlug(slug: string): ServiceArea | undefined {
  return SERVICE_AREAS.find((a) => a.slug === slug);
}
