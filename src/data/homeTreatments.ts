export interface ConditionCard {
  name: string;
  image: string;
  alt: string;
  tagline: string;
}

export interface TreatmentDetail {
  slug: string;
  name: string;
  shortDesc: string;
  heroSummary: string;
  image: string;
  alt: string;
  duration: string;
  setting: string;
  typeLabel: string;
  howItWorks: { title: string; detail: string }[];
  idealFor: string[];
  benefits: string[];
  whatToExpect: string;
  safetyNote: string;
}

export const CONDITIONS_CARDS: ConditionCard[] = [
  {
    name: "Low back pain",
    image: "/images/conditions/cond_low_back.webp",
    alt: "North Indian man experiencing lower back discomfort at home",
    tagline: "Lumbar strain & stiffness",
  },
  {
    name: "Neck pain",
    image: "/images/conditions/cond_neck_pain.webp",
    alt: "North Indian woman holding the side of her stiff neck at home",
    tagline: "Cervical tension & posture",
  },
  {
    name: "Knee pain",
    image: "/images/conditions/cond_knee_pain.webp",
    alt: "North Indian senior woman gently supporting her knee on a sofa",
    tagline: "Joint ache & mobility care",
  },
  {
    name: "Shoulder pain",
    image: "/images/conditions/cond_shoulder_pain.webp",
    alt: "North Indian man cupping his sore right shoulder at home",
    tagline: "Rotator cuff & strain relief",
  },
  {
    name: "Heel pain",
    image: "/images/conditions/cond_heel_pain.webp",
    alt: "North Indian woman massaging her sore heel at home",
    tagline: "Plantar fasciitis care",
  },
  {
    name: "Ankle Sprain",
    image: "/images/conditions/cond_ankle_sprain.webp",
    alt: "North Indian man checking his strained ankle on a cushion at home",
    tagline: "Swelling & stability rehab",
  },
  {
    name: "Frozen shoulder",
    image: "/images/conditions/cond_frozen_shoulder.webp",
    alt: "North Indian woman lifting a stiff shoulder gently at home",
    tagline: "Guided range restoration",
  },
  {
    name: "Arthritis",
    image: "/images/conditions/cond_arthritis.webp",
    alt: "Senior North Indian woman rubbing stiff finger joints at home",
    tagline: "Gentle joint comfort care",
  },
  {
    name: "Post Surgical Rehab",
    image: "/images/conditions/cond_post_surgical.webp",
    alt: "Senior North Indian man performing guided recovery exercises at home",
    tagline: "Safe step-by-step recovery",
  },
  {
    name: "Radiating Pain",
    image: "/images/conditions/cond_radiating_pain.webp",
    alt: "North Indian man pressing his lower back and thigh for radiating pain",
    tagline: "Sciatica & nerve relief",
  },
  {
    name: "Bell's palsy / Facial palsy",
    image: "/images/conditions/cond_bells_palsy.webp",
    alt: "North Indian man receiving gentle facial muscle rehabilitation at home",
    tagline: "Facial muscle retraining",
  },
];

