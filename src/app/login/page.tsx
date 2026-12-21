"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
  signInWithCustomToken,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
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
  ShieldCheck,
  UserCheck,
  KeyRound,
  CheckCircle2,
  AlertCircle,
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

type AuthMethod = "password" | "otp";

export default function Login() {
  const router = useRouter();

  // Saved Profiles State
  const [savedProfiles, setSavedProfiles] = useState<SavedStaffProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<SavedStaffProfile | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showDirectForm, setShowDirectForm] = useState(false);

  // Shared Login Mode & Fields
  const [authMethod, setAuthMethod] = useState<AuthMethod>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Email OTP Login State
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSending, setOtpSending] = useState(false);
  const [otpInfo, setOtpInfo] = useState("");

  // Forgot Password Modal State (Email OTP)
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<"email" | "verify" | "done">("email");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState("");

  const passwordInputRef = useRef<HTMLInputElement>(null);
  const otpInputRef = useRef<HTMLInputElement>(null);

  // Initial Load: Check session & load saved staff profiles
  useEffect(() => {
    const userJson = localStorage.getItem("gpc_user");
    if (userJson) {
      router.replace("/dashboard");
      return;
    }

    try {
      const stored = localStorage.getItem("gpc_saved_staff_profiles");
      if (stored) {
        const parsed: SavedStaffProfile[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsed.sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0));
          setSavedProfiles(parsed);
        }
      }
    } catch (e) {
      console.warn("Could not read saved profiles:", e);
    }
  }, [router]);

  useEffect(() => {
    if (selectedProfile && authMethod === "password" && passwordInputRef.current) {
      setTimeout(() => passwordInputRef.current?.focus(), 80);
    }
  }, [selectedProfile, authMethod]);

  useEffect(() => {
    if (otpSent && otpInputRef.current) {
      setTimeout(() => otpInputRef.current?.focus(), 80);
    }
  }, [otpSent]);

  const persistStaffProfile = (profileData: { email: string; name: string; role: string }) => {
    try {
      const emailLower = profileData.email.trim().toLowerCase();
      const existing = [...savedProfiles];
      const index = existing.findIndex((p) => p.email.toLowerCase() === emailLower);

      const colorIndex = Math.max(0, existing.length + index) % AVATAR_GRADIENTS.length;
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

  const resetOtpState = () => {
    setOtpSent(false);
    setOtpCode("");
    setOtpInfo("");
    setError("");
  };

  const handleMethodSwitch = (method: AuthMethod) => {
    setAuthMethod(method);
    setError("");
    if (method === "password") {
      setOtpInfo("");
    }
  };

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

  const handleSelectProfile = (profile: SavedStaffProfile) => {
    if (isEditMode) return;
    setSelectedProfile(profile);
    setEmail(profile.email);
    setPassword("");
    setAuthMethod("password");
    resetOtpState();
  };

  const handleBackToProfiles = () => {
    setSelectedProfile(null);
    setShowDirectForm(false);
    setPassword("");
    setAuthMethod("password");
    resetOtpState();
  };

  const completeSession = (session: { uid: string; email: string; role: string; name: string }) => {
    localStorage.setItem("gpc_user", JSON.stringify(session));
    document.cookie = `gpc_session=${session.role}; path=/`;
    persistStaffProfile({
      email: session.email,
      name: session.name,
      role: session.role,
    });
    router.replace("/dashboard");
  };

  const isDefaultAdminEmail = (targetEmail: string) =>
    targetEmail === "souravroyphysio@gmail.com" ||
    targetEmail === "roysourav5654@gmail.com" ||
    targetEmail === "rameshdarisi01@gmail.com";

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

    completeSession({
      uid: fbUser.uid,
      email: data.profile?.email || fbUser.email || targetEmail,
      role: data.profile?.role || "admin",
      name: data.profile?.name || "Admin",
    });
  };

  // Password Login
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const targetEmail = (selectedProfile ? selectedProfile.email : email).trim().toLowerCase();

    try {
      const userCredential = await signInWithEmailAndPassword(auth, targetEmail, password);
      const fbUser = userCredential.user;

      const userDocRef = doc(db, "users", fbUser.uid);
      const userSnap = await getDoc(userDocRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();
        completeSession({
          uid: fbUser.uid,
          email: fbUser.email || targetEmail,
          role: (userData.role as any) || "receptionist",
          name: userData.name || (selectedProfile ? selectedProfile.name : "Staff Member"),
        });
      } else if (isDefaultAdminEmail(targetEmail)) {
        await bootstrapAdminDoc(fbUser, targetEmail);
      } else {
        setError("Access denied. Staff profile not found.");
        setLoading(false);
      }
    } catch (err: any) {
      if (isDefaultAdminEmail(targetEmail) && password === "def12345") {
        try {
          const cred = await createUserWithEmailAndPassword(auth, targetEmail, password);
          await bootstrapAdminDoc(cred.user, targetEmail);
          return;
        } catch (createErr) {
          console.error("Auto bootstrap failed:", createErr);
        }
      }

      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password"
      ) {
        setError("Invalid email or password.");
      } else {
        setError(err.message || "Sign-in failed. Try again.");
      }
      setLoading(false);
    }
  };

  // Send Email OTP (Login)
  const handleSendLoginOtp = async () => {
    const targetEmail = (selectedProfile ? selectedProfile.email : email).trim().toLowerCase();
    if (!targetEmail || !targetEmail.includes("@")) {
      setError("Enter a valid staff email address.");
      return;
    }

    setOtpSending(true);
    setError("");
    setOtpInfo("");

    try {
      const res = await fetch("/api/auth/email-otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, purpose: "login" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Could not send code.");
        return;
      }

      setOtpSent(true);
      setOtpCode("");
      setOtpInfo(`Code sent to ${targetEmail}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setOtpSending(false);
    }
  };

  // Verify Email OTP (Login)
  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmail = (selectedProfile ? selectedProfile.email : email).trim().toLowerCase();
    const cleanOtp = otpCode.replace(/\D/g, "").trim();

    if (cleanOtp.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/email-otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, otp: cleanOtp }),
      });
      const data = await res.json();

      if (!res.ok || !data.success || !data.customToken) {
        setError(data.error || "Invalid code.");
        setLoading(false);
        return;
      }

      const cred = await signInWithCustomToken(auth, data.customToken);
      const userDocRef = doc(db, "users", cred.user.uid);
      const userSnap = await getDoc(userDocRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();
        completeSession({
          uid: cred.user.uid,
          email: data.user?.email || targetEmail,
          role: userData.role || data.user?.role || "receptionist",
          name: userData.name || data.user?.name || "Staff Member",
        });
      } else if (isDefaultAdminEmail(targetEmail)) {
        await bootstrapAdminDoc(cred.user, targetEmail);
      } else {
        completeSession({
          uid: cred.user.uid,
          email: data.user?.email || targetEmail,
          role: data.user?.role || "receptionist",
          name: data.user?.name || "Staff Member",
        });
      }
    } catch (err: any) {
      setError(err.message || "Verification failed.");
      setLoading(false);
    }
  };

  // Forgot Password Handlers
  const handleOpenForgotPassword = (prefillEmail?: string) => {
    const target = (prefillEmail || (selectedProfile ? selectedProfile.email : email) || "").trim();
    setForgotEmail(target);
    setForgotOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setForgotError("");
    setForgotStep("email");
    setIsForgotModalOpen(true);
  };

  const handleSendResetOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const target = forgotEmail.trim().toLowerCase();
    if (!target || !target.includes("@")) {
      setForgotError("Enter your registered staff email.");
      return;
    }

    setForgotLoading(true);
    setForgotError("");

    try {
      const res = await fetch("/api/auth/email-otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: target, purpose: "reset" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setForgotError(data.error || "Could not send OTP.");
        return;
      }
      setForgotStep("verify");
    } catch {
      setForgotError("Network error. Try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError("");

    const cleanOtp = forgotOtp.replace(/\D/g, "").trim();
    if (cleanOtp.length !== 6) {
      setForgotError("Enter the 6-digit OTP.");
      return;
    }
    if (newPassword.length < 6) {
      setForgotError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setForgotError("Passwords do not match.");
      return;
    }

    setForgotLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail.trim().toLowerCase(),
          otp: cleanOtp,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setForgotError(data.error || "Reset failed. Check your OTP.");
        return;
      }

      setPassword(newPassword);
      setForgotStep("done");
    } catch {
      setForgotError("Network error. Try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const showProfilePicker = savedProfiles.length > 0 && !selectedProfile && !showDirectForm;

  // Reusable Segmented Toggle: Password | Email OTP
  const renderMethodToggle = () => (
    <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 border border-slate-200/80">
      <button
        type="button"
        onClick={() => handleMethodSwitch("password")}
        className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
          authMethod === "password"
            ? "bg-white text-brand-green shadow-xs"
            : "text-slate-500 hover:text-slate-700"
        }`}
      >
        Password
      </button>
      <button
        type="button"
        onClick={() => handleMethodSwitch("otp")}
        className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
          authMethod === "otp"
            ? "bg-white text-brand-green shadow-xs"
            : "text-slate-500 hover:text-slate-700"
        }`}
      >
        Email OTP
      </button>
    </div>
  );

  // Reusable Auth Fields for both Selected Profile & Direct Login
  const renderAuthFields = (isEmailLocked: boolean, activeEmail: string) => (
    <div className="space-y-4">
      {renderMethodToggle()}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-2xl flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {otpInfo && authMethod === "otp" && !error && (
        <div className="p-3 bg-[#f2f9e8] border border-[#cde4aa] text-[#365f0a] text-xs font-semibold rounded-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#4f8a0f]" />
          <span className="truncate">{otpInfo}</span>
        </div>
      )}

      {authMethod === "password" ? (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {!isEmailLocked && (
            <div>
              <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-green" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@homefitphysio.com"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-xs font-semibold outline-none focus:border-brand-green transition-colors text-slate-900"
                />
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={() => handleOpenForgotPassword(activeEmail)}
                className="text-[11px] font-semibold text-brand-green hover:underline cursor-pointer"
              >
                Forgot password?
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
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-10 py-3 text-xs font-semibold outline-none focus:border-brand-green transition-colors text-slate-900"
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
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-green hover:bg-brand-green-hover text-white py-3 text-xs font-bold shadow-sm transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyLoginOtp} className="space-y-4">
          {!isEmailLocked && (
            <div>
              <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-green" />
                <input
                  type="email"
                  required
                  disabled={otpSent}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@homefitphysio.com"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-xs font-semibold outline-none focus:border-brand-green transition-colors text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
                />
              </div>
            </div>
          )}

          {!otpSent ? (
            <button
              type="button"
              onClick={handleSendLoginOtp}
              disabled={otpSending}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4f8a0f] hover:bg-[#42750c] text-white py-3 text-xs font-bold shadow-sm transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {otpSending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <span>Send OTP</span>
              )}
            </button>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                    6-Digit OTP
                  </label>
                  <button
                    type="button"
                    disabled={otpSending}
                    onClick={handleSendLoginOtp}
                    className="text-[11px] font-semibold text-brand-green hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {otpSending ? "Sending..." : "Resend"}
                  </button>
                </div>
                <input
                  ref={otpInputRef}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="••••••"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-base font-mono font-bold tracking-[0.4em] text-brand-green outline-none focus:border-brand-green transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-green hover:bg-brand-green-hover text-white py-3 text-xs font-bold shadow-sm transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify &amp; Sign In</span>
                )}
              </button>

              {!isEmailLocked && (
                <button
                  type="button"
                  onClick={resetOtpState}
                  className="w-full text-center text-[11px] font-semibold text-slate-500 hover:text-brand-green cursor-pointer"
                >
                  Change email
                </button>
              )}
            </>
          )}
        </form>
      )}
    </div>
  );

  return (
    <div className="flex flex-1 flex-col items-center justify-center min-h-[92vh] px-4 py-10 sm:px-6 lg:px-8 bg-brand-bg text-slate-900 relative overflow-hidden select-none">
      {/* Ambient Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-green/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-homefit-green/8 rounded-full blur-3xl" />
      </div>

      {/* Top Left Brand */}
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

      {/* Top Right Edit Button (Profile Picker) */}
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

      {/* ================================================================= */}
      {/* VIEW 1: SAVED PROFILES PICKER                                     */}
      {/* ================================================================= */}
      {showProfilePicker && (
        <div className="w-full max-w-4xl mx-auto text-center z-10 space-y-10 animate-fade-in px-4">
          <div className="pt-8 sm:pt-4">
            <h1
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-green"
            >
              Staff Login
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1.5">
              Pick your profile to sign in
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            {savedProfiles.map((prof) => (
              <div
                key={prof.email}
                onClick={() => handleSelectProfile(prof)}
                className="group flex flex-col items-center cursor-pointer transition-all duration-200 relative"
              >
                {isEditMode && (
                  <button
                    type="button"
                    onClick={(e) => handleDeleteProfile(e, prof.email)}
                    className="absolute -top-1.5 -right-1.5 z-30 w-7 h-7 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg border-2 border-white"
                    title={`Remove ${prof.name}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                <div
                  className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-brand-green to-homefit-green p-1 shadow-md transition-transform duration-200 ${
                    isEditMode ? "animate-pulse" : "group-hover:scale-105 group-active:scale-95"
                  }`}
                >
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center border-2 border-white">
                    <span className="text-3xl sm:text-4xl select-none">
                      {prof.avatarEmoji || "🩺"}
                    </span>
                  </div>
                </div>

                <span className="mt-3 text-sm sm:text-base font-bold text-slate-800 group-hover:text-brand-green transition-colors truncate max-w-[120px]">
                  {prof.name}
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-homefit-green mt-0.5">
                  {prof.role}
                </span>
              </div>
            ))}

            {/* Add Account Tile */}
            <div
              onClick={() => {
                setShowDirectForm(true);
                setEmail("");
                setPassword("");
                setAuthMethod("password");
                resetOtpState();
              }}
              className="group flex flex-col items-center cursor-pointer transition-all duration-200"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-dashed border-slate-300 group-hover:border-brand-green bg-white group-hover:bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-brand-green group-hover:scale-105 transition-all duration-200">
                <Plus className="w-8 h-8" />
              </div>
              <span className="mt-3 text-sm sm:text-base font-bold text-slate-600 group-hover:text-brand-green transition-colors">
                Add Staff
              </span>
              <span className="text-[10px] font-semibold text-slate-400 mt-0.5">
                Other account
              </span>
            </div>
          </div>

          <div className="pt-4 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => handleOpenForgotPassword()}
              className="text-xs text-slate-500 hover:text-brand-green font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-brand-green" />
              <span>Forgot password?</span>
            </button>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[10px] text-slate-500 font-semibold shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-homefit-green" />
              HomeFit Staff Portal
            </span>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 2: SELECTED PROFILE SIGN-IN (PASSWORD OR EMAIL OTP)          */}
      {/* ================================================================= */}
      {selectedProfile && (
        <div className="w-full max-w-sm mx-auto z-10 animate-fade-in px-2">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-green to-homefit-green" />
            <div className="p-7 sm:p-8 space-y-5">
              <button
                type="button"
                onClick={handleBackToProfiles}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-green hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <div className="text-center space-y-2">
                <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-tr from-brand-green to-homefit-green p-0.5 shadow-sm">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-2xl">
                    {selectedProfile.avatarEmoji || "🩺"}
                  </div>
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {selectedProfile.name}
                  </h2>
                  <p className="text-[11px] font-medium text-slate-500 truncate">
                    {selectedProfile.email}
                  </p>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-green/10 text-[10px] font-bold uppercase tracking-wider text-brand-green mt-1.5">
                    <UserCheck className="w-3 h-3" />
                    {selectedProfile.role}
                  </span>
                </div>
              </div>

              {renderAuthFields(true, selectedProfile.email)}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 3: DIRECT STAFF LOGIN (PASSWORD OR EMAIL OTP)                */}
      {/* ================================================================= */}
      {(showDirectForm || savedProfiles.length === 0) && !selectedProfile && (
        <div className="w-full max-w-sm mx-auto z-10 animate-fade-in px-2">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-green to-homefit-green" />
            <div className="p-7 sm:p-8 space-y-5">
              {savedProfiles.length > 0 && (
                <button
                  type="button"
                  onClick={handleBackToProfiles}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-green hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              )}

              <div className="text-center flex flex-col items-center space-y-2">
                <img
                  src="/images/homefit_logo.png"
                  alt="HomeFit Physiotherapy"
                  className="h-12 w-12 object-contain"
                />
                <div>
                  <h1
                    style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
                    className="text-lg font-bold tracking-tight whitespace-nowrap"
                  >
                    <span className="text-brand-green">HOME</span>
                    <span className="text-homefit-green">FIT</span>{" "}
                    <span className="text-brand-green">PHYSIOTHERAPY</span>
                  </h1>
                  <p className="text-[10px] text-homefit-green font-extrabold uppercase tracking-[0.2em] mt-0.5">
                    Staff Portal
                  </p>
                </div>
              </div>

              {renderAuthFields(false, email)}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* FORGOT PASSWORD MODAL (BREVO EMAIL OTP)                           */}
      {/* ================================================================= */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden max-w-sm w-full shadow-2xl relative">
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-green to-homefit-green" />
            <div className="p-6 sm:p-7 space-y-4 relative">
              <button
                type="button"
                onClick={() => setIsForgotModalOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3 pr-6">
                <div className="h-10 w-10 rounded-2xl bg-brand-green/10 flex items-center justify-center text-brand-green shrink-0">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Reset Password</h3>
                  <p className="text-xs text-slate-500">Verify via Email OTP</p>
                </div>
              </div>

              {forgotStep === "done" ? (
                <div className="space-y-4 py-2 text-center">
                  <div className="mx-auto w-12 h-12 rounded-2xl bg-[#f2f9e8] flex items-center justify-center text-[#4f8a0f]">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">Password Updated</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      You can now sign in with your new password.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsForgotModalOpen(false)}
                    className="w-full py-2.5 rounded-full bg-brand-green hover:bg-brand-green-hover text-white font-bold text-xs shadow-sm cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : forgotStep === "email" ? (
                <form onSubmit={handleSendResetOtp} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                      Staff Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 h-4 w-4 text-brand-green" />
                      <input
                        type="email"
                        required
                        autoFocus
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="name@homefitphysio.com"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-brand-green"
                      />
                    </div>
                  </div>

                  {forgotError && (
                    <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{forgotError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-green hover:bg-brand-green-hover text-white py-3 text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <span>Send OTP</span>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPasswordSubmit} className="space-y-3.5">
                  <div className="p-2.5 rounded-xl bg-[#f2f9e8] border border-[#cde4aa] text-[11px] font-semibold text-[#365f0a] flex items-center justify-between gap-2">
                    <span className="truncate">Sent to {forgotEmail}</span>
                    <button
                      type="button"
                      disabled={forgotLoading}
                      onClick={() => handleSendResetOtp()}
                      className="text-brand-green font-bold hover:underline shrink-0 cursor-pointer"
                    >
                      Resend
                    </button>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      6-Digit OTP
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoFocus
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="••••••"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-center text-sm font-mono font-bold tracking-[0.4em] text-brand-green outline-none focus:border-brand-green"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3 h-4 w-4 text-brand-green" />
                      <input
                        type={showNewPassword ? "text" : "password"}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-10 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-brand-green"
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

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3 h-4 w-4 text-brand-green" />
                      <input
                        type={showNewPassword ? "text" : "password"}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-brand-green"
                      />
                    </div>
                  </div>

                  {forgotError && (
                    <div className="p-2.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{forgotError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-green hover:bg-brand-green-hover text-white py-3 text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <span>Reset Password</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
