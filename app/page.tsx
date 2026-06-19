import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, ChevronRight, Star, MessageCircle, Users, Zap, Trophy } from "lucide-react";
import { StatCard } from "@/components/ui/stats-counter";
import { MOCK_LEADERBOARD, MOCK_STATS } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

// Dynamically import client-interactive sections with Next.js code splitting
const HeroSection = dynamic(() => import("@/components/home/hero-section").then((m) => m.HeroSection));
const GamesSection = dynamic(() => import("@/components/home/games-section").then((m) => m.GamesSection));
const FeaturedTournaments = dynamic(() => import("@/components/home/featured-tournaments").then((m) => m.FeaturedTournaments));
const PlayersToWatch = dynamic(() => import("@/components/home/players-to-watch").then((m) => m.PlayersToWatch));
const RecentWinners = dynamic(() => import("@/components/home/recent-winners").then((m) => m.RecentWinners));

function StatsSection() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard value={MOCK_STATS.totalPlayers} suffix="+" label="Total Players" color="purple" icon="🎮" />
          <StatCard value={125000} prefix="₹" label="Total Prizes Won" color="gold" icon="🏆" />
          <StatCard value={MOCK_STATS.tournamentsThisMonth} label="Tournaments Monthly" color="cyan" icon="⚔️" />
          <StatCard value={MOCK_STATS.activeTournaments} label="Live Right Now" color="red" icon="🔥" />
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      step: "01",
      icon: <Users className="w-7 h-7" />,
      title: "Create Account",
      desc: "Sign up in seconds. Add your Game UID and verify your account.",
      color: "text-purple-400",
      border: "border-purple/30",
    },
    {
      step: "02",
      icon: <Zap className="w-7 h-7" />,
      title: "Add Funds & Register",
      desc: "Top up your wallet via UPI/QR and register for any tournament.",
      color: "text-cyan-400",
      border: "border-cyan/30",
    },
    {
      step: "03",
      icon: <Trophy className="w-7 h-7" />,
      title: "Compete & Win",
      desc: "Get Room ID before match, dominate, and withdraw your winnings instantly.",
      color: "text-yellow-400",
      border: "border-yellow-500/30",
    },
  ];

  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="font-heading text-sm text-purple-400 tracking-widest uppercase mb-1">Simple Process</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-white">
            HOW IT <span className="gradient-text">WORKS</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 relative">
          {/* Connector line */}
          <div className="hidden sm:block absolute top-1/3 left-1/4 right-1/4 h-px bg-gradient-to-r from-purple-500/30 via-cyan-500/30 to-yellow-500/30" />
          {steps.map((step, i) => (
            <div
              key={i}
              className={`glass-card rounded-xl p-6 text-center border ${step.border} hover:scale-[1.02] transition-transform duration-300`}
            >
              <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-black/40 mb-4 ${step.color}`}>
                {step.icon}
              </div>
              <div className={`font-display font-black text-4xl mb-2 opacity-20 ${step.color}`}>{step.step}</div>
              <h3 className={`font-heading font-bold text-lg mb-2 ${step.color}`}>{step.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TopPlayers() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="font-heading text-sm text-yellow-400 tracking-widest uppercase mb-1">Hall of Fame</p>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-white">
              TOP <span className="gradient-text-gold">EARNERS</span>
            </h2>
          </div>
          <Link href="/leaderboard" className="btn-secondary px-4 py-2 rounded-lg text-sm flex items-center gap-1.5">
            Full Board <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="glass-card rounded-xl overflow-hidden">
          <table className="w-full gaming-table">
            <thead>
              <tr>
                <th className="text-left">Rank</th>
                <th className="text-left">Player</th>
                <th className="text-left hidden sm:table-cell">Game</th>
                <th className="text-right hidden md:table-cell">Kills</th>
                <th className="text-right hidden md:table-cell">Wins</th>
                <th className="text-right">Earnings</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_LEADERBOARD.slice(0, 10).map((player) => (
                <tr key={player.rank} className="group">
                  <td>
                    <div className="flex items-center gap-2">
                      {player.rank === 1 ? (
                        <span className="font-display text-yellow-400 font-bold">👑 1</span>
                      ) : player.rank === 2 ? (
                        <span className="font-display text-slate-300 font-bold">🥈 2</span>
                      ) : player.rank === 3 ? (
                        <span className="font-display text-amber-600 font-bold">🥉 3</span>
                      ) : (
                        <span className="font-display text-slate-500 font-bold">#{player.rank}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-600 flex items-center justify-center text-xs font-display font-bold text-white">
                        {player.username[0]}
                      </div>
                      <span className="font-heading font-semibold text-white group-hover:text-purple-300 transition-colors">
                        {player.username}
                      </span>
                    </div>
                  </td>
                  <td className="hidden sm:table-cell">
                    <span className="text-slate-400 text-sm">{player.game}</span>
                  </td>
                  <td className="hidden md:table-cell text-right">
                    <span className="font-display text-xs text-red-400 font-bold">{player.kills.toLocaleString()}</span>
                  </td>
                  <td className="hidden md:table-cell text-right">
                    <span className="font-display text-xs text-cyan-400 font-bold">{player.wins}</span>
                  </td>
                  <td className="text-right">
                    <span className="font-display text-sm font-bold gradient-text-gold">{formatCurrency(player.earnings)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const testimonials = [
    { username: "Team MBG",    game: "Free Fire", text: "Won ₹8,500 in my first big tournament! The platform is super smooth and payments are instant.", rating: 5 },
    { username: "Rex Gaming",  game: "Free Fire", text: "Best esports platform in India. Transparent results, fast withdrawals, no drama.", rating: 5 },
    { username: "777 Official",game: "Free Fire", text: "Finally a platform that takes competitive gaming seriously. Room IDs on time, great support.", rating: 5 },
  ];

  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-white">
            WHAT PLAYERS <span className="gradient-text">SAY</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="glass-card rounded-xl p-6 hover:scale-[1.02] transition-transform duration-300"
            >
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-700 to-cyan-700 flex items-center justify-center font-display font-bold text-sm text-white">
                  {t.username[0]}
                </div>
                <div>
                  <p className="font-heading font-bold text-white text-sm">{t.username}</p>
                  <p className="text-xs text-slate-400">{t.game} Player</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DiscordCTA() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="rgb-border glass-card rounded-2xl p-8 md:p-12 text-center">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MessageCircle className="w-8 h-8 text-white" />
          </div>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-white mb-3">
            JOIN OUR <span className="gradient-text">DISCORD</span>
          </h2>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed mb-8 max-w-xl mx-auto">
            Get match announcements, room IDs, tips from pro players, and real-time tournament updates. 50,000+ members and growing.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="https://discord.gg/aH2mEAj5" target="_blank" rel="noopener noreferrer" className="btn-primary relative px-8 py-3.5 rounded-xl text-sm font-heading font-bold tracking-wider inline-flex items-center gap-2 justify-center">
              <MessageCircle className="w-4 h-4 relative z-10" />
              <span className="relative z-10">JOIN DISCORD — FREE</span>
            </a>
            <Link href="/tournaments" className="btn-secondary px-8 py-3.5 rounded-xl text-sm font-heading font-bold tracking-wider inline-flex items-center gap-2 justify-center">
              Browse Tournaments <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionDivider() {
  return <div className="section-divider mx-4 sm:mx-8" />;
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <SectionDivider />
      <StatsSection />
      <SectionDivider />
      <GamesSection />
      <SectionDivider />
      <FeaturedTournaments />
      <SectionDivider />
      <HowItWorks />
      <SectionDivider />
      <TopPlayers />
      <SectionDivider />
      <PlayersToWatch />
      <SectionDivider />
      <RecentWinners />
      <SectionDivider />
      <Testimonials />
      <SectionDivider />
      <DiscordCTA />
    </>
  );
}
