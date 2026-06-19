"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Trophy, Zap } from "lucide-react";

export function HeroSection() {
  const [activePlayers, setActivePlayers] = useState(312);

  useEffect(() => {
    const interval = setInterval(() => {
      setActivePlayers((prev) => prev + Math.floor(Math.random() * 5) - 2);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4">
      {/* Scan line effect */}
      <div
        className="pointer-events-none absolute left-0 w-full h-px opacity-10"
        style={{
          background: "linear-gradient(90deg, transparent, #7c3aed, #06b6d4, transparent)",
          animation: "scan-line 8s linear infinite",
        }}
      />

      {/* Radial glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, rgba(124,58,237,0.4) 0%, transparent 70%)" }}
        />
        <div
          className="absolute top-2/3 left-1/4 w-[300px] h-[300px] rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, rgba(6,182,212,0.4) 0%, transparent 70%)" }}
        />
        <div
          className="absolute top-1/2 right-1/4 w-[300px] h-[300px] rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, rgba(239,68,68,0.3) 0%, transparent 70%)" }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto text-center pt-24">
        {/* Live badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 live-badge border rounded-full px-4 py-2 mb-8"
        >
          <div className="live-dot" />
          <span className="font-heading font-semibold text-sm tracking-wide">
            {activePlayers.toLocaleString()} PLAYERS ONLINE NOW
          </span>
        </motion.div>

        {/* Main title */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          <h1 className="font-display font-black leading-none mb-4">
            <span className="block text-6xl sm:text-7xl md:text-8xl lg:text-9xl gradient-text" style={{ filter: "drop-shadow(0 0 30px rgba(124,58,237,0.5))" }}>
              ELITE
            </span>
            <span className="block text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-white" style={{ filter: "drop-shadow(0 0 30px rgba(6,182,212,0.5))" }}>
              LOBBY
            </span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="font-heading font-semibold text-xl md:text-2xl text-slate-300 tracking-widest mb-10 uppercase"
        >
          Compete · Win · <span className="text-purple-400">Dominate</span>
        </motion.p>

        {/* Stats pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-3 mb-8 sm:mb-10 max-w-sm sm:max-w-none mx-auto"
        >
          {[
            { label: "Prize Pool", value: "₹1.25L+", color: "text-yellow-400" },
            { label: "Players", value: "5,800+", color: "text-cyan-400" },
            { label: "Tournaments", value: "38+", color: "text-purple-400" },
          ].map((stat) => (
            <div key={stat.label} className="glass rounded-xl sm:rounded-full px-3 sm:px-5 py-2.5 sm:py-2 flex flex-col sm:flex-row items-center sm:gap-2 border border-white/10 text-center sm:text-left">
              <span className={`font-display font-bold text-sm ${stat.color}`}>{stat.value}</span>
              <span className="text-slate-400 text-[10px] sm:text-xs font-heading leading-tight">{stat.label}</span>
            </div>
          ))}
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.55 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto"
        >
          <Link
            href="/tournaments"
            className="btn-primary relative px-8 py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-heading font-bold tracking-wider flex items-center gap-2 w-full sm:min-w-[200px] sm:w-auto justify-center"
          >
            <Zap className="w-5 h-5 relative z-10" />
            <span className="relative z-10">JOIN THE BATTLE</span>
          </Link>
          <Link
            href="/leaderboard"
            className="btn-secondary px-8 py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-heading font-bold tracking-wider flex items-center gap-2 w-full sm:min-w-[200px] sm:w-auto justify-center"
          >
            <Trophy className="w-5 h-5" />
            VIEW LEADERBOARD
          </Link>
        </motion.div>

      </div>
    </section>
  );
}
