import { Activity, Award, Brain, Dumbbell, Flame, HeartPulse, Mountain, Shield, Sparkles, Target, Zap } from "lucide-react";
import { motion } from "motion/react";

interface RewardArtProps {
  visualKey: string;
  title: string;
  rarity?: "common" | "uncommon" | "rare" | "epic" | "legendary";
  size?: "sm" | "md" | "lg";
}

const iconMap = {
  spark: Sparkles,
  zap: Zap,
  flame: Flame,
  target: Target,
  shield: Shield,
  crown: Award,
  banner: Mountain,
  crest: Award,
  medal: Award,
  gem: Sparkles,
  orbit: Brain,
  wand: Sparkles,
  clock: Activity,
  handshake: HeartPulse,
  scroll: Target,
  map: Mountain,
  core: Shield,
  chest: Dumbbell,
  back: Mountain,
  legs: Activity,
  posture: Shield,
  mind: Brain,
  heart: HeartPulse,
  physique: Dumbbell,
  aura: Sparkles,
} as const;

const themeMap: Record<string, { shell: string; glow: string; ring: string }> = {
  spark: { shell: "from-violet-500/25 via-blue-500/15 to-cyan-400/20", glow: "bg-violet-400/25", ring: "border-violet-300/25" },
  zap: { shell: "from-cyan-500/25 via-sky-500/15 to-blue-400/20", glow: "bg-cyan-300/25", ring: "border-cyan-300/25" },
  flame: { shell: "from-orange-500/25 via-amber-400/15 to-red-400/20", glow: "bg-amber-300/25", ring: "border-orange-300/25" },
  target: { shell: "from-fuchsia-500/25 via-violet-500/15 to-pink-400/20", glow: "bg-fuchsia-300/25", ring: "border-fuchsia-300/25" },
  shield: { shell: "from-emerald-500/25 via-teal-500/15 to-cyan-400/20", glow: "bg-emerald-300/25", ring: "border-emerald-300/25" },
  crown: { shell: "from-yellow-500/25 via-amber-500/15 to-orange-400/20", glow: "bg-yellow-300/25", ring: "border-yellow-300/25" },
  banner: { shell: "from-violet-500/25 via-fuchsia-400/15 to-rose-400/20", glow: "bg-fuchsia-300/25", ring: "border-fuchsia-300/25" },
  crest: { shell: "from-blue-500/25 via-indigo-500/15 to-cyan-400/20", glow: "bg-blue-300/25", ring: "border-blue-300/25" },
  medal: { shell: "from-amber-500/25 via-yellow-400/15 to-lime-300/20", glow: "bg-yellow-300/25", ring: "border-yellow-300/25" },
  gem: { shell: "from-violet-500/25 via-indigo-500/15 to-sky-400/20", glow: "bg-indigo-300/25", ring: "border-indigo-300/25" },
  orbit: { shell: "from-sky-500/25 via-cyan-500/15 to-violet-400/20", glow: "bg-sky-300/25", ring: "border-sky-300/25" },
  wand: { shell: "from-fuchsia-500/25 via-violet-500/15 to-cyan-400/20", glow: "bg-fuchsia-300/25", ring: "border-fuchsia-300/25" },
  clock: { shell: "from-slate-500/25 via-sky-500/15 to-cyan-300/20", glow: "bg-sky-300/20", ring: "border-sky-300/25" },
  handshake: { shell: "from-rose-500/25 via-orange-500/15 to-amber-400/20", glow: "bg-rose-300/20", ring: "border-rose-300/25" },
  scroll: { shell: "from-teal-500/25 via-cyan-500/15 to-blue-400/20", glow: "bg-teal-300/20", ring: "border-teal-300/25" },
  map: { shell: "from-emerald-500/25 via-lime-500/15 to-cyan-300/20", glow: "bg-emerald-300/20", ring: "border-emerald-300/25" },
  core: { shell: "from-violet-500/25 via-fuchsia-500/15 to-cyan-300/20", glow: "bg-violet-300/20", ring: "border-violet-300/25" },
  chest: { shell: "from-red-500/25 via-orange-500/15 to-amber-300/20", glow: "bg-orange-300/20", ring: "border-orange-300/25" },
  back: { shell: "from-cyan-500/25 via-blue-500/15 to-violet-300/20", glow: "bg-cyan-300/20", ring: "border-cyan-300/25" },
  legs: { shell: "from-lime-500/25 via-emerald-500/15 to-cyan-300/20", glow: "bg-lime-300/20", ring: "border-lime-300/25" },
  posture: { shell: "from-slate-500/25 via-blue-500/15 to-cyan-300/20", glow: "bg-blue-300/20", ring: "border-blue-300/25" },
  mind: { shell: "from-indigo-500/25 via-violet-500/15 to-fuchsia-300/20", glow: "bg-indigo-300/20", ring: "border-indigo-300/25" },
  heart: { shell: "from-rose-500/25 via-pink-500/15 to-orange-300/20", glow: "bg-rose-300/20", ring: "border-rose-300/25" },
  physique: { shell: "from-yellow-500/25 via-orange-500/15 to-red-300/20", glow: "bg-yellow-300/20", ring: "border-yellow-300/25" },
  aura: { shell: "from-fuchsia-500/25 via-cyan-500/15 to-violet-300/20", glow: "bg-fuchsia-300/20", ring: "border-fuchsia-300/25" },
};

const sizeMap = {
  sm: "h-28",
  md: "h-36",
  lg: "h-48",
};

const rarityGlow = {
  common: "opacity-50",
  uncommon: "opacity-65",
  rare: "opacity-75",
  epic: "opacity-85",
  legendary: "opacity-100",
} as const;

export function RewardArt({ visualKey, title, rarity = "rare", size = "md" }: RewardArtProps) {
  const Icon = iconMap[visualKey as keyof typeof iconMap] || Award;
  const theme = themeMap[visualKey] || themeMap.spark;

  return (
    <div className={`relative overflow-hidden rounded-[24px] border ${theme.ring} bg-gradient-to-br ${theme.shell} ${sizeMap[size]}`}>
      <motion.div
        className={`absolute inset-0 ${theme.glow} blur-3xl ${rarityGlow[rarity]}`}
        animate={{ scale: [0.95, 1.05, 0.95], opacity: [0.35, 0.85, 0.35] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-10 top-2 h-24 w-24 rounded-full border border-white/10"
        animate={{ rotate: 360 }}
        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute -left-6 bottom-0 h-20 w-20 rounded-full border border-white/10"
        animate={{ rotate: -360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/70 to-transparent" />
      <div className="relative flex h-full items-center justify-center">
        <motion.div
          className="absolute h-24 w-24 rounded-full bg-white/10 blur-2xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.25, 0.55, 0.25] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="flex h-20 w-20 items-center justify-center rounded-[28px] border border-white/20 bg-slate-950/35 shadow-[0_0_40px_rgba(255,255,255,0.08)]"
          animate={{ y: [0, -5, 0], rotate: [0, 2, 0, -2, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <Icon className="h-10 w-10 text-white" />
        </motion.div>
      </div>
      <div className="absolute inset-x-0 bottom-0 px-4 pb-3">
        <div className="truncate text-center text-[11px] uppercase tracking-[0.22em] text-white/80">{title}</div>
      </div>
    </div>
  );
}