export const HOME_TREATMENTS: TreatmentDetail[] = [
  {
    slug: "tens",
    name: "TENS",
    shortDesc: "Drug-free nerve stimulation for fast pain relief",
    heroSummary:
      "Transcutaneous Electrical Nerve Stimulation uses gentle, calibrated electrical pulses through soft skin pads to calm pain signals and ease muscle guarding — delivered comfortably at your home using compact hospital-grade portable units.",
    image: "/images/treatments/treat_tens.webp",
    alt: "Portable TENS electrotherapy unit placed carefully on a patient's back at home",
    duration: "15–20 mins",
    setting: "At Your Home",
    typeLabel: "Portable Electrotherapy",
    howItWorks: [
      {
        title: "Comfort Assessment",
        detail:
          "Your physiotherapist checks the exact pain zone, skin sensitivity, and movement triggers before setting up the pads.",
      },
      {
        title: "Calibrated Gentle Pulses",
        detail:
          "Adhesive electrodes deliver mild tingling pulses that interrupt pain pathways and encourage natural endorphin release.",
      },
      {
        title: "Active Recovery Pairing",
        detail:
          "Pain reduction opens a comfortable window to follow up with light stretching or targeted strengthening exercises.",
      },
    ],
    idealFor: [
      "Low back pain",
      "Neck pain",
      "Knee pain",
      "Shoulder pain",
      "Arthritis",
      "Radiating Pain",
    ],
    benefits: [
      "Drug-free, non-invasive relief without drowsiness or stomach side effects",
      "Intensity is fine-tuned in real time to stay soothing and comfortable",
      "Pairs smoothly with manual therapy and guided home exercises",
      "Zero travel required — portable unit brought straight to your doorstep",
    ],
    whatToExpect:
      "You will feel a gentle, rhythmic buzzing sensation under the pads — never sharp pain. Most patients feel looser and noticeably more comfortable within a single 15–20 minute session.",
    safetyNote:
      "Please inform your physiotherapist beforehand if you have a cardiac pacemaker, implanted electrical device, active skin infection, or are pregnant.",
  },
  {
    slug: "ift-ultrasound",
    name: "IFT & Ultrasound",
    shortDesc: "Deep tissue electrotherapy to calm inflammation",
    heroSummary:
      "Interferential Therapy (IFT) and therapeutic ultrasound work deeper than surface heat packs — helping settle stubborn inflammation, reduce joint swelling, and speed up soft-tissue healing in the comfort of your living room.",
    image: "/images/treatments/treat_ift_ultrasound.webp",
    alt: "Physiotherapist performing portable therapeutic ultrasound on a patient's knee at home",
    duration: "20–30 mins",
    setting: "At Your Home",
    typeLabel: "Deep Electrotherapy",
    howItWorks: [
      {
        title: "Targeted Localization",
        detail:
          "We identify deep joint capsules, tendons, or swollen muscle layers that respond best to acoustic or medium-frequency waves.",
      },
      {
        title: "IFT & Ultrasound Application",
        detail:
          "IFT penetrates deeply with smooth cross-currents to reduce spasm and swelling, while ultrasound delivers gentle micro-massage to injured tissue.",
      },
      {
        title: "Mobility Re-check",
        detail:
          "Immediately after treatment, we test joint ease and guide gentle motion to lock in improved comfort.",
      },
    ],
    idealFor: [
      "Heel pain",
      "Ankle Sprain",
      "Knee pain",
      "Frozen shoulder",
      "Low back pain",
      "Post Surgical Rehab",
    ],
    benefits: [
      "Reaches deeper tissues and stubborn tendon inflammation comfortably",
      "Helps lower localized swelling and muscle guarding around sore joints",
      "Supports collagen organization and smoother recovery after sprains",
      "Delivered with sanitized portable medical equipment at home",
    ],
    whatToExpect:
      "Ultrasound feels like a gentle, gliding warmth using clear conductive gel over the sore area. IFT produces a soft deep tingling wave. Neither causes downtime after your session.",
    safetyNote:
      "Your physiotherapist screens for metal implants, open wounds, acute blood clots, or pregnancy before recommending electrotherapy settings.",
  },
  {
    slug: "dry-needling",
    name: "Dry Needling",
    shortDesc: "Precision trigger-point release for tight muscle knots",
    heroSummary:
      "Dry needling uses ultra-fine, sterile single-use monofilament needles to release tight, irritable myofascial trigger points (muscle knots) that cause deep aching, stiffness, or referred pain.",
    image: "/images/treatments/treat_dry_needling.webp",
    alt: "Physiotherapist in royal-blue top performing gentle dry needling on a patient's upper shoulder at home",
    duration: "15–25 mins",
    setting: "At Your Home",
    typeLabel: "Trigger-Point Release",
    howItWorks: [
      {
        title: "Palpation & Mapping",
        detail:
          "Your therapist carefully feels along tight muscle bands to pinpoint the exact trigger point driving your ache or restricted motion.",
      },
      {
        title: "Sterile Single-Use Release",
        detail:
          "A hair-thin sterile needle briefly resets the tight fiber, improving local blood flow and easing neuromuscular tension.",
      },
      {
        title: "Post-Release Stretch",
        detail:
          "We follow up with gentle lengthening and hydration advice so the muscle stays relaxed and mobile.",
      },
    ],
    idealFor: [
      "Neck pain",
      "Shoulder pain",
      "Low back pain",
      "Radiating Pain",
      "Heel pain",
      "Frozen shoulder",
    ],
    benefits: [
      "Targets deep muscle knots that surface massage often cannot reach",
      "Uses 100% sterile, single-use, disposable needles with clean technique",
      "Quickly restores muscle length and eases referred tightness",
      "Always optional — performed only with your comfort and consent",
    ],
    whatToExpect:
      "The needle is much thinner than a vaccination needle, so insertion is usually barely felt. A brief muscle twitch or dull ache may occur as the knot lets go, followed by noticeable lightness. Mild soreness for 24 hours can be normal.",
    safetyNote:
      "Always let your physiotherapist know if you take blood thinners, have a needle sensitivity, bleeding disorder, or skin infection.",
  },
  {
    slug: "cupping",
    name: "Cupping",
    shortDesc: "Myofascial decompression to boost local circulation",
    heroSummary:
      "Clinical dry cupping applies gentle negative pressure to lift tight skin and fascia away from underlying muscle — improving local blood flow, easing stiffness, and accelerating recovery after strain or long desk hours.",
    image: "/images/treatments/treat_cupping.webp",
    alt: "Clean transparent myofascial decompression cups on a patient's upper back at home",
    duration: "15–20 mins",
    setting: "At Your Home",
    typeLabel: "Myofascial Decompression",
    howItWorks: [
      {
        title: "Tissue Preparation",
        detail:
          "The area is cleaned and warmed lightly so fascia glides smoothly under gentle suction.",
      },
      {
        title: "Controlled Decompression",
        detail:
          "Sanitized transparent suction cups are placed (stationary or gently gliding) to decompress tight layers and draw fresh circulation.",
      },
      {
        title: "Integration & Movement",
        detail:
          "Once removed, light active movements help your joints enjoy their newly unlocked space and ease.",
      },
    ],
    idealFor: [
      "Low back pain",
      "Neck pain",
      "Shoulder pain",
      "Radiating Pain",
      "Knee pain",
    ],
    benefits: [
      "Lifts tight fascia instead of only compressing sore tissues",
      "Encourages circulation and reduces stubborn post-workout stiffness",
      "Especially helpful for desk-related upper back and neck tightness",
      "Performed with sanitized cups in a calm home setting",
    ],
    whatToExpect:
      "You will feel a firm, soothing pulling sensation — never sharp pain. Temporary light circular marks may appear where circulation increased and naturally fade over a few days.",
    safetyNote:
      "Cupping is skipped over broken skin, acute sunburn, severe varicose veins, or active swelling unless cleared by your physiotherapist.",
  },
  {
    slug: "manual-therapy",
    name: "Manual Therapy",
    shortDesc: "Hands-on joint mobilization & guided stretching",
    heroSummary:
      "Skilled, 1-on-1 hands-on physiotherapy combines gentle joint mobilization, passive stretching, and neuromuscular retraining to restore natural joint glide, calm stiffness, and help you move with confidence again.",
    image: "/images/treatments/treat_manual_therapy.webp",
    alt: "Physiotherapist performing gentle hands-on shoulder mobilization at home",
    duration: "30–45 mins",
    setting: "At Your Home",
    typeLabel: "Hands-On Physiotherapy",
    howItWorks: [
      {
        title: "Movement Screen",
        detail:
          "Your physiotherapist evaluates joint range, stiffness patterns, and daily movements that feel restricted or sore.",
      },
      {
        title: "Graded Joint Mobilization",
        detail:
          "Gentle, controlled hands-on glides coax stiff joints back into healthier, smoother motion without abrupt force.",
      },
      {
        title: "Guided Home Program",
        detail:
          "We finish with simple, safe exercises you can repeat between visits (tracked right inside your Patient Hub).",
      },
    ],
    idealFor: [
      "Frozen shoulder",
      "Neck pain",
      "Low back pain",
      "Knee pain",
      "Post Surgical Rehab",
      "Bell's palsy / Facial palsy",
    ],
    benefits: [
      "100% focused 1-on-1 therapist attention tailored to your comfort",
      "Directly improves stiff joint mechanics and pain-free range of motion",
      "Builds confidence for seniors and post-surgical patients at home",
      "Adapts immediately to how your body responds each session",
    ],
    whatToExpect:
      "Expect gentle, rhythmic hand pressure and guided stretching at a comfortable pace. You stay fully in control and can communicate pressure preferences at every step.",
    safetyNote:
      "Techniques are always adjusted gently for osteoporosis, recent fractures, acute joint inflammation, or post-surgical precautions.",
  },
  {
    slug: "myofascial-release",
    name: "Myofascial Release",
    shortDesc: "Sustained gentle release for deep tissue stiffness",
    heroSummary:
      "Myofascial release uses slow, sustained manual pressure over restricted connective tissue (fascia) to melt deep chronic tightness, ease tension headaches or hip pulls, and restore smooth, effortless posture.",
    image: "/images/treatments/treat_myofascial_release.webp",
    alt: "Physiotherapist applying calm sustained myofascial release along a patient's upper back at home",
    duration: "20–30 mins",
    setting: "At Your Home",
    typeLabel: "Soft-Tissue Therapy",
    howItWorks: [
      {
        title: "Locating Restrictions",
        detail:
          "We gently trace tight fascial lines that pull on your neck, shoulders, lower back, or legs.",
      },
      {
        title: "Slow Sustained Pressure",
        detail:
          "Unlike rushed deep-tissue rubbing, calm steady pressure allows dense fascia to gradually soften and lengthen.",
      },
      {
        title: "Posture & Breath Reset",
        detail:
          "Pairing slow breathing with gentle mobility drills helps maintain relaxed movement long after the visit.",
      },
    ],
    idealFor: [
      "Neck pain",
      "Low back pain",
      "Shoulder pain",
      "Heel pain",
      "Arthritis",
      "Radiating Pain",
    ],
    benefits: [
      "Gently eases long-standing tightness without aggressive pounding",
      "Improves overall flexibility, posture ease, and tissue glide",
      "Calming, restorative feel — well suited for sensitive or older adults",
      "Complements electrotherapy and strengthening seamlessly",
    ],
    whatToExpect:
      "Your therapist holds light-to-moderate steady pressure for 60–90 seconds at a time as tight tissue gradually relaxes. Most patients report feeling noticeably lighter and taller afterward.",
    safetyNote:
      "Gentle adjustments are made around bruised areas, open skin, recent surgical incisions, or fragile blood vessels.",
  },
];

export function getTreatmentBySlug(slug: string): TreatmentDetail | undefined {
  return HOME_TREATMENTS.find((t) => t.slug === slug);
}
