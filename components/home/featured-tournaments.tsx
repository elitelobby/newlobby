"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, X, ChevronRight } from "lucide-react";
import { TournamentCard } from "@/components/ui/tournament-card";
import { MOCK_TOURNAMENTS } from "@/lib/mock-data";

export function FeaturedTournaments() {
  const [query, setQuery] = useState("");
  const active = MOCK_TOURNAMENTS.filter((t) => t.status !== "completed");
  const filtered = query.trim()
    ? active.filter((t) =>
        t.title.toLowerCase().includes(query.toLowerCase()) ||
        t.game.toLowerCase().includes(query.toLowerCase()) ||
        t.game_mode.toLowerCase().includes(query.toLowerCase())
      )
    : active.slice(0, 6);

  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header row */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="font-heading text-sm text-purple-400 tracking-widest uppercase mb-1">Battle Arena</p>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-white">
              ACTIVE <span className="gradient-text">TOURNAMENTS</span>
            </h2>
          </div>
          <Link href="/tournaments" className="btn-secondary px-4 py-2 rounded-lg text-sm flex items-center gap-1.5 hidden sm:flex">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Search bar */}
        <div className="relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, game or mode…"
            className="gaming-input w-full pl-10 pr-10 py-3 rounded-xl text-sm font-heading"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((t, i) => (
              <TournamentCard key={t.id} tournament={t} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 glass-card rounded-2xl">
            <p className="text-4xl mb-3">🔍</p>
            <p className="font-heading font-bold text-white text-sm mb-1">No tournaments found</p>
            <p className="text-slate-500 font-heading text-xs">Try searching for "Free Fire", "Solo", or "Clash Squad"</p>
          </div>
        )}

        <div className="flex sm:hidden mt-4 justify-center">
          <Link href="/tournaments" className="btn-secondary px-5 py-2.5 rounded-lg text-sm flex items-center gap-1.5">
            View All Tournaments <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
