"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { Zap, Shield, Upload, Check, AlertCircle, Trash2, ArrowRight, Clock, XCircle } from "lucide-react";
import Link from "next/link";
import { useProfile } from "@/lib/profile-context";

export default function VerificationPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const { profile, isLoaded: profileLoaded, refreshProfile, setProfile } = useProfile();
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isLoaded) return;
    if (!user) {
      router.replace("/auth/login");
      return;
    }
    if (profileLoaded) {
      if (!profile) {
        router.replace("/profile-setup");
      } else if (profile.verificationStatus === "verified") {
        router.replace("/dashboard");
      }
    }
  }, [isLoaded, user, profileLoaded, profile, router]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size should be less than 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setScreenshot(event.target?.result as string);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const generateMockScreenshot = () => {
    if (!profile) return;
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 450;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Gradient background
    const grad = ctx.createLinearGradient(0, 0, 800, 450);
    grad.addColorStop(0, "#0f0c1b");
    grad.addColorStop(1, "#05020a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 450);

    // Grid details
    ctx.strokeStyle = "rgba(124, 58, 237, 0.1)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 800; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 450);
      ctx.stroke();
    }
    for (let j = 0; j < 450; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(800, j);
      ctx.stroke();
    }

    // Header bar
    ctx.fillStyle = "rgba(124, 58, 237, 0.2)";
    ctx.fillRect(0, 0, 800, 80);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(`${profile.game.toUpperCase()} PROFILE VERIFICATION`, 40, 48);

    // Profile card area
    ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
    ctx.strokeStyle = "rgba(124, 58, 237, 0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(40, 120, 720, 280, 16);
    ctx.fill();
    ctx.stroke();

    // Data points
    ctx.fillStyle = "#a78bfa";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("IN-GAME NAME:", 80, 180);
    ctx.fillText("PLAYER UID:", 80, 250);
    ctx.fillText("VERIFICATION TYPE:", 80, 320);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px monospace";
    ctx.fillText(profile.inGameName, 80, 215);
    ctx.fillText(profile.uid, 80, 285);
    ctx.fillStyle = "#10b981";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("LIVE - SCREENSHOT CAPTURED", 80, 355);

    // Right status badge
    ctx.fillStyle = "rgba(245, 158, 11, 0.1)";
    ctx.strokeStyle = "rgba(245, 158, 11, 0.3)";
    ctx.beginPath();
    ctx.roundRect(500, 180, 200, 150, 12);
    ctx.fill();
    ctx.stroke();
    
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("ELITELOBBY SECURE", 515, 215);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("SCREENSHOT", 520, 250);
    ctx.fillText("GENERATED", 520, 280);

    const base64 = canvas.toDataURL("image/png");
    setScreenshot(base64);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!screenshot) {
      setError("Please select a screenshot file or auto-generate a mock screenshot.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user!.id,
          verificationStatus: "pending",
          verificationScreenshot: screenshot,
        }),
      });
      if (!res.ok) throw new Error("Failed to save verification status");
      // Update global profile status
      await refreshProfile();
      setLoading(false);
    } catch (err: any) {
      setError(err.message || "Failed to submit. Please try again.");
      setLoading(false);
    }
  };

  if (!isLoaded || !user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  // Render Pending Screen
  if (profile.verificationStatus === "pending") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-24 bg-[#050508] relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-600/5 rounded-full blur-[120px] pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-md text-center glass-card rounded-2xl p-8 border border-amber-500/20"
        >
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Clock className="w-8 h-8 text-amber-400 animate-pulse" />
          </div>
          <h2 className="font-display font-bold text-2xl text-white mb-2">VERIFICATION PENDING</h2>
          <p className="text-slate-400 font-heading text-sm mb-6 leading-relaxed">
            Your verification request is currently being reviewed by an administrator. Dashboard access will be unlocked once your profile is verified.
          </p>
          <div className="p-4 bg-amber-500/5 rounded-xl border border-amber-500/10 text-left mb-6 font-heading text-xs text-slate-300">
            <div className="flex justify-between mb-1.5">
              <span className="text-slate-500">In-Game Name:</span>
              <span className="text-white font-bold">{profile.inGameName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">UID:</span>
              <span className="text-cyan-400 font-mono font-bold">{profile.uid}</span>
            </div>
          </div>
          <p className="text-slate-500 text-xs font-heading mb-4">Usually verified in under 12 hours.</p>
          <button
            onClick={() => router.replace("/")}
            className="text-xs text-slate-400 hover:text-white font-heading font-semibold transition-colors flex items-center gap-1 mx-auto hover:underline"
          >
            Return Home
          </button>
        </motion.div>
      </div>
    );
  }

  // Render Rejected Screen
  if (profile.verificationStatus === "rejected") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-24 bg-[#050508] relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/5 rounded-full blur-[120px] pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-md text-center glass-card rounded-2xl p-8 border border-red-500/20"
        >
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="font-display font-bold text-2xl text-white mb-2">VERIFICATION REJECTED</h2>
          <p className="text-slate-400 font-heading text-sm mb-6 leading-relaxed">
            Your verification request was rejected because the screenshot could not be matched with your UID.
          </p>
          <button
            onClick={() => setProfile((p: any) => ({ ...p, verificationStatus: "unverified" }))}
            className="btn-primary w-full py-3.5 rounded-xl font-heading font-bold text-sm tracking-wider flex items-center justify-center gap-2 relative z-10 mb-4"
          >
            <span>Try Again / Re-upload</span>
          </button>
          <button
            onClick={() => router.replace("/")}
            className="text-xs text-slate-400 hover:text-white font-heading font-semibold transition-colors flex items-center gap-1 mx-auto hover:underline"
          >
            Return Home
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24 bg-[#050508] relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-cyan-500 rounded-xl flex items-center justify-center glow-purple">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl gradient-text">
              ELITELOBBY
            </span>
          </Link>

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mb-5">
            <div className="flex items-center gap-1.5 font-heading">
              <div className="w-6 h-6 rounded-full bg-green-500/20 border border-green-500/50 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-green-400" />
              </div>
              <span className="text-xs text-green-400 font-semibold">Account</span>
            </div>
            <div className="w-6 h-px bg-green-500/30" />
            <div className="flex items-center gap-1.5 font-heading font-semibold text-green-400">
              <div className="w-6 h-6 rounded-full bg-green-500/20 border border-green-500/50 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-green-400" />
              </div>
              <span className="text-xs">Profile</span>
            </div>
            <div className="w-6 h-px bg-purple/30" />
            <div className="flex items-center gap-1.5 font-heading font-semibold text-purple-300">
              <div className="w-6 h-6 rounded-full bg-purple-500/30 border border-purple-500/60 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-purple-400" />
              </div>
              <span className="text-xs">Verify</span>
            </div>
            <div className="w-6 h-px bg-white/10" />
            <div className="flex items-center gap-1.5 font-heading font-semibold text-slate-500">
              <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-slate-600" />
              </div>
              <span className="text-xs">Dashboard</span>
            </div>
          </div>

          <h1 className="font-display font-bold text-2xl text-white mb-1">PLAYER VERIFICATION</h1>
          <p className="text-slate-400 text-sm">Upload profile screenshot to prove identity</p>
        </div>

        <div className="glass-card rounded-2xl p-8 border border-white/5 shadow-2xl relative">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="p-4 bg-purple-900/10 border border-purple-500/20 rounded-xl flex items-start gap-3">
              <Shield className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-slate-300 font-heading leading-relaxed">
                <p className="font-bold text-white mb-1">Why do we verify profiles?</p>
                To ensure fair matchmaking and prevent smurfing, we verify that your in-game name (<span className="text-purple-300 font-bold">{profile.inGameName}</span>) and UID (<span className="text-purple-300 font-bold">{profile.uid}</span>) match your actual game profile.
              </div>
            </div>

            <div>
              <label className="font-heading font-semibold text-xs tracking-widest text-slate-300 uppercase block mb-3">
                Upload Game Profile Screenshot
              </label>

              {!screenshot ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-white/10 hover:border-purple-500/40 rounded-xl p-8 text-center cursor-pointer transition-all bg-white/[0.01] hover:bg-white/[0.03] group"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <Upload className="w-10 h-10 text-slate-500 group-hover:text-purple-400 mx-auto mb-3 transition-colors" />
                  <p className="font-heading font-bold text-sm text-white mb-1">Drag and drop or click to upload</p>
                  <p className="text-xs text-slate-500">Supports PNG, JPG, or WEBP up to 5MB</p>
                </div>
              ) : (
                <div className="relative border border-white/10 rounded-xl overflow-hidden bg-black/40 p-2">
                  <img src={screenshot} alt="Profile screenshot preview" className="w-full h-auto max-h-60 object-contain mx-auto rounded-lg" />
                  <div className="absolute top-4 right-4">
                    <button
                      type="button"
                      onClick={() => setScreenshot(null)}
                      className="p-1.5 bg-red-500/80 hover:bg-red-600 rounded-lg text-white transition-colors"
                      title="Remove image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Mock button container */}
              {!screenshot && (
                <div className="mt-3 text-center">
                  <button
                    type="button"
                    onClick={generateMockScreenshot}
                    className="text-xs text-purple-400 hover:text-purple-300 font-heading font-semibold underline underline-offset-4 decoration-purple-500/50 hover:decoration-purple-400 transition-all"
                  >
                    💡 Don't have a screenshot? Auto-generate a mock profile screenshot
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2.5 text-red-400 text-sm font-heading flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 rounded-xl font-heading font-bold tracking-wider text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed relative z-10"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  SUBMITTING...
                </span>
              ) : (
                <span className="flex items-center gap-2 relative z-10">
                  <Check className="w-4 h-4" />
                  SUBMIT FOR VERIFICATION
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-400 font-heading transition-colors py-1 flex items-center justify-center gap-1 hover:underline animate-pulse"
            >
              <span>Return Home</span>
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

