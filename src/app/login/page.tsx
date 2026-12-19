"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  Loader2, 
  Plus, 
  Edit3, 
  Check, 
  X, 
  ArrowLeft, 
  Sparkles,
  ShieldCheck,
  UserCheck,
  Smartphone,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Info
} from "lucide-react";

interface SavedStaffProfile {
  email: string;
  name: string;
  role: string;
  avatarBg: string;
  avatarEmoji?: string;
  lastLoginAt: number;
}

const AVATAR_GRADIENTS = [
  "from-sky-500 via-blue-600 to-indigo-600",
  "from-fuchsia-500 via-pink-600 to-rose-600",
  "from-emerald-400 via-teal-600 to-cyan-700",
  "from-amber-400 via-orange-500 to-red-600",
  "from-violet-500 via-purple-600 to-indigo-800",
];

export default function Login() {
  const router = useRouter();

  // Saved Profiles State (Hotstar / Multi-Account Switcher)
  const [savedProfiles, setSavedProfiles] = useState<SavedStaffProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<SavedStaffProfile | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showDirectForm, setShowDirectForm] = useState(false);

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Forgot Password Modal State (Authenticator TOTP)
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [notConfigured, setNotConfigured] = useState(false);

  const passwordInputRef = useRef<HTMLInputElement>(null);

  // 1. Initial Load: Check session & load saved staff profiles
  useEffect(() => {
    // If active session exists, go straight to dashboard
    const userJson = localStorage.getItem("gpc_user");
    if (userJson) {
      router.replace("/dashboard");
      return;
    }

    // Load saved staff profiles from localStorage
    try {
      const stored = localStorage.getItem("gpc_saved_staff_profiles");
      if (stored) {
        const parsed: SavedStaffProfile[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Sort by most recently logged in
          parsed.sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0));
          setSavedProfiles(parsed);
        }
      }
    } catch (e) {
      console.warn("Could not read saved profiles:", e);
    }
  }, [router]);

  // Focus password input whenever a profile is selected
  useEffect(() => {
    if (selectedProfile && passwordInputRef.current) {
      setTimeout(() => {
        passwordInputRef.current?.focus();
      }, 100);
    }
  }, [selectedProfile]);

  // Save/Upsert Profile to Local Storage
  const persistStaffProfile = (profileData: { email: string; name: string; role: string }) => {
    try {
      const emailLower = profileData.email.trim().toLowerCase();
      const existing = [...savedProfiles];
      const index = existing.findIndex((p) => p.email.toLowerCase() === emailLower);

      const colorIndex = (existing.length + index) % AVATAR_GRADIENTS.length;
      const avatarColor = existing[index]?.avatarBg || AVATAR_GRADIENTS[colorIndex];

      const updatedProfile: SavedStaffProfile = {
        email: emailLower,
        name: profileData.name || "Staff Member",
        role: profileData.role || "staff",
        avatarBg: avatarColor,
        avatarEmoji: profileData.role === "admin" ? "👨‍⚕️" : "🩺",
        lastLoginAt: Date.now(),
      };

      if (index >= 0) {
        existing[index] = { ...existing[index], ...updatedProfile };
      } else {
        existing.unshift(updatedProfile);
      }

      setSavedProfiles(existing);
      localStorage.setItem("gpc_saved_staff_profiles", JSON.stringify(existing));
    } catch (err) {
      console.warn("Failed to persist staff profile:", err);
    }
  };

  // Remove saved profile from switcher (Hotstar Edit Mode)
  const handleDeleteProfile = (e: React.MouseEvent, profileEmail: string) => {
    e.stopPropagation();
    const filtered = savedProfiles.filter((p) => p.email !== profileEmail);
    setSavedProfiles(filtered);
    localStorage.setItem("gpc_saved_staff_profiles", JSON.stringify(filtered));
    if (filtered.length === 0) {
      setIsEditMode(false);
      setShowDirectForm(true);
    }
  };

  // Handle Profile Selection
  const handleSelectProfile = (profile: SavedStaffProfile) => {
    if (isEditMode) return;
    setSelectedProfile(profile);
    setEmail(profile.email);
    setPassword("");
    setError("");
  };

  // Back to Profiles Screen
  const handleBackToProfiles = () => {
    setSelectedProfile(null);
    setShowDirectForm(false);
    setError("");
    setPassword("");
  };

  // Open Forgot Password Modal
  const handleOpenForgotPassword = (prefillEmail?: string) => {
    const target = (prefillEmail || (selectedProfile ? selectedProfile.email : email) || "").trim();
    setForgotEmail(target);
    setTotpCode("");
    setNewPassword("");
    setConfirmPassword("");
    setForgotError("");
    setForgotSuccess(false);
    setNotConfigured(false);
    setIsForgotModalOpen(true);
  };

  // Submit Password Reset via Google / Microsoft Authenticator TOTP
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError("");
    setNotConfigured(false);

    if (!forgotEmail.trim()) {
      setForgotError("Please enter your registered staff email address.");
      return;
    }

    const cleanCode = totpCode.replace(/[\s-]/g, "").trim();
    if (cleanCode.length !== 6 || !/^\d{6}$/.test(cleanCode)) {
      setForgotError("Please enter the complete 6-digit code from your Authenticator app.");
      return;
    }

    if (newPassword.length < 6) {
      setForgotError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setForgotError("The new passwords do not match. Please re-enter.");
      return;
    }

    setForgotLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          totpCode: cleanCode,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.notConfigured) {
          setNotConfigured(true);
        }
        setForgotError(data.error || "Failed to reset password. Please check your code.");
        setForgotLoading(false);
        return;
      }

      setForgotSuccess(true);
      setForgotLoading(false);
      // Pre-fill login password with the new password
      setPassword(newPassword);
    } catch (err: any) {
      setForgotError(err.message || "Network error. Please try again.");
      setForgotLoading(false);
    }
  };

  const isDefaultAdminEmail = (targetEmail: string) =>
    targetEmail === "souravroyphysio@gmail.com" || targetEmail === "rameshdarisi01@gmail.com";

  const bootstrapAdminDoc = async (
    fbUser: { uid: string; email: string | null; getIdToken: () => Promise<string> },
    targetEmail: string
  ) => {
    const idToken = await fbUser.getIdToken();
    const res = await fetch("/api/auth/bootstrap-admin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to initialize admin profile.");
    }

    const profile = {
      uid: fbUser.uid,
      email: data.profile?.email || fbUser.email || targetEmail,
      role: data.profile?.role || "admin",
      name: data.profile?.name || "Admin",
    };

    localStorage.setItem("gpc_user", JSON.stringify(profile));
    document.cookie = `gpc_session=${profile.role}; path=/`;

    persistStaffProfile({
      email: profile.email,
      name: profile.name,
      role: profile.role,
    });

    router.replace("/dashboard");
  };

  // Submit Login (Handles both profile selection and direct staff login)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const targetEmail = (selectedProfile ? selectedProfile.email : email).trim().toLowerCase();

    try {
      // 1. Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(auth, targetEmail, password);
      const fbUser = userCredential.user;

      // 2. Fetch User Record
      const userDocRef = doc(db, "users", fbUser.uid);
      const userSnap = await getDoc(userDocRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();
        const userSession = {
          uid: fbUser.uid,
          email: fbUser.email || targetEmail,
          role: (userData.role as any) || "receptionist",
          name: userData.name || (selectedProfile ? selectedProfile.name : "Staff Member"),
        };

        // Persist session
        localStorage.setItem("gpc_user", JSON.stringify(userSession));
        document.cookie = `gpc_session=${userSession.role}; path=/`;

        // Automatically save profile to multi-profile switcher
        persistStaffProfile({
          email: userSession.email,
          name: userSession.name,
          role: userSession.role,
        });

        router.replace("/dashboard");
      } else if (isDefaultAdminEmail(targetEmail)) {
        await bootstrapAdminDoc(fbUser, targetEmail);
        return;
      } else {
        setError("Access Denied. Your profile was not found in the staff database.");
        setLoading(false);
      }
    } catch (err: any) {
      console.warn("Login attempt failed. Checking bootstrap rules...", err.code);

      // 3. Fallback Bootstrapping for HomeFit Physiotherapy Admin Accounts
      if (isDefaultAdminEmail(targetEmail) && password === "def12345") {
        try {
          const cred = await createUserWithEmailAndPassword(auth, targetEmail, password);
          await bootstrapAdminDoc(cred.user, targetEmail);
          return;
        } catch (createErr: any) {
          console.error("Auto bootstrap registration failed:", createErr);
        }
      }

      if (err.code === "auth/invalid-credential" || err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        setError("Invalid password. Please check your credentials and try again.");
      } else {
        setError(err.message || "An unexpected sign-in error occurred.");
      }
      setLoading(false);
    }
  };

  // Determine whether to show the Hotstar "Who's Logging In?" screen
  const showProfilePicker = savedProfiles.length > 0 && !selectedProfile && !showDirectForm;

  return (
    <div className="flex flex-1 flex-col items-center justify-center min-h-[92vh] px-4 py-10 sm:px-6 lg:px-8 bg-brand-bg text-slate-900 relative overflow-hidden select-none">
      
      {/* Background Ambient Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-green/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-homefit-green/8 rounded-full blur-3xl" />
      </div>

      {/* Top Left Clinic Brand */}
      <div className="absolute top-6 left-6 sm:top-8 sm:left-10 flex items-center gap-2.5 z-20">
        <img
          src="/images/homefit_logo.png"
          alt="HomeFit Physiotherapy"
          className="h-9 w-9 object-contain drop-shadow-sm"
        />
        <span
          style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
          className="text-xs sm:text-sm font-bold tracking-tight hidden sm:inline whitespace-nowrap"
        >
          <span className="text-brand-green">HOME</span>
          <span className="text-homefit-green">FIT</span>{" "}
          <span className="text-brand-green">PHYSIOTHERAPY</span>
        </span>
      </div>

      {/* Top Right "Edit" Button */}
      {showProfilePicker && (
        <div className="absolute top-6 right-6 sm:top-8 sm:right-10 z-20">
          <button
            type="button"
            onClick={() => setIsEditMode(!isEditMode)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs ${
              isEditMode
                ? "bg-[#4f8a0f] text-white ring-2 ring-[#4f8a0f]/30"
                : "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200"
            }`}
          >
            {isEditMode ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Done</span>
              </>
            ) : (
              <>
                <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                <span>Edit</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SCENARIO 1: "WHO'S LOGGING IN?" PROFILE SELECTION GRID                    */}
      {/* ========================================================================= */}
      {showProfilePicker && (
        <div className="w-full max-w-4xl mx-auto text-center z-10 space-y-10 animate-fade-in px-4">
          
          {/* Header Row */}
          <div className="flex flex-col items-center justify-center pt-8 sm:pt-4">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-brand-green">
              Who&apos;s logging in?
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold mt-2 max-w-md mx-auto leading-relaxed">
              Select your staff profile to enter your password and access records.
            </p>
          </div>

          {/* Profile Tiles Row */}
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 pt-4">
            {savedProfiles.map((prof) => (
              <div
                key={prof.email}
                onClick={() => handleSelectProfile(prof)}
                className="group flex flex-col items-center cursor-pointer transition-all duration-300 relative focus:outline-none"
              >
                {/* Delete Badge in Edit Mode */}
                {isEditMode && (
                  <button
                    type="button"
                    onClick={(e) => handleDeleteProfile(e, prof.email)}
                    className="absolute -top-1.5 -right-1.5 z-30 w-7 h-7 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg border-2 border-white animate-bounce"
                    title={`Remove ${prof.name} shortcut`}
                  >
                    <X className="w-4 h-4 font-black" />
                  </button>
                )}

                {/* Circular Avatar */}
                <div
                  className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-brand-green to-homefit-green p-1 shadow-md transition-transform duration-300 ${
                    isEditMode ? "animate-pulse" : "group-hover:scale-105 group-hover:shadow-lg group-active:scale-95"
                  }`}
                >
                  <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center text-slate-900 relative overflow-hidden border-2 border-white">
                    <span className="text-3xl sm:text-4xl select-none">
                      {prof.avatarEmoji || "🩺"}
                    </span>
                  </div>
                </div>

                {/* Profile Name & Role */}
                <span className="mt-3.5 text-sm sm:text-base font-bold text-slate-800 group-hover:text-brand-green transition-colors truncate max-w-[120px]">
                  {prof.name}
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-homefit-green mt-0.5">
                  {prof.role}
                </span>
              </div>
            ))}

            {/* "+ Add" Staff Profile Tile */}
            <div
              onClick={() => {
                setShowDirectForm(true);
                setEmail("");
                setPassword("");
                setError("");
              }}
              className="group flex flex-col items-center cursor-pointer transition-all duration-300"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-dashed border-slate-300 group-hover:border-brand-green bg-white group-hover:bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-brand-green group-hover:scale-105 shadow-xs transition-all duration-300 group-active:scale-95">
                <Plus className="w-8 h-8 sm:w-10 sm:h-10" />
              </div>
              <span className="mt-3.5 text-sm sm:text-base font-bold text-slate-600 group-hover:text-brand-green transition-colors">
                Add Staff
              </span>
              <span className="text-[10px] font-semibold text-slate-400 mt-0.5">
                New Login
              </span>
            </div>
          </div>

          {/* Footer Assistance & Forgot Password */}
          <div className="pt-6 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => handleOpenForgotPassword()}
              className="text-xs text-slate-500 hover:text-brand-green transition-colors font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-brand-green" />
              <span>Forgot Password? Reset via Authenticator</span>
            </button>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[10px] text-slate-500 font-semibold shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-homefit-green" />
              Protected by HomeFit Clinical Security
            </span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SCENARIO 2: PASSWORD PROMPT FOR SELECTED PROFILE                          */}
      {/* ========================================================================= */}
      {selectedProfile && (
        <div className="w-full max-w-md mx-auto z-10 animate-fade-in px-4">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden relative">
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-green to-homefit-green" />
            <div className="p-8 sm:p-10 space-y-6">
            
            {/* Back Button */}
            <button
              type="button"
              onClick={handleBackToProfiles}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-green hover:text-brand-green-hover hover:underline transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to profiles</span>
            </button>

            {/* Profile Avatar Header */}
            <div className="text-center space-y-3 pt-2">
              <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-tr from-brand-green to-homefit-green p-1 shadow-md">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-3xl">
                  {selectedProfile.avatarEmoji || "🩺"}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-black text-slate-900">
                  {selectedProfile.name}
                </h2>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-green/10 border border-brand-green/20 text-[10px] font-black uppercase tracking-wider text-brand-green mt-1">
                  <UserCheck className="w-3 h-3" />
                  <span>{selectedProfile.role}</span>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-2xl animate-shake">
                {error}
              </div>
            )}

            {/* Password Form (Email Locked) */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-2">
                  Account Email (Locked)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    disabled
                    value={selectedProfile.email}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-100 pl-11 pr-4 py-3 text-xs font-semibold text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                    Enter Password
                  </label>
                  <button
                    type="button"
                    onClick={() => handleOpenForgotPassword(selectedProfile.email)}
                    className="text-[11px] font-semibold text-brand-green hover:text-brand-green-hover hover:underline transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-green" />
                  <input
                    ref={passwordInputRef}
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-11 py-3 text-xs font-semibold outline-none focus:border-brand-green transition-colors text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-green hover:bg-brand-green-hover text-white py-3.5 text-xs font-black shadow-md transition-all duration-200 active:scale-98 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verifying session...</span>
                  </>
                ) : (
                  <span>Unlock Workspace</span>
                )}
              </button>
            </form>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={handleBackToProfiles}
                className="text-xs text-slate-500 hover:text-brand-green transition-colors font-medium cursor-pointer"
              >
                Not {selectedProfile.name}? <span className="underline font-bold">Switch Account</span>
              </button>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SCENARIO 3: DIRECT LOGIN FORM (FIRST TIME OR "+ ADD STAFF")               */}
      {/* ========================================================================= */}
      {(showDirectForm || savedProfiles.length === 0) && !selectedProfile && (
        <div className="w-full max-w-md mx-auto z-10 animate-fade-in px-4">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden relative">
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-green to-homefit-green" />
            <div className="p-8 sm:p-10 space-y-6">
            
            {savedProfiles.length > 0 && (
              <button
                type="button"
                onClick={handleBackToProfiles}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-green hover:text-brand-green-hover hover:underline transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to profile picker</span>
              </button>
            )}

            {/* Header */}
            <div className="text-center flex flex-col items-center space-y-2">
              <img
                src="/images/homefit_logo.png"
                alt="HomeFit Physiotherapy Logo"
                className="h-14 w-14 object-contain drop-shadow-sm"
              />
              <div>
                <h1
                  style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                  className="text-lg sm:text-xl font-bold tracking-tight flex items-center justify-center whitespace-nowrap"
                >
                  <span className="text-brand-green">HOME</span>
                  <span className="text-homefit-green">FIT</span>{" "}
                  <span className="text-brand-green ml-1">PHYSIOTHERAPY</span>
                </h1>
                <p className="text-[10px] text-homefit-green font-extrabold uppercase tracking-[0.2em] mt-1">
                  Staff Management Login
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-2xl animate-shake">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-2">
                  Staff Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-green" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@homefitphysio.com"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-3 text-xs font-semibold outline-none focus:border-brand-green transition-colors text-slate-900"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => handleOpenForgotPassword(email)}
                    className="text-[11px] font-semibold text-brand-green hover:text-brand-green-hover hover:underline transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-green" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-11 py-3 text-xs font-semibold outline-none focus:border-brand-green transition-colors text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-green hover:bg-brand-green-hover text-white py-3.5 text-xs font-black shadow-md transition-all duration-200 active:scale-98 disabled:opacity-50 cursor-pointer mt-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign In &amp; Create Profile</span>
                )}
              </button>
            </form>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FORGOT PASSWORD MODAL (GOOGLE/MICROSOFT AUTHENTICATOR TOTP)              */}
      {/* ========================================================================= */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden max-w-md w-full shadow-2xl relative text-left">
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-green to-homefit-green" />
            <div className="p-6 sm:p-8 space-y-5 relative">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsForgotModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-brand-green/10 border border-brand-green/20 flex items-center justify-center text-brand-green shrink-0">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">Reset Password</h3>
                <p className="text-xs text-slate-500">Via Google/Microsoft Authenticator</p>
              </div>
            </div>

            {/* How it works guidance */}
            <div className="p-3 bg-brand-green/5 border border-brand-green/20 rounded-2xl text-[11px] text-slate-700 leading-relaxed space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-brand-green">
                <QrCode className="w-3.5 h-3.5 text-brand-green shrink-0" />
                <span>How to get your 6-digit code:</span>
              </div>
              <p className="text-[10.5px] text-slate-600 leading-normal">
                This code comes from the <strong>Google Authenticator</strong> app on your mobile phone after scanning your staff QR code (generated in <em>Dashboard → Staff Management</em>).
              </p>
            </div>

            {forgotSuccess ? (
              <div className="space-y-4 py-2 text-center">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#4f8a0f]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">Password Reset Successful!</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Your password has been securely updated. You can now unlock your portal session with your new password.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(false)}
                  className="w-full py-3 rounded-full bg-brand-green hover:bg-brand-green-hover text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  Done &amp; Back to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                {/* Account Email */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Staff Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="doctor@homefitphysio.com"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-brand-green transition-colors"
                    />
                  </div>
                </div>

                {/* 6-Digit Authenticator Code */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                      6-Digit Authenticator Code
                    </label>
                    <span className="text-[10px] text-brand-green font-medium">From Authenticator App</span>
                  </div>
                  <div className="relative">
                    <Smartphone className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-green" />
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={7}
                      required
                      autoFocus
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      placeholder="123 456"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-2.5 text-sm font-mono font-bold tracking-widest text-brand-green outline-none focus:border-brand-green transition-colors"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Open Google Authenticator, Microsoft Authenticator, or Apple Passwords and enter the current code for HomeFit Physiotherapy.
                  </p>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    New Password (Min 6 Characters)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-green" />
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-11 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-brand-green transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-green" />
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-brand-green transition-colors"
                    />
                  </div>
                </div>

                {/* Error Banner */}
                {forgotError && (
                  <div className={`p-3 rounded-2xl border text-xs font-medium ${
                    notConfigured 
                      ? "bg-amber-50 border-amber-200 text-amber-800" 
                      : "bg-red-50 border-red-200 text-red-700"
                  }`}>
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        {forgotError}
                        {notConfigured && (
                          <div className="mt-2 text-[11px] text-amber-700 bg-white/80 p-2 rounded-xl border border-amber-200">
                            <strong>Clinic Safety Net:</strong> Ask your Lead Administrator to go to <em>Dashboard → Staff Management</em>. They can reset your password immediately or provide your Authenticator QR code.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-green hover:bg-brand-green-hover text-white py-3 text-xs font-black shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {forgotLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Verifying TOTP Code...</span>
                    </>
                  ) : (
                    <span>Verify Code &amp; Reset Password</span>
                  )}
                </button>

                {/* Footnote */}
                <div className="text-center pt-1">
                  <p className="text-[11px] text-slate-500">
                    Haven&apos;t set up Authenticator yet or lost your phone?{" "}
                    <span className="text-brand-green font-semibold">Contact Clinic Admin</span> for an instant password override.
                  </p>
                </div>
              </form>
            )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
