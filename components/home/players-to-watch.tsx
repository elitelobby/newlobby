"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Target, Flame, TrendingUp, Crown } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { MOCK_LEADERBOARD } from "@/lib/mock-data";

export function PlayersToWatch() {
  const featured = MOCK_LEADERBOARD.slice(0, 6);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setActiveIdx((i) => (i + 1) % featured.length), 3000);
    return () => clearInterval(t);
  }, [paused, featured.length]);

  const active = featured[activeIdx];
  const trendColor = active.trend === "up" ? "text-green-400" : active.trend === "down" ? "text-red-400" : "text-slate-400";
  const trendIcon = active.trend === "up" ? "↑" : active.trend === "down" ? "↓" : "→";

  const statBg = [
    "from-purple-600 to-purple-800",
    "from-cyan-600 to-cyan-800",
    "from-yellow-500 to-amber-700",
    "from-red-600 to-red-800",
    "from-green-600 to-green-800",
    "from-pink-600 to-pink-800",
  ];

  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="font-heading text-sm text-purple-400 tracking-widest uppercase mb-1">Spotlight</p>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-white">
              PLAYERS TO <span className="gradient-text">WATCH</span>
            </h2>
          </div>
          <div className="flex gap-1.5">
            {featured.map((_, i) => (
              <button
                key={i}
                onClick={() => { setActiveIdx(i); setPaused(true); }}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === activeIdx ? "w-6 bg-purple-400" : "w-1.5 bg-white/20 hover:bg-white/40"
                )}
              />
            ))}
          </div>
        </div>

        <div
          className="grid grid-cols-1 lg:grid-cols-5 gap-4"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Main spotlight card */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIdx}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
                className="glass-card rounded-2xl p-6 h-full border border-white/10 relative overflow-hidden"
              >
                {/* bg glow */}
                <div className={`absolute -top-12 -right-12 w-48 h-48 rounded-full bg-gradient-to-br ${statBg[activeIdx]} opacity-10 blur-2xl pointer-events-none`} />

                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${statBg[activeIdx]} flex items-center justify-center text-2xl font-display font-black text-white shadow-lg`}>
                      {active.username[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-display font-bold text-xl text-white">{active.username}</h3>
                        <span className={`font-display text-sm font-bold ${trendColor}`}>{trendIcon}</span>
                      </div>
                      <p className="text-slate-400 text-sm font-heading">{active.game}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Crown className="w-3.5 h-3.5 text-yellow-400" />
                        <span className="text-yellow-400 text-xs font-display font-bold">Rank #{active.rank}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-500 text-xs font-heading mb-0.5">Total Earnings</p>
                    <p className="font-display font-black text-2xl gradient-text-gold">{formatCurrency(active.earnings)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Tournament Wins", value: active.wins, icon: <Trophy className="w-4 h-4" />, color: "text-yellow-400" },
                    { label: "Total Kills", value: active.kills.toLocaleString(), icon: <Target className="w-4 h-4" />, color: "text-red-400" },
                    { label: "K/D Ratio", value: (active.kills / Math.max(active.wins * 18, 1)).toFixed(1), icon: <Flame className="w-4 h-4" />, color: "text-orange-400" },
                  ].map((s) => (
                    <div key={s.label} className="bg-white/5 rounded-xl p-3 text-center border border-white/5">
                      <div className={`flex justify-center mb-1.5 ${s.color}`}>{s.icon}</div>
                      <p className={`font-display font-bold text-lg ${s.color}`}>{s.value}</p>
                      <p className="text-slate-500 text-[10px] font-heading leading-tight mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* hot streak bar */}
                {active.trend === "up" && (
                  <div className="mt-4 flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
                    <TrendingUp className="w-4 h-4 text-green-400 shrink-0" />
                    <span className="text-green-400 text-xs font-heading">On a hot streak — rising through the ranks!</span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Side list */}
          <div className="lg:col-span-2 flex flex-col gap-2">
            {featured.map((p, i) => (
              <motion.button
                key={p.rank}
                onClick={() => { setActiveIdx(i); setPaused(true); }}
                whileHover={{ x: 4 }}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all duration-200 border",
                  i === activeIdx
                    ? "glass border-purple-500/40 bg-purple-500/10"
                    : "border-white/5 bg-white/3 hover:bg-white/5 hover:border-white/10"
                )}
              >
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${statBg[i]} flex items-center justify-center text-sm font-display font-black text-white shrink-0`}>
                  {p.username[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("font-heading font-semibold text-sm truncate", i === activeIdx ? "text-white" : "text-slate-300")}>
                    {p.username}
                  </p>
                  <p className="text-slate-500 text-xs">{p.wins} wins · {p.kills} kills</p>
                </div>
                <span className={cn("font-display text-xs font-bold shrink-0", i === activeIdx ? "gradient-text-gold" : "text-slate-400")}>
                  {formatCurrency(p.earnings)}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
