"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { CONDITIONS_CARDS, HOME_TREATMENTS } from "@/data/homeTreatments";
import { 
  Activity, 
  ShieldCheck, 
  Award, 
  HeartHandshake, 
  Star, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight, 
  Check,
  CheckCircle2,
  Zap,
  ShieldAlert,
  Sparkles,
  Phone,
  CalendarCheck,
  Users,
  HeartPulse,
  Smartphone,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  MapPin,
  Mail,
  Clock,
  Navigation,
  Loader2,
  MessageSquare,
  Calendar,
  BookOpen,
  Download,
  Dumbbell,
  FileText,
  Flame,
  Monitor,
  X
} from "lucide-react";
import { getClinicConfig, ClinicConfig, DEFAULT_CLINIC_CONFIG, TeamDoctorProfile, DEFAULT_TEAM_MEMBERS } from "@/lib/db";
import { getCleanWhatsAppNumber, getPrimaryDialNumber } from "@/lib/phoneUtils";
import { articles } from "@/data/articles";
import RecoveryStoriesCarousel from "@/components/public/RecoveryStoriesCarousel";

// Viewport-Triggered rolling number counter for trust stats
function ScrollTriggeredCounter({ 
  value, 
  duration = 1000, 
  prefix = "", 
  suffix = "" 
}: { 
  value: number; 
  duration?: number; 
  prefix?: string; 
  suffix?: string; 
}) {
  const [count, setCount] = useState(0);
  const [triggered, setTriggered] = useState(false);
  const elementRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !triggered) {
          setTriggered(true);
        }
      },
      { threshold: 0.1 }
    );

    const currentRef = elementRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [triggered]);

  useEffect(() => {
    if (!triggered) return;
    let startTimestamp: number | null = null;
    let frameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * value));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [triggered, value, duration]);

  return (
    <span ref={elementRef}>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function Home() {
  // Integrated Gallery data
  const galleryItems = [
    {
      title: "Body-Weight Supported Gait Training Lab",
      category: "Neuro & Gait Rehab",
      image: "/images/gallery/gait_harness_station.webp",
    },
    {
      title: "Functional Ramp & Stair Mobility Trainer",
      category: "Post-Surgical Rehab",
      image: "/images/gallery/ramp_stairs_trainer.webp",
    },
    {
      title: "Orthopedic Wall & Spine Ladder Station",
      category: "Orthopedics & Spine",
      image: "/images/gallery/swedish_wall_ladder.webp",
    },
    {
      title: "Advanced Physical Rehabilitation Floor",
      category: "Sports & Functional Gym",
      image: "/images/gallery/rehab_gym_wide.webp",
    },
  ];

  // Integrated FAQ data
  const faqs = [
    {
      q: "Do I need a doctor's referral to get physiotherapy?",
      a: "No, a referral is not required to visit us. You can book an appointment directly. However, if you plan to claim treatments under specific insurance policies, your provider might require a doctor's referral. We suggest checking with your insurance provider.",
    },
    {
      q: "What is Digital Gait Analysis, and how should I prepare?",
      a: "Digital Gait Analysis measures your walking or running biomechanics on a pressure-mapped treadmill. Please wear comfortable athletic clothing and bring the running or walking shoes you use most frequently so we can scan your standard stride.",
    },
    {
      q: "What should I wear to my physiotherapy sessions?",
      a: "Wear loose, comfortable clothing that allows easy movement. If we are examining your knees, ankles, or feet, shorts are highly recommended. For shoulder, neck, or back assessments, a tank top or loose t-shirt is ideal.",
    },
    {
      q: "How long does a typical physiotherapy session last?",
      a: "Your initial assessment will take approximately 45 to 60 minutes, which includes a clinical examination, diagnostic scans (such as gait or posture analysis if required), and your first treatment. Follow-up sessions usually take 30 to 45 minutes.",
    },
    {
      q: "How does the online appointment booking confirmation work?",
      a: "When you select a slot online, your appointment status is saved as 'Pending'. Our clinic staff reviews the slot against the day's schedule. Once approved, you will receive a confirmation message directly on your WhatsApp number with the appointment details.",
    },
    {
      q: "Do you offer treatment plans for chronic back pain?",
      a: "Yes, chronic spine issues are one of our core specializations. We compile diagnostic posture scans, utilize manual therapy, electrotherapy, dry needling, and design core-strengthening programs to deliver long-term spinal stability.",
    },
  ];

  const SERVICEABLE_LOCATIONS = [
    {
      name: "Varthur",
      landmarks: "Varthur Kodi, Main Rd & surrounding residential layouts",
      timing: "Morning & Evening Home Visits",
    },
    {
      name: "Hoodi",
      landmarks: "Hoodi Circle, Graphites India Rd & Metro corridor",
      timing: "Morning & Evening Home Visits",
    },
    {
      name: "Whitefield",
      landmarks: "Whitefield Main Rd, Prasanth Extension & nearby gated communities",
      timing: "Morning & Evening Home Visits",
    },
    {
      name: "Panathur",
      landmarks: "Panathur Main Rd, ORR border & surrounding apartment enclaves",
      timing: "Morning & Evening Home Visits",
    },
    {
      name: "Immadihalli",
      landmarks: "Immadihalli Main Rd & nearby residential neighborhoods",
      timing: "Morning & Evening Home Visits",
    },
    {
      name: "Balagere",
      landmarks: "Balagere Rd, Panathur–Varthur link & gated societies",
      timing: "Morning & Evening Home Visits",
    },
  ];
  const [selectedLocation, setSelectedLocation] = useState(SERVICEABLE_LOCATIONS[0].name);
  const activeLocation =
    SERVICEABLE_LOCATIONS.find((loc) => loc.name === selectedLocation) || SERVICEABLE_LOCATIONS[0];

  // Integrated Clinic Config data
  const [clinicConfig, setClinicConfig] = useState<ClinicConfig>(DEFAULT_CLINIC_CONFIG);
  const [clinicLoading, setClinicLoading] = useState(true);

  useEffect(() => {
    // 1. Instant synchronous check from localStorage cache (eliminates any 1-second network flash)
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("gpc_clinic_config_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          setClinicConfig((prev) => ({ ...prev, ...parsed }));
        }
      } catch (e) {}
    }

    // 2. Live sync from Firestore in background
    async function loadConfig() {
      try {
        const fetched = await getClinicConfig();
        setClinicConfig(fetched);
      } catch (err) {
        console.error("Error loading clinic settings config:", err);
      } finally {
        setClinicLoading(false);
      }
    }
    loadConfig();
  }, []);

  // Active Clinical Specialists for 3-doctor showcase
  const activeDoctors: TeamDoctorProfile[] = (
    clinicConfig.teamMembers && clinicConfig.teamMembers.length > 0
      ? clinicConfig.teamMembers
      : DEFAULT_TEAM_MEMBERS
  )
    .filter((doc) => doc.isActive !== false)
    .sort((a, b) => (a.displayOrder || 1) - (b.displayOrder || 1));

  // Smartphone Doctor Sliding Carousel State
  const [mobileDoctorIndex, setMobileDoctorIndex] = useState(0);
  const [doctorTouchStartX, setDoctorTouchStartX] = useState<number | null>(null);
  const [doctorTouchEndX, setDoctorTouchEndX] = useState<number | null>(null);
  const [isDoctorPaused, setIsDoctorPaused] = useState(false);

  // Auto-slide every 2 seconds on mobile
  useEffect(() => {
    if (activeDoctors.length <= 1 || isDoctorPaused) return;
    const interval = setInterval(() => {
      setMobileDoctorIndex((prev) => (prev + 1) % activeDoctors.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [activeDoctors.length, isDoctorPaused]);

  const handleDoctorTouchStart = (e: React.TouchEvent) => {
    setIsDoctorPaused(true);
    setDoctorTouchStartX(e.targetTouches[0].clientX);
    setDoctorTouchEndX(null);
  };

  const handleDoctorTouchMove = (e: React.TouchEvent) => {
    setDoctorTouchEndX(e.targetTouches[0].clientX);
  };

  const handleDoctorTouchEnd = () => {
    setIsDoctorPaused(false);
    if (!doctorTouchStartX || !doctorTouchEndX) return;
    const distance = doctorTouchStartX - doctorTouchEndX;
    const minSwipeDistance = 45; // 45px swipe threshold
    if (distance > minSwipeDistance) {
      // Swiped Left -> Next Doctor
      setMobileDoctorIndex((prev) => (prev + 1) % activeDoctors.length);
    } else if (distance < -minSwipeDistance) {
      // Swiped Right -> Previous Doctor
      setMobileDoctorIndex((prev) => (prev - 1 + activeDoctors.length) % activeDoctors.length);
    }
    setDoctorTouchStartX(null);
    setDoctorTouchEndX(null);
  };

  // Patient Hub Quick Action Links & Direct PWA App Installation
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [deviceType, setDeviceType] = useState<"ios" | "android" | "desktop">("desktop");
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [isStandaloneApp, setIsStandaloneApp] = useState(false);
  const [patientHubHref, setPatientHubHref] = useState("/patienthub/login");
  const [isPatientActive, setIsPatientActive] = useState(false);

  // Dedicated direct install modals
  const [showAlreadyInstalledModal, setShowAlreadyInstalledModal] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [showAndroidModal, setShowAndroidModal] = useState(false);
  const [showDesktopModal, setShowDesktopModal] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const storedPatient = localStorage.getItem("gpc_patient");
        if (storedPatient) {
          const parsed = JSON.parse(storedPatient);
          if (parsed && (parsed.id || parsed.name)) {
            setIsPatientActive(true);
            setPatientHubHref("/patienthub/dashboard");
          }
        }
      } catch (e) {}

      // Standalone PWA detection - purely display mode (NO android-app referrer check)
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as any).standalone === true;

      if (isStandalone) {
        setIsStandaloneApp(true);
        setIsAppInstalled(true);
      }

      // Detect device
      const ua = navigator.userAgent || "";
      if (/iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream) {
        setDeviceType("ios");
      } else if (/android/i.test(ua)) {
        setDeviceType("android");
      } else {
        setDeviceType("desktop");
      }

      // Check if deferredPrompt is already attached to window
      if ((window as any).deferredPrompt) {
        setDeferredPrompt((window as any).deferredPrompt);
        setIsAppInstalled(false);
        try {
          localStorage.removeItem("gpc_patienthub_installed");
          localStorage.removeItem("gpc_pwa_installed");
        } catch (e) {}
      }

      const handleBeforePrompt = (e: any) => {
        e.preventDefault();
        setDeferredPrompt(e);
        (window as any).deferredPrompt = e;
        setIsAppInstalled(false);
        try {
          localStorage.removeItem("gpc_patienthub_installed");
          localStorage.removeItem("gpc_pwa_installed");
        } catch (err) {}
      };
      window.addEventListener("beforeinstallprompt", handleBeforePrompt);

      const handleAppInstalled = () => {
        setIsAppInstalled(true);
        setDeferredPrompt(null);
        if (typeof window !== "undefined") {
          (window as any).deferredPrompt = null;
          try {
            localStorage.setItem("gpc_patienthub_installed", "true");
          } catch (e) {}
        }
      };
      window.addEventListener("appinstalled", handleAppInstalled);

      return () => {
        window.removeEventListener("beforeinstallprompt", handleBeforePrompt);
        window.removeEventListener("appinstalled", handleAppInstalled);
      };
    }
  }, []);

  const handleInstallClick = async (e: React.MouseEvent) => {
    e.preventDefault();

    // 1. If currently running in standalone PWA app mode
    if (isStandaloneApp) {
      setShowAlreadyInstalledModal(true);
      return;
    }

    // 2. Native direct install prompt (Android Chrome, Edge, Samsung Internet, Desktop Chrome)
    const promptToUse = deferredPrompt || (typeof window !== "undefined" && (window as any).deferredPrompt);
    if (promptToUse) {
      try {
        await promptToUse.prompt();
        const { outcome } = await promptToUse.userChoice;
        if (outcome === "accepted") {
          setIsAppInstalled(true);
          setDeferredPrompt(null);
          if (typeof window !== "undefined") {
            (window as any).deferredPrompt = null;
            try {
              localStorage.setItem("gpc_patienthub_installed", "true");
            } catch (e) {}
          }
        }
        return;
      } catch (err) {
        console.warn("Direct install error:", err);
      }
    }

    // 3. If verified as ALREADY INSTALLED
    if (isAppInstalled) {
      setShowAlreadyInstalledModal(true);
      return;
    }

    // 4. On iOS (Safari)
    if (deviceType === "ios") {
      setShowIOSModal(true);
      return;
    }

    // 5. If Android without direct prompt captured
    if (deviceType === "android") {
      setShowAndroidModal(true);
      return;
    }

    // 6. On Desktop
    setShowDesktopModal(true);
  };



  // Real Google Reviews from HomeFit Physiotherapy Profile (5.0 Rating)
  const googleReviews = [
    {
      name: "Carlos",
      avatarText: "C",
      avatarBg: "bg-orange-600",
      reviewsCount: "3 reviews",
      rating: 5,
      timeAgo: "5 months ago",
      condition: "Post-Knee Surgery Recovery",
      comment: "Amazing experience and skills. Had a knee surgery, Dr. Anand really helped me recover faster. Highly recommended.",
    },
    {
      name: "Daniel Peter",
      avatarText: "D",
      avatarBg: "bg-brand-green",
      reviewsCount: "3 reviews • 4 photos",
      rating: 5,
      timeAgo: "5 months ago",
      condition: "ACL Injury Rehab",
      comment: "I had an ACL injury. Dr. Sourav really helped me with my recovery with his immense understanding about this particular case.",
    },
    {
      name: "Sl Warthang aimol",
      avatarText: "S",
      avatarBg: "bg-homefit-green",
      isLocalGuide: true,
      reviewsCount: "Local Guide • 25 reviews • 32 photos",
      rating: 5,
      timeAgo: "4 months ago",
      condition: "Neck Stiffness & Pain",
      comment: "Had a neck stiffness for a while, consulted Dr. Sourav and now I am feeling much better.",
    },
  ];

  // Real Verified Practo Patient Stories (5.0 Rating • 48+ Reviews)
  const practoReviews = [
    {
      name: "Siva Kumar",
      avatarText: "S",
      avatarBg: "bg-blue-600",
      timeAgo: "Recent",
      doctorVisited: "Dr. Madem Kinnera (Physiotherapist)",
      condition: "Hand Fracture Recovery",
      comment: "I recently suffered a hand fracture and received physiotherapy treatment at Gait Clinic. Dr. Kinnera and her assistant provided excellent care throughout my recovery journey. They treated me effectively, carefully guided me through home exercises, and ensured I understood each step of the rehabilitation process. I recovered completely and regained hand mobility much faster than expected.",
    },
    {
      name: "Sindhu Nair",
      avatarText: "S",
      avatarBg: "bg-teal-600",
      timeAgo: "11 months ago",
      doctorVisited: "Dr. Madem Kinnera & Dr. Rakshita",
      condition: "Acute Back Sprain",
      comment: "I visited for treatment of a back sprain and was under the care of Dr. Kinnera and Dr. Rakshita. Both did an exceptional job guiding me through the treatment, which included IFT, UST, hot pack, and targeted exercises. They were professional, attentive, and made sure I was comfortable throughout. The facility was well-maintained, clean, and organized.",
    },
    {
      name: "Arun",
      avatarText: "A",
      avatarBg: "bg-indigo-600",
      timeAgo: "10 months ago",
      doctorVisited: "Dr. Mohammad (Physiotherapist)",
      condition: "Severe Neck Stiffness",
      comment: "I had been suffering from neck stiffness and visited Gait Physio Clinic. Dr. Mohammad was very professional and supportive throughout my treatment. With just 5 sessions, I experienced significant relief, and he also guided me with exercises for long-term recovery and prevention. The clinic is well-maintained, and treatment was very effective.",
    },
    {
      name: "S. Sharma",
      avatarText: "S",
      avatarBg: "bg-emerald-600",
      timeAgo: "a year ago",
      doctorVisited: "Dr. Madem Kinnera & Dr. Mahammad",
      condition: "Post-ACL Surgery Rehabilitation",
      comment: "I visited GAIT Physio Clinic for post-ACL surgery pain recovery. Dr. Kinnera addressed all my queries, analyzed my condition, and provided a 4-week recovery plan. During the sessions, Dr. Mahammad handled all the exercises, along with UST and IFT, with great care. The clinic also offers flexible timings. Thank you team.",
    },
    {
      name: "Divya Ramesh",
      avatarText: "D",
      avatarBg: "bg-purple-600",
      timeAgo: "a year ago",
      doctorVisited: "Dr. Madem Kinnera (Physiotherapist)",
      condition: "Frozen Shoulder Mobility",
      comment: "Consulted Dr. Kinnera for severe shoulder restriction and pain. Her manual therapy techniques and progressive range of motion exercises gave me immense relief within 2 weeks. The clinic staff is very courteous and polite.",
    },
    {
      name: "Manoj V.",
      avatarText: "M",
      avatarBg: "bg-amber-600",
      timeAgo: "a year ago",
      doctorVisited: "Dr. Madem Kinnera (Physiotherapist)",
      condition: "Lumbar Disc & Sciatica",
      comment: "Had severe radiating leg pain due to a lumbar disc bulge. Dr. Kinnera's traction and specialized core stabilization exercises helped me avoid surgery and get back to work without pain. Top-tier physio clinic in Whitefield!",
    },
    {
      name: "Ananya Ghosh",
      avatarText: "A",
      avatarBg: "bg-rose-600",
      timeAgo: "a year ago",
      doctorVisited: "Dr. Madem Kinnera (Physiotherapist)",
      condition: "Ankle Ligament Sprain",
      comment: "Suffered an inversion ankle sprain while playing badminton. The rehab protocol with balance board exercises and gait retraining was top-notch. I was able to resume sports safely in 3 weeks.",
    },
    {
      name: "Rajesh Nair",
      avatarText: "R",
      avatarBg: "bg-sky-600",
      timeAgo: "a year ago",
      doctorVisited: "Dr. Madem Kinnera (Physiotherapist)",
      condition: "Post-Operative Orthopedic Care",
      comment: "Very professional and disciplined approach to orthopedic physiotherapy. Dr. Kinnera closely monitors your form during exercises and explains the biomechanics. The clinic is equipped with modern modalities.",
    },
  ];

  // Review slider state: Google Reviews
  const [mobileReviewIndex, setMobileReviewIndex] = useState(0);
  const [desktopReviewPage, setDesktopReviewPage] = useState(0);
  const [isReviewHovered, setIsReviewHovered] = useState(false);
  const totalDesktopPages = Math.ceil(googleReviews.length / 2);

  // Practo Review slider state
  const [mobilePractoIndex, setMobilePractoIndex] = useState(0);
  const [desktopPractoPage, setDesktopPractoPage] = useState(0);
  const [isPractoHovered, setIsPractoHovered] = useState(false);
  const totalDesktopPractoPages = Math.ceil(practoReviews.length / 2);

  // Auto-slide timers for Google Reviews
  useEffect(() => {
    if (isReviewHovered) return;
    const mobileTimer = setInterval(() => {
      setMobileReviewIndex((prev) => (prev + 1) % googleReviews.length);
    }, 3000);

    const desktopTimer = setInterval(() => {
      setDesktopReviewPage((prev) => (prev + 1) % totalDesktopPages);
    }, 3500);

    return () => {
      clearInterval(mobileTimer);
      clearInterval(desktopTimer);
    };
  }, [isReviewHovered, totalDesktopPages, googleReviews.length]);

  // Auto-slide timers for Practo Reviews
  useEffect(() => {
    if (isPractoHovered) return;
    const mobileTimer = setInterval(() => {
      setMobilePractoIndex((prev) => (prev + 1) % practoReviews.length);
    }, 3200);

    const desktopTimer = setInterval(() => {
      setDesktopPractoPage((prev) => (prev + 1) % totalDesktopPractoPages);
    }, 3700);

    return () => {
      clearInterval(mobileTimer);
      clearInterval(desktopTimer);
    };
  }, [isPractoHovered, totalDesktopPractoPages, practoReviews.length]);

  const handlePrevReviewMobile = () => {
    setMobileReviewIndex((prev) => (prev === 0 ? googleReviews.length - 1 : prev - 1));
  };

  const handleNextReviewMobile = () => {
    setMobileReviewIndex((prev) => (prev + 1) % googleReviews.length);
  };

  const handlePrevReviewDesktop = () => {
    setDesktopReviewPage((prev) => (prev === 0 ? totalDesktopPages - 1 : prev - 1));
  };

  const handleNextReviewDesktop = () => {
    setDesktopReviewPage((prev) => (prev + 1) % totalDesktopPages);
  };

  const handlePrevPractoMobile = () => {
    setMobilePractoIndex((prev) => (prev === 0 ? practoReviews.length - 1 : prev - 1));
  };

  const handleNextPractoMobile = () => {
    setMobilePractoIndex((prev) => (prev + 1) % practoReviews.length);
  };

  const handlePrevPractoDesktop = () => {
    setDesktopPractoPage((prev) => (prev === 0 ? totalDesktopPractoPages - 1 : prev - 1));
  };

  const handleNextPractoDesktop = () => {
    setDesktopPractoPage((prev) => (prev + 1) % totalDesktopPractoPages);
  };

  // --- Articles Section Carousel State & Timers (2-Second Auto-Slide) ---
  const [mobileArticleIndex, setMobileArticleIndex] = useState(0);
  const [isMobileArticleTransitioning, setIsMobileArticleTransitioning] = useState(true);
  const [isMobileArticlePaused, setIsMobileArticlePaused] = useState(false);
  const [articleTouchStartX, setArticleTouchStartX] = useState<number | null>(null);
  const [articleTouchEndX, setArticleTouchEndX] = useState<number | null>(null);

  const [desktopArticleIndex, setDesktopArticleIndex] = useState(0);
  const [isDesktopArticleTransitioning, setIsDesktopArticleTransitioning] = useState(true);
  const [isDesktopArticleHovered, setIsDesktopArticleHovered] = useState(false);

  // Extended lists for seamless infinite loop sliding without backward rewinds
  const extendedMobileArticles = useMemo(() => {
    return articles.length > 0 ? [...articles, articles[0]] : [];
  }, []);

  const extendedDesktopArticles = useMemo(() => {
    return articles.length > 0 ? [...articles, ...articles.slice(0, 3)] : [];
  }, []);

  // Desktop Next & Prev Handlers
  const handleNextArticleDesktop = useCallback(() => {
    setIsDesktopArticleTransitioning(true);
    setDesktopArticleIndex((prev) => prev + 1);
  }, []);

  const handlePrevArticleDesktop = useCallback(() => {
    if (desktopArticleIndex === 0) {
      setIsDesktopArticleTransitioning(false);
      setDesktopArticleIndex(articles.length);
      setTimeout(() => {
        setIsDesktopArticleTransitioning(true);
        setDesktopArticleIndex(articles.length - 1);
      }, 40);
    } else {
      setIsDesktopArticleTransitioning(true);
      setDesktopArticleIndex((prev) => prev - 1);
    }
  }, [desktopArticleIndex]);

  const handleDesktopArticleTransitionEnd = () => {
    if (desktopArticleIndex >= articles.length) {
      setIsDesktopArticleTransitioning(false);
      setDesktopArticleIndex(0);
    }
  };

  useEffect(() => {
    if (!isDesktopArticleTransitioning) {
      const timer = setTimeout(() => {
        setIsDesktopArticleTransitioning(true);
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [isDesktopArticleTransitioning]);

  // Desktop auto-slide every 2 seconds
  useEffect(() => {
    if (isDesktopArticleHovered || articles.length <= 3) return;
    const timer = setInterval(() => {
      handleNextArticleDesktop();
    }, 2000);
    return () => clearInterval(timer);
  }, [isDesktopArticleHovered, handleNextArticleDesktop]);

  // Mobile Next & Prev Handlers
  const handleNextArticleMobile = useCallback(() => {
    setIsMobileArticleTransitioning(true);
    setMobileArticleIndex((prev) => prev + 1);
  }, []);

  const handlePrevArticleMobile = useCallback(() => {
    if (mobileArticleIndex === 0) {
      setIsMobileArticleTransitioning(false);
      setMobileArticleIndex(articles.length);
      setTimeout(() => {
        setIsMobileArticleTransitioning(true);
        setMobileArticleIndex(articles.length - 1);
      }, 40);
    } else {
      setIsMobileArticleTransitioning(true);
      setMobileArticleIndex((prev) => prev - 1);
    }
  }, [mobileArticleIndex]);

  const handleMobileArticleTransitionEnd = () => {
    if (mobileArticleIndex >= articles.length) {
      setIsMobileArticleTransitioning(false);
      setMobileArticleIndex(0);
    }
  };

  useEffect(() => {
    if (!isMobileArticleTransitioning) {
      const timer = setTimeout(() => {
        setIsMobileArticleTransitioning(true);
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [isMobileArticleTransitioning]);

  // Mobile auto-slide every 2 seconds
  useEffect(() => {
    if (isMobileArticlePaused || articles.length <= 1) return;
    const timer = setInterval(() => {
      handleNextArticleMobile();
    }, 2000);
    return () => clearInterval(timer);
  }, [isMobileArticlePaused, handleNextArticleMobile]);

  // Mobile Touch Swipe Handlers
  const handleArticleTouchStart = (e: React.TouchEvent) => {
    setIsMobileArticlePaused(true);
    setArticleTouchStartX(e.targetTouches[0].clientX);
    setArticleTouchEndX(null);
  };

  const handleArticleTouchMove = (e: React.TouchEvent) => {
    setArticleTouchEndX(e.targetTouches[0].clientX);
  };

  const handleArticleTouchEnd = () => {
    setIsMobileArticlePaused(false);
    if (!articleTouchStartX || !articleTouchEndX) return;
    const distance = articleTouchStartX - articleTouchEndX;
    const minSwipeDistance = 45;
    if (distance > minSwipeDistance) {
      handleNextArticleMobile();
    } else if (distance < -minSwipeDistance) {
      handlePrevArticleMobile();
    }
  };

  // Smooth scroll to section if URL has anchor hash on initial navigation (not page reload)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const navEntries = performance.getEntriesByType?.("navigation") as PerformanceNavigationTiming[] | undefined;
    const isReload = navEntries?.[0]?.type === "reload";

    if (isReload) {
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (window.location.hash) {
      const hash = window.location.hash.replace("#", "");
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 300);
    }
  }, []);





  return (
    <div className="flex flex-col w-full overflow-x-hidden bg-brand-bg text-brand-charcoal">
      {/* Self-contained CSS Animations Injector */}
      <style>{`
        @keyframes floatBlob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -60px) scale(1.15); }
          66% { transform: translate(-30px, 30px) scale(0.9); }
        }
        @keyframes slideInRight {
          from { transform: translateX(50px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeInUpHero {
          from { transform: translateY(30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeSwap {
          from { opacity: 0; transform: scale(0.98) translateY(5px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes float-badge {
          0%, 100% { transform: translateY(-50%) translateY(0px) scale(1); }
          50% { transform: translateY(-50%) translateY(-6px) scale(1.03); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-left {
          from { opacity: 0; transform: translateX(-30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fade-in-right {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-blob-1 {
          animation: floatBlob 14s ease-in-out infinite;
        }
        .animate-blob-2 {
          animation: floatBlob 18s ease-in-out infinite alternate;
        }
        .animate-slide-in-card {
          opacity: 0;
          animation: slideInRight 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-fade-up-hero {
          animation: fadeInUpHero 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-fade-swap {
          animation: fadeSwap 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-float-badge {
          animation: float-badge 3s ease-in-out infinite;
        }
        .animate-fade-in-up {
          opacity: 0;
          animation: fade-in-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-fade-in-left {
          opacity: 0;
          animation: fade-in-left 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-fade-in-right {
          opacity: 0;
          animation: fade-in-right 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .hero-blurred-bg {
          filter: blur(16px);
          -webkit-mask: linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 90%) no-repeat;
          mask: linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 90%) no-repeat;
          -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 90%);
          mask-image: linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 90%);
          transform: scale(1.05); /* Prevents edge bleeding */
        }
        @media (min-width: 640px) {
          .hero-blurred-bg {
            -webkit-mask: linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 75%) no-repeat;
            mask: linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 75%) no-repeat;
            -webkit-mask-image: linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 75%);
            mask-image: linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 75%);
          }
        }
      `}</style>

      {/* Hero Section: Full-Bleed Panoramic Clinical Cover Canvas */}
      <section id="home" className="relative overflow-hidden min-h-[calc(100svh-4rem)] flex items-center py-10 sm:py-20 text-brand-charcoal bg-slate-950">
        {/* Mobile Background: Portrait Oriented Cover Canvas */}
        <div 
          className="sm:hidden absolute inset-0 bg-cover bg-no-repeat bg-center opacity-75 transition-all duration-700" 
          style={{ backgroundImage: `url('${clinicConfig.heroMobileImage || "/images/mobile_cover_teal_option_2.webp"}')` }} 
        />

        {/* Desktop Background: Full Panoramic Treatment Cover */}
        <div 
          className="hidden sm:block absolute inset-0 bg-cover bg-no-repeat bg-right lg:bg-center transition-all duration-700" 
          style={{ backgroundImage: `url('${clinicConfig.heroDesktopImage || "/images/hero_cover_teal_wooden_floor.webp"}')` }} 
        />

        {/* Desktop Layer 2: Selective Blurred Image Overlay for Depth */}
        <div 
          className="hidden sm:block absolute inset-0 bg-cover bg-no-repeat bg-right lg:bg-center transition-all duration-700 hero-blurred-bg" 
          style={{ backgroundImage: `url('${clinicConfig.heroDesktopImage || "/images/hero_cover_teal_wooden_floor.webp"}')` }} 
        />
        
        {/* Layer 3: Sophisticated Gradient Scrim (Mobile: Gentle vertical fade / Desktop: Horizontal gradient) */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/70 to-white/35 sm:bg-gradient-to-r sm:from-white/98 sm:via-white/85 sm:to-white/10 dark:from-slate-950/94 dark:via-slate-950/75 dark:to-slate-950/30" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="max-w-2xl md:max-w-4xl md:w-fit md:mx-auto md:scale-[1.06] lg:scale-[1.12] md:origin-center space-y-4 sm:space-y-6 md:space-y-0 md:grid md:grid-cols-[auto_1fr] md:gap-x-1.5 md:gap-y-5 text-center sm:text-left">
            
            {/* Inline Brand Identity Lockup (Logo + Name on Same Line on Mobile & Desktop) */}
            <div className="flex flex-row items-center justify-center sm:justify-start gap-2.5 sm:gap-4 md:contents animate-fade-in-up">
              <img
                src="/images/homefit_logo.png"
                alt="HomeFit Physiotherapy Official Logo"
                className="h-11 w-auto sm:h-16 lg:h-20 object-contain shrink-0 drop-shadow-md md:self-center"
              />
              <h1
                style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                className="text-[17px] sm:text-3xl lg:text-[38px] xl:text-[44px] font-bold tracking-tight leading-none whitespace-nowrap drop-shadow-2xs md:self-center"
              >
                <span className="text-brand-green">HOME</span>
                <span className="text-homefit-green">FIT</span>{" "}
                <span className="text-brand-green">PHYSIOTHERAPY</span>
              </h1>
            </div>

            {/* Tagline + Intro + Actions + Reviews centered under full Logo + Business Name on Tablet & Desktop */}
            <div className="space-y-4 sm:space-y-6 md:col-span-2 md:flex md:flex-col md:items-center md:text-center">
            {/* Tagline */}
            <p className="text-sm sm:text-lg lg:text-xl font-bold tracking-tight animate-fade-in-up" style={{ animationDelay: '150ms' }}>
              <span className="text-slate-800">Expert Physiotherapy.</span>{" "}
              <span className="text-[#4f8a0f]">Comfort of Home.</span>
            </p>

            {/* About Us Intro Description directly over hero scrim (no box) */}
            <p
              className="text-[13.5px] sm:text-base text-slate-800 leading-relaxed font-medium max-w-xl mx-auto sm:mx-0 md:mx-auto animate-fade-in-up"
              style={{ animationDelay: '280ms' }}
            >
              At <span className="font-bold text-brand-green">Home</span><span className="font-bold text-[#4f8a0f]">Fit</span> <span className="font-bold text-brand-green">Physiotherapy</span>, we eliminate the stress of clinic commutes and waiting rooms. Our physiotherapists bring hospital-grade portable equipment and focused 1-on-1 care straight to your doorstep.
            </p>

            {/* Action Buttons: Row 1 = Book Home Visit, Row 2 = Our Services + Our Locations side by side */}
            <div className="flex flex-col gap-2.5 sm:gap-3 pt-1 sm:pt-2 animate-fade-in-up w-full max-w-lg mx-auto sm:mx-0 md:mx-auto" style={{ animationDelay: '420ms' }}>
              {clinicConfig.enablePublicBooking !== false ? (
                <Link
                  href="/book"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4f8a0f] hover:bg-[#3f710a] text-white px-7 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-bold shadow-lg hover:scale-[1.02] active:scale-95 transition-all duration-200"
                >
                  <CalendarCheck className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                  Book Home Visit
                </Link>
              ) : (
                <a href="tel:+919187517977" className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4f8a0f] hover:bg-[#3f710a] text-white px-7 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-bold shadow-lg hover:scale-[1.02] active:scale-95 transition-all duration-200">
                  <Phone className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                  Call Physio
                </a>
              )}

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                <Link
                  href="/#services"
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.getElementById("services");
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-brand-green hover:bg-brand-green-hover text-white px-4 py-3 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-bold shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span>Our Services</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>

                <Link
                  href="/#locations"
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.getElementById("locations");
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-brand-green/85 bg-white/90 hover:bg-brand-green hover:text-white text-brand-green px-4 py-3 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-bold shadow-sm hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap backdrop-blur-md"
                >
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>Our Locations</span>
                </Link>
              </div>
            </div>

            {/* Sleek 1-Line Verified Google Reviews Pill */}
            <div className="flex justify-center sm:justify-start md:justify-center pt-0.5 animate-fade-in-up w-full max-w-lg mx-auto sm:mx-0 md:mx-auto" style={{ animationDelay: '550ms' }}>
              <a
                href="#testimonials"
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 backdrop-blur-md border border-slate-200/80 hover:border-brand-green shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all group"
                title="View Verified Google Reviews"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-800 whitespace-nowrap group-hover:text-brand-green transition-colors">
                  5.0 • Google Reviews
                </span>
              </a>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars + SEO Overview Strip (Immediately below Hero — cover stays untouched) */}
      <section id="about" className="relative bg-white border-b border-slate-200/70 py-10 sm:py-12 scroll-mt-16 sm:scroll-mt-20 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-brand-green to-homefit-green absolute top-0 inset-x-0" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="max-w-3xl mx-auto text-center space-y-2 reveal-on-scroll">
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-xl sm:text-2xl font-bold tracking-tight text-brand-green"
            >
              Best Home Physiotherapy Services in Bengaluru
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Skip the clinic commute with certified 1-on-1 home-visit physiotherapy across Bengaluru — serving Varthur, Whitefield, Hoodi, Panathur, Immadihalli, and Balagere. We treat back pain, neck pain, knee pain, frozen shoulder, arthritis, radiating pain, and post-surgical rehab right at your doorstep.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-5xl mx-auto reveal-stagger">
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-brand-bg/60 p-4 sm:p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-brand-green">1-on-1 Doorstep Care</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Uninterrupted personal attention in the comfort and privacy of your home.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-brand-bg/60 p-4 sm:p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-homefit-green/12 text-homefit-green">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-brand-green">Portable Clinical Kit</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  TENS, IFT, Ultrasound, dry needling, and cupping brought directly to you.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-brand-bg/60 p-4 sm:p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-brand-green">Root-Cause Recovery</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Evidence-based rehab plans tailored to your daily routine and recovery pace.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services / Conditions & Treatment Approach Hub */}
      <section id="services" className="py-16 sm:py-20 bg-brand-bg dark:bg-slate-950 scroll-mt-16 sm:scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">

          <div className="text-center max-w-2xl mx-auto space-y-3 reveal-on-scroll">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-homefit-green bg-homefit-green/10 px-3 py-1 rounded-full">
              Home-Visit Care
            </span>
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-3xl sm:text-5xl font-bold tracking-tight text-brand-green dark:text-white"
            >
              Our Services
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Tap any condition we treat to book, or explore the portable clinical therapies we bring straight to your home.
            </p>
          </div>

          {/* Conditions We Treat: 11 Photo Cards + 1 CTA Tile = 4x3 Desktop / 2x6 Mobile */}
          <div className="space-y-5 sm:space-y-6">
            <div className="flex items-end justify-between gap-4 border-b border-slate-200/80 pb-3">
              <div>
                <h3
                  style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                  className="text-xl sm:text-2xl font-bold text-brand-green dark:text-white"
                >
                  Conditions We Treat
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Tap your concern to pre-select it while booking a home visit
                </p>
              </div>
              <span className="hidden sm:inline-flex text-xs font-semibold text-slate-500 shrink-0">
                11 specialties
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 reveal-stagger">
              {CONDITIONS_CARDS.map((item) => (
                <Link
                  key={item.name}
                  href={`/book?condition=${encodeURIComponent(item.name)}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:border-brand-green/50 hover:shadow-md active:scale-[0.98]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-center p-3 sm:p-3.5">
                    <h4 className="text-xs sm:text-sm font-bold text-brand-green leading-snug line-clamp-2">
                      {item.name}
                    </h4>
                    <p className="hidden sm:block text-[11px] text-slate-500 truncate mt-0.5">
                      {item.tagline}
                    </p>
                  </div>
                </Link>
              ))}

              {/* 12th balanced tile for perfect 4x3 desktop / 2x6 mobile grid */}
              <Link
                href="/book"
                className="group flex flex-col justify-between overflow-hidden rounded-2xl bg-[#1a4b84] p-4 sm:p-5 text-white shadow-sm transition-all duration-200 hover:bg-[#153e6d] hover:shadow-md active:scale-[0.98]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-[#8ad834]">
                  <CalendarCheck className="h-5 w-5" />
                </div>
                <div className="space-y-2.5 pt-6">
                  <h4
                    style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                    className="text-sm sm:text-base font-bold leading-snug"
                  >
                    Other Pain or Recovery Need?
                  </h4>
                  <p className="text-[11px] sm:text-xs text-white/80 leading-relaxed">
                    Get a personalized 1-on-1 home assessment.
                  </p>
                  <span className="inline-flex items-center rounded-full bg-[#8ad834]/15 px-3 py-1 text-xs font-bold text-[#8ad834] transition-colors group-hover:bg-[#8ad834] group-hover:text-[#0f2c4e]">
                    Book Home Visit
                  </span>
                </div>
              </Link>
            </div>
          </div>

          {/* Our Treatment Approach: 6 Editorial Photo Cards = 3x2 Desktop / 2x3 Tablet / 1-col Mobile */}
          <div id="treatments" className="scroll-mt-24 pt-4 sm:pt-8 space-y-5 sm:space-y-6">
            <div className="flex items-end justify-between gap-4 border-b border-slate-200/80 pb-3">
              <div>
                <h3
                  style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                  className="text-xl sm:text-2xl font-bold text-brand-green dark:text-white"
                >
                  Our Treatment Approach
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Portable clinical therapies and hands-on care brought straight to your doorstep
                </p>
              </div>
              <span className="hidden sm:inline-flex text-xs font-semibold text-[#4f8a0f] shrink-0">
                6 modalities
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 reveal-stagger">
              {HOME_TREATMENTS.map((item) => (
                <Link
                  key={item.slug}
                  href={`/treatments/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:border-brand-green/50 hover:shadow-md active:scale-[0.99]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4
                          style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                          className="text-base sm:text-lg font-bold text-brand-green leading-tight"
                        >
                          {item.name}
                        </h4>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 whitespace-nowrap shrink-0">
                          {item.duration}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.shortDesc}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-[11px] font-semibold text-slate-400">
                        {item.typeLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#4f8a0f] group-hover:text-brand-green transition-colors">
                        <span>Read</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Specialists Section (2 Clean Typographic Cards) */}
      <section id="team" className="py-16 sm:py-20 bg-brand-bg dark:bg-slate-950 scroll-mt-16 sm:scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">

          <div className="max-w-2xl mx-auto text-center space-y-3 reveal-on-scroll">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-homefit-green bg-homefit-green/10 px-3 py-1 rounded-full">
              Our Specialists
            </span>
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-3xl sm:text-4xl font-bold tracking-tight text-brand-green dark:text-white"
            >
              Meet Your Physiotherapists
            </h2>
          </div>

          {/* 2 Balanced Typographic Specialist Cards (No Photos — Mobile Stack, Tablet/Desktop 2-Column) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto items-stretch reveal-stagger">
            {activeDoctors.map((doctor) => {
              const initials = doctor.name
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
                  key={doctor.id || doctor.name}
                  className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-lg hover:border-homefit-green/50 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Brand Navy -> Green Accent Bar */}
                    <div className="h-1.5 w-full bg-gradient-to-r from-brand-green to-homefit-green" />

                    <div className="p-6 sm:p-7 space-y-4">
                      {/* Monogram + Name Header */}
                      <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-green text-white font-bold text-lg tracking-tight ring-2 ring-homefit-green/40">
                          {initials ? `D${initials[0]}` : "PT"}
                        </div>
                        <div className="min-w-0">
                          <h3
                            style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                            className="text-xl sm:text-2xl font-bold text-brand-green dark:text-white leading-tight"
                          >
                            {doctor.name}
                          </h3>
                          <p className="text-xs sm:text-sm font-bold text-homefit-green mt-0.5">
                            {doctor.role}
                          </p>
                          {doctor.qualifications && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                              {doctor.qualifications}
                            </p>
                          )}
                        </div>
                      </div>

                      {doctor.bio && (
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {doctor.bio}
                        </p>
                      )}

                      {/* Specialties Pills */}
                      {doctor.specialties && doctor.specialties.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {doctor.specialties.map((spec, sIdx) => (
                            <span
                              key={sIdx}
                              className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {clinicConfig.enablePublicBooking !== false && (
                    <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-2">
                      <Link
                        href={`/book?therapist=${encodeURIComponent(doctor.name)}`}
                        className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#4f8a0f] hover:bg-[#3f710a] text-white text-sm font-bold py-2.5 px-4 rounded-xl shadow-xs transition-colors"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Book Home Visit</span>
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Patient Recovery Stories Video Showcase (Controlled from Dashboard Settings) */}
      {clinicConfig.showRecoveryStories === true && <RecoveryStoriesCarousel />}

      {/* Real Google Reviews Showcase (Patient Stories) */}
      <section id="testimonials" className="bg-brand-sand/40 dark:bg-slate-955 py-24 overflow-hidden relative border-y border-slate-200/60 dark:border-slate-850">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* Header Row: Title & Official Google Rating Trust Summary */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 reveal-on-scroll">
            <div className="space-y-3 max-w-2xl">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-green bg-brand-green/10 dark:bg-brand-green/20 px-3.5 py-1.5 rounded-full">
                  Verified Patient Stories
                </span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-brand-charcoal dark:text-white">
                Stories of Recovery & Mobility
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-normal leading-relaxed">
                Read authentic feedback from patients who overcame pain and restored their natural movement with HomeFit Physiotherapy home-visit care.
              </p>
            </div>

            {/* Google Rating Trust Badge Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-wrap sm:flex-nowrap items-center gap-6 shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-inner">
                  {/* Google 4-color G Icon */}
                  <svg viewBox="0 0 24 24" className="h-7 w-7">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">5.0</span>
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
                    Verified <strong className="text-slate-800 dark:text-slate-200">Google Reviews</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:border-l sm:border-slate-100 dark:sm:border-slate-800 sm:pl-6 w-full sm:w-auto">
                <a
                  href="https://share.google/ii8rvnftyNK7FQTI6"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2.5 text-xs font-bold hover:bg-brand-green dark:hover:bg-brand-green dark:hover:text-white transition-all shadow-sm active:scale-95"
                >
                  <span>Review on Google</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Responsive Reviews Carousel: 1 Card on Mobile, 2 Cards on Desktop */}
          <div 
            className="relative px-2 sm:px-12"
            onMouseEnter={() => setIsReviewHovered(true)}
            onMouseLeave={() => setIsReviewHovered(false)}
            onTouchStart={() => setIsReviewHovered(true)}
            onTouchEnd={() => setIsReviewHovered(false)}
          >
            {/* --- DESKTOP VIEW (md and up): 2 Side-by-Side Cards --- */}
            <div className="hidden md:block">
              {/* Left Nav Arrow Button */}
              <button
                onClick={handlePrevReviewDesktop}
                className="absolute -left-2 sm:left-0 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-750 text-slate-700 dark:text-slate-300 hover:bg-brand-green hover:text-white hover:border-brand-green dark:hover:bg-teal-500 dark:hover:text-slate-950 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.08)] active:scale-90 cursor-pointer"
                aria-label="Previous review pair"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {/* Right Nav Arrow Button */}
              <button
                onClick={handleNextReviewDesktop}
                className="absolute -right-2 sm:right-0 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-750 text-slate-700 dark:text-slate-300 hover:bg-brand-green hover:text-white hover:border-brand-green dark:hover:bg-teal-500 dark:hover:text-slate-950 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.08)] active:scale-90 cursor-pointer"
                aria-label="Next review pair"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              {/* 2 Side-by-Side Review Cards */}
              <div 
                key={desktopReviewPage}
                className="grid grid-cols-2 gap-6 animate-fade-swap"
              >
                {[0, 1].map((offset) => {
                  const reviewIndex = (desktopReviewPage * 2 + offset) % googleReviews.length;
                  const review = googleReviews[reviewIndex];
                  return (
                    <div
                      key={review.name + reviewIndex}
                      className="flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-7 sm:p-8 shadow-[0_6px_25px_-6px_var(--brand-shadow)] hover:shadow-[0_12px_35px_-8px_var(--brand-shadow-hover)] hover:-translate-y-1 transition-all duration-300 group"
                    >
                      <div className="space-y-4">
                        {/* Reviewer Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`h-11 w-11 rounded-full ${review.avatarBg} text-white font-bold text-base flex items-center justify-center shrink-0 shadow-sm`}>
                              {review.avatarText}
                            </div>
                            <div>
                              <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                                {review.name}
                              </h4>
                              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                                {review.reviewsCount}
                              </p>
                            </div>
                          </div>

                          {/* Google Logo Icon */}
                          <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 shrink-0">
                            <svg viewBox="0 0 24 24" className="h-4 w-4">
                              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                            </svg>
                          </div>
                        </div>

                        {/* Rating Stars & Time */}
                        <div className="flex items-center gap-2">
                          <div className="flex text-amber-400">
                            {[...Array(review.rating)].map((_, i) => (
                              <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                            ))}
                          </div>
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                            • {review.timeAgo}
                          </span>
                        </div>

                        {/* Condition Badge */}
                        <div>
                          <span className="inline-block rounded-full bg-brand-green/10 dark:bg-brand-green/20 text-brand-green dark:text-teal-300 text-[10px] font-black px-3 py-1">
                            {review.condition}
                          </span>
                        </div>

                        {/* Comment Quote */}
                        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed font-normal italic pt-1">
                          "{review.comment}"
                        </p>
                      </div>

                      {/* Footer Verified Seal */}
                      <div className="pt-5 mt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold text-slate-400 dark:text-slate-500">
                        <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verified Google Patient
                        </span>
                        <span>5.0 / 5.0</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Pagination Dots (3 Pairs) */}
              <div className="flex justify-center gap-2 pt-6">
                {Array.from({ length: totalDesktopPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setDesktopReviewPage(i)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      desktopReviewPage === i
                        ? "bg-brand-green w-8"
                        : "bg-slate-300 dark:bg-slate-700 w-2.5 hover:bg-slate-400"
                    }`}
                    aria-label={`Go to slide pair ${i + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* --- MOBILE VIEW (< md): 1 Single Focused Card --- */}
            <div className="block md:hidden">
              {/* Single Review Card */}
              <div 
                key={mobileReviewIndex}
                className="flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-[0_6px_25px_-6px_var(--brand-shadow)] animate-fade-swap"
              >
                {(() => {
                  const review = googleReviews[mobileReviewIndex];
                  return (
                    <>
                      <div className="space-y-3.5">
                        {/* Reviewer Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`h-10 w-10 rounded-full ${review.avatarBg} text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-sm`}>
                              {review.avatarText}
                            </div>
                            <div>
                              <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                                {review.name}
                              </h4>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                                {review.reviewsCount}
                              </p>
                            </div>
                          </div>

                          {/* Google Logo Icon */}
                          <div className="p-1 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 shrink-0">
                            <svg viewBox="0 0 24 24" className="h-4 w-4">
                              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                            </svg>
                          </div>
                        </div>

                        {/* Rating Stars & Time */}
                        <div className="flex items-center gap-1.5">
                          <div className="flex text-amber-400">
                            {[...Array(review.rating)].map((_, i) => (
                              <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            ))}
                          </div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                            • {review.timeAgo}
                          </span>
                        </div>

                        {/* Condition Badge */}
                        <div>
                          <span className="inline-block rounded-full bg-brand-green/10 dark:bg-brand-green/20 text-brand-green dark:text-teal-300 text-[9px] font-black px-2.5 py-0.5">
                            {review.condition}
                          </span>
                        </div>

                        {/* Comment Quote */}
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal italic pt-0.5">
                          "{review.comment}"
                        </p>
                      </div>

                      {/* Footer Verified Seal */}
                      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500">
                        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified Google Patient
                        </span>
                        <span>5.0 / 5.0</span>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Mobile Arrows & Dots Nav Bar */}
              <div className="flex items-center justify-between pt-4 px-1">
                <button
                  onClick={handlePrevReviewMobile}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-brand-green hover:text-white transition-all shadow-sm active:scale-90"
                  aria-label="Previous review"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {/* 6 Mobile Dots */}
                <div className="flex items-center gap-1.5">
                  {googleReviews.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setMobileReviewIndex(i)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        mobileReviewIndex === i
                          ? "bg-brand-green w-5"
                          : "bg-slate-300 dark:bg-slate-700 w-2"
                      }`}
                      aria-label={`Go to review ${i + 1}`}
                    />
                  ))}
                </div>

                <button
                  onClick={handleNextReviewMobile}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-brand-green hover:text-white transition-all shadow-sm active:scale-90"
                  aria-label="Next review"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom CTAs for Google */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <a
              href="https://share.google/ii8rvnftyNK7FQTI6"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-3 text-xs font-black text-brand-charcoal dark:text-white hover:border-brand-green dark:hover:border-teal-400 hover:text-brand-green transition-all shadow-sm"
            >
              <span>Read all Reviews on Google</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>
      </section>

      {/* Patient Hub Section (Compact HomeFit Light Theme) */}
      <section id="patient-hub" className="py-14 sm:py-18 bg-brand-bg border-t border-slate-200/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">

          <div className="text-center max-w-2xl mx-auto space-y-2.5 reveal-on-scroll">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-homefit-green bg-homefit-green/10 px-3 py-1 rounded-full">
              Patient Digital Portal
            </span>
            <h2
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-3xl sm:text-4xl font-bold tracking-tight text-brand-green"
            >
              Patient Hub
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Your guided home exercises, visit schedule, and treatment records — all in one place.
            </p>
          </div>

          <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden reveal-scale">
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-green to-homefit-green" />

            <div className="p-5 sm:p-8 space-y-6">
              {/* Compact 2x2 Feature Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 reveal-stagger">
                <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-brand-bg/60 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green">
                    <Dumbbell className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-brand-green">Prescribed Exercise Videos</h3>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Guided routines with custom sets, reps, and hold timers from your physiotherapist.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-brand-bg/60 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-homefit-green/12 text-homefit-green">
                    <CalendarCheck className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-brand-green">Home-Visit Schedule</h3>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Track upcoming doorstep visits, check slot availability, and book follow-ups.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-brand-bg/60 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-homefit-green/12 text-homefit-green">
                    <FileText className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-brand-green">Records &amp; Invoices</h3>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Instant access to assessment notes, progress reports, and session receipts.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-brand-bg/60 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green">
                    <Flame className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-brand-green">Daily Progress &amp; Family</h3>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Log completed exercises and switch between family member profiles in 1 tap.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
                <a
                  href={patientHubHref}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#4f8a0f] hover:bg-[#3f710a] text-white text-sm font-bold transition-colors shadow-sm text-center cursor-pointer"
                >
                  <span>{isPatientActive ? "Open Patient Hub" : "Log in to Patient Hub"}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                {!isStandaloneApp ? (
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 px-6 py-3 rounded-full border-2 border-brand-green text-brand-green hover:bg-brand-green hover:text-white text-sm font-bold transition-colors text-center cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Install HomeFit Patient App</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-homefit-green/10 border border-homefit-green/30 text-homefit-green text-xs font-bold">
                    <span className="h-2 w-2 rounded-full bg-homefit-green animate-pulse" />
                    Running in HomeFit App Mode
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* MODAL 1: App Already Installed Notice */}
          {showAlreadyInstalledModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 animate-fade-in">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 max-w-sm w-full shadow-2xl text-center space-y-4 relative">
                <button
                  type="button"
                  onClick={() => setShowAlreadyInstalledModal(false)}
                  className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-inner">
                  <CheckCircle2 className="w-7 h-7" />
                </div>

                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    App Already Installed!
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 leading-relaxed">
                    <strong>HomeFit Patient Hub</strong> is already installed on your device. You can launch it directly from your home screen, app drawer, or Windows Start Menu anytime!
                  </p>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAlreadyInstalledModal(false)}
                    className="w-full py-2.5 rounded-full bg-brand-green hover:bg-brand-green-hover text-white text-xs font-black shadow-md cursor-pointer transition-all text-center"
                  >
                    Got It
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAlreadyInstalledModal(false);
                      setIsAppInstalled(false);
                      try {
                        localStorage.removeItem("gpc_patienthub_installed");
                        localStorage.removeItem("gpc_pwa_installed");
                      } catch (e) {}
                      const promptToUse = deferredPrompt || (typeof window !== "undefined" && (window as any).deferredPrompt);
                      if (promptToUse) {
                        try {
                          promptToUse.prompt();
                        } catch (e) {}
                      } else if (deviceType === "ios") {
                        setShowIOSModal(true);
                      } else if (deviceType === "android") {
                        setShowAndroidModal(true);
                      } else {
                        setShowDesktopModal(true);
                      }
                    }}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white underline cursor-pointer"
                  >
                    Uninstalled? Click here to reinstall
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL 2: iOS Direct Add to Home Screen Sheet */}
          {showIOSModal && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 animate-fade-in">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center space-y-4 relative">
                <button
                  type="button"
                  onClick={() => setShowIOSModal(false)}
                  className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="mx-auto w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/50 flex items-center justify-center text-brand-green">
                  <Smartphone className="w-6 h-6" />
                </div>

                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Install Patient Hub on iPhone
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                    To install the Patient Hub app on iOS:
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl text-xs text-slate-700 dark:text-slate-300 text-left space-y-2 font-semibold">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-brand-green text-white text-[10px] font-black flex items-center justify-center shrink-0">1</span>
                    <span>Tap the <strong>Share</strong> icon at the bottom of Safari.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-brand-green text-white text-[10px] font-black flex items-center justify-center shrink-0">2</span>
                    <span>Scroll down and tap <strong>Add to Home Screen</strong>.</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowIOSModal(false)}
                  className="w-full py-2.5 rounded-full bg-brand-green text-white text-xs font-black cursor-pointer shadow-md"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* MODAL 3: Android / Firefox / Other Browser Instructions */}
          {showAndroidModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 animate-fade-in">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 max-w-sm w-full shadow-2xl text-center space-y-4 relative">
                <button
                  type="button"
                  onClick={() => setShowAndroidModal(false)}
                  className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="mx-auto w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-950/50 flex items-center justify-center text-brand-green">
                  <Smartphone className="w-7 h-7" />
                </div>

                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Install on Your Device
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 leading-relaxed">
                    To install the Patient Hub app directly on your browser:
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl text-xs text-slate-700 dark:text-slate-300 text-left space-y-2 font-semibold">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-brand-green text-white text-[10px] font-black flex items-center justify-center shrink-0">1</span>
                    <span>Tap the <strong>three dots (⋮ menu)</strong> at the top right of your browser.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-brand-green text-white text-[10px] font-black flex items-center justify-center shrink-0">2</span>
                    <span>Tap <strong>Install App</strong> or <strong>Add to Home screen</strong>.</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAndroidModal(false)}
                  className="w-full py-2.5 rounded-full bg-brand-green text-white text-xs font-black cursor-pointer shadow-md"
                >
                  Got It
                </button>
              </div>
            </div>
          )}

          {/* MODAL 4: Desktop Browser Instructions */}
          {showDesktopModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 animate-fade-in">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 max-w-sm w-full shadow-2xl text-center space-y-4 relative">
                <button
                  type="button"
                  onClick={() => setShowDesktopModal(false)}
                  className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="mx-auto w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-950/50 flex items-center justify-center text-brand-green">
                  <Monitor className="w-7 h-7" />
                </div>

                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Install on Your Computer
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 leading-relaxed">
                    Install the <strong>HomeFit Patient Hub</strong> directly to your Windows or Mac desktop for 1-click access:
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl text-xs text-slate-700 dark:text-slate-300 text-left space-y-2.5 font-semibold">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-brand-green text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">1</span>
                    <span>Look for the <strong>Install App icon (💻 or ➕)</strong> in your browser&apos;s address bar at the top right.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-brand-green text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">2</span>
                    <span>Click <strong>Install</strong> to add HomeFit to your Desktop &amp; Start Menu.</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <a
                    href={patientHubHref}
                    className="w-full py-2.5 rounded-full bg-brand-green hover:bg-brand-green-hover text-white text-xs font-black shadow-md cursor-pointer transition-all text-center"
                  >
                    Open Patient Hub in Browser
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowDesktopModal(false)}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </section>

      {/* Serviceable Locations Section */}
      <section id="locations" className="py-20 bg-brand-bg dark:bg-slate-950 scroll-mt-16 sm:scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">

          <div className="text-center max-w-2xl mx-auto space-y-3 reveal-on-scroll">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-homefit-green bg-homefit-green/10 px-3 py-1 rounded-full">
              <Navigation className="h-3.5 w-3.5" />
              Doorstep Coverage
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-brand-green dark:text-white">
              Serviceable Locations
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Skip the traffic — we bring 1-on-1 physiotherapy and portable rehab equipment directly to your home across Bengaluru.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Left: Interactive Area Selector (2x2 Grid) */}
            <div className="lg:col-span-7 grid grid-cols-2 gap-2.5 sm:gap-3 reveal-stagger">
              {SERVICEABLE_LOCATIONS.map((loc) => {
                const isSelected = loc.name === selectedLocation;
                return (
                  <button
                    key={loc.name}
                    type="button"
                    onClick={() => setSelectedLocation(loc.name)}
                    className={`flex min-h-[56px] sm:min-h-[60px] items-center justify-between gap-2 sm:gap-3 rounded-2xl border px-3 py-2.5 sm:px-4 sm:py-3.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-brand-green bg-brand-green text-white shadow-md dark:border-homefit-green dark:bg-brand-green"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-homefit-green/60 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-homefit-green text-white">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-xs sm:text-base truncate">
                          {loc.name}
                        </p>
                        <p
                          className={`text-[10px] sm:text-[11px] truncate ${
                            isSelected ? "text-slate-200" : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          Home Visits Available
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`hidden sm:block h-4 w-4 shrink-0 ${
                        isSelected ? "text-homefit-green" : "text-slate-400"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right: Selected Locality Dispatch Card */}
            <div className="lg:col-span-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6 reveal-right">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-homefit-green">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Active Home-Visit Zone
                  </span>
                  <h3 className="text-2xl font-black text-brand-green dark:text-white">
                    {activeLocation.name}
                  </h3>
                </div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-homefit-green/12 text-homefit-green">
                  <Navigation className="h-5 w-5" />
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-brand-green dark:text-homefit-green mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wide">
                      Coverage Around {activeLocation.name}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                      {activeLocation.landmarks}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-brand-green dark:text-homefit-green mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wide">
                      Visit Timings
                    </p>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                      {activeLocation.timing}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-brand-green dark:text-homefit-green mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wide">
                      Direct Inquiries
                    </p>
                    <a
                      href="mailto:roysourav5654@gmail.com"
                      className="text-slate-600 dark:text-slate-300 hover:text-homefit-green transition-colors mt-0.5 block"
                    >
                      roysourav5654@gmail.com
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <Link
                  href={`/book?area=${encodeURIComponent(activeLocation.name)}`}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#4f8a0f] hover:bg-[#3f710a] px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-md transition-colors"
                >
                  <CalendarCheck className="h-4.5 w-4.5" />
                  Book Home Visit in {activeLocation.name}
                </Link>
                <Link
                  href={`/areas/${activeLocation.name.toLowerCase()}`}
                  className="flex items-center justify-center gap-1 text-xs font-bold text-brand-green hover:text-[#4f8a0f] transition-colors py-1"
                >
                  <span>Home Physiotherapy Details in {activeLocation.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

          </div>

          {/* Clean SEO internal links for all 6 local area landing pages */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {SERVICEABLE_LOCATIONS.map((loc) => (
              <Link
                key={`area-link-${loc.name}`}
                href={`/areas/${loc.name.toLowerCase()}`}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-green hover:text-brand-green transition-colors"
              >
                {loc.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Banner / CTA */}
      <section className="bg-brand-green py-16 text-white text-center relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full blur-2xl" />

        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6 relative z-10 reveal-on-scroll">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to feel like yourself again?
          </h2>
          <p className="text-lg text-teal-50 max-w-2xl mx-auto">
            Take the first step toward pain-free movement. Book your initial consultation today at our convenient location.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            {clinicConfig.enablePublicBooking !== false ? (
              <Link
                href="/book"
                className="inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-base font-bold text-brand-charcoal shadow-lg hover:bg-slate-50 transition-all hover:scale-105 active:scale-95"
              >
                Book Online Now
              </Link>
            ) : (
              <a href="tel:+918971462949" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-base font-bold text-brand-charcoal shadow-lg hover:bg-slate-50 transition-all hover:scale-105 active:scale-95"><Phone className="h-5 w-5 text-brand-green" />Call Clinic</a>
            )}
            <Link
              href="/locate-us"
              className="inline-flex items-center justify-center rounded-full border border-white/30 bg-transparent px-8 py-4 text-base font-semibold text-white hover:bg-white/10 transition-all active:scale-95"
            >
              Locate Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
