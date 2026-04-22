import { motion } from "motion/react";

import { cn } from "./ui/utils";

export type GymArtVariant =
  | "ascension"
  | "eruption"
  | "targets"
  | "focus"
  | "planner"
  | "rewards"
  | "community"
  | "leaderboard"
  | "vault"
  | "settings"
  | "habits"
  | "quests";

interface CinematicGymArtProps {
  variant?: GymArtVariant;
  className?: string;
  compact?: boolean;
  caption?: string;
  subcaption?: string;
}

type VariantConfig = {
  primary: string;
  secondary: string;
  accent: string;
  aura: string;
  label: string;
  subtitle: string;
  glyph: "figure" | "beam" | "grid" | "timer" | "nodes" | "podium" | "crystal";
};

const VARIANTS: Record<GymArtVariant, VariantConfig> = {
  ascension: {
    primary: "#8b5cf6",
    secondary: "#22d3ee",
    accent: "#f5d0fe",
    aura: "rgba(139,92,246,0.55)",
    label: "Pemain terdeteksi",
    subtitle: "Potensi kamu sedang dibangun jadi progres nyata.",
    glyph: "figure",
  },
  eruption: {
    primary: "#f59e0b",
    secondary: "#38bdf8",
    accent: "#fde68a",
    aura: "rgba(245,158,11,0.55)",
    label: "Level up",
    subtitle: "Setiap repetisi menyalakan efek rantai progres.",
    glyph: "beam",
  },
  targets: {
    primary: "#8b5cf6",
    secondary: "#06b6d4",
    accent: "#c4b5fd",
    aura: "rgba(124,58,237,0.45)",
    label: "Area prioritas",
    subtitle: "Pilih sampai 3 fokus utama untuk cycled growth.",
    glyph: "grid",
  },
  focus: {
    primary: "#8b5cf6",
    secondary: "#22d3ee",
    accent: "#a5f3fc",
    aura: "rgba(34,211,238,0.40)",
    label: "Mode fokus",
    subtitle: "Timer, rest, dan XP mengalir dalam satu loop.",
    glyph: "timer",
  },
  planner: {
    primary: "#8b5cf6",
    secondary: "#34d399",
    accent: "#bfdbfe",
    aura: "rgba(52,211,153,0.38)",
    label: "Mission planner",
    subtitle: "Jadwal harian dibingkai seperti mission board.",
    glyph: "grid",
  },
  rewards: {
    primary: "#f59e0b",
    secondary: "#a855f7",
    accent: "#fef08a",
    aura: "rgba(234,179,8,0.38)",
    label: "Reward vault",
    subtitle: "Milestone, streak freeze, dan hadiah siap diklaim.",
    glyph: "crystal",
  },
  community: {
    primary: "#06b6d4",
    secondary: "#8b5cf6",
    accent: "#a5f3fc",
    aura: "rgba(6,182,212,0.35)",
    label: "Community link",
    subtitle: "Human room dan AI lounge tetap jelas batasnya.",
    glyph: "nodes",
  },
  leaderboard: {
    primary: "#f59e0b",
    secondary: "#8b5cf6",
    accent: "#fde68a",
    aura: "rgba(234,179,8,0.34)",
    label: "Ranked board",
    subtitle: "Peringkat dibangun dari data nyata, bukan angka kosong.",
    glyph: "podium",
  },
  vault: {
    primary: "#f59e0b",
    secondary: "#38bdf8",
    accent: "#fef3c7",
    aura: "rgba(245,158,11,0.38)",
    label: "Daily dungeon",
    subtitle: "Run harian singkat untuk menjaga momentum tetap hidup.",
    glyph: "beam",
  },
  settings: {
    primary: "#8b5cf6",
    secondary: "#60a5fa",
    accent: "#ddd6fe",
    aura: "rgba(96,165,250,0.34)",
    label: "Control core",
    subtitle: "Profil, ritual, dan preferensi tetap sinkron.",
    glyph: "nodes",
  },
  habits: {
    primary: "#f97316",
    secondary: "#f43f5e",
    accent: "#fdba74",
    aura: "rgba(249,115,22,0.36)",
    label: "Habit engine",
    subtitle: "Kebiasaan kecil menjaga ritme latihan tidak putus.",
    glyph: "figure",
  },
  quests: {
    primary: "#8b5cf6",
    secondary: "#22d3ee",
    accent: "#e9d5ff",
    aura: "rgba(139,92,246,0.42)",
    label: "Quest board",
    subtitle: "Program latihan dipetakan seperti layar misi.",
    glyph: "beam",
  },
};

function renderGlyph(config: VariantConfig) {
  const p = config.primary;
  const s = config.secondary;
  const a = config.accent;

  switch (config.glyph) {
    case "beam":
      return (
        <>
          <path d="M200 70 L260 240 L228 440 L172 440 L140 240 Z" fill="url(#coreGradient)" opacity="0.92" />
          <path d="M200 40 L300 230 L248 450 L152 450 L100 230 Z" fill="url(#edgeGradient)" opacity="0.3" />
          <circle cx="200" cy="250" r="36" fill={a} opacity="0.8" />
          <circle cx="200" cy="250" r="18" fill="#ffffff" opacity="0.95" />
          {Array.from({ length: 7 }).map((_, index) => (
            <g key={index} opacity={0.6 - index * 0.06}>
              <path
                d={`M${96 + index * 18} ${250 + index * 20} L200 248 L${304 - index * 18} ${250 + index * 20}`}
                stroke={index % 2 === 0 ? p : s}
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          ))}
        </>
      );
    case "grid":
      return (
        <>
          <rect x="82" y="84" width="236" height="320" rx="34" fill="url(#panelGradient)" opacity="0.32" />
          {[
            [112, 132], [198, 132], [284, 132],
            [112, 208], [198, 208], [284, 208],
            [112, 284], [198, 284], [284, 284],
          ].map(([x, y], index) => (
            <g key={`${x}-${y}`}>
              <rect x={x - 34} y={y - 24} width="68" height="48" rx="24" fill="rgba(255,255,255,0.04)" stroke={index % 2 ? p : s} strokeOpacity="0.36" />
              <circle cx={x - 14} cy={y} r="8" fill={index % 2 ? s : p} opacity="0.65" />
              <path d={`M${x+2} ${y} h20`} stroke="#dbeafe" strokeLinecap="round" strokeWidth="4" opacity="0.92" />
            </g>
          ))}
          <rect x="104" y="364" width="192" height="22" rx="11" fill={p} opacity="0.9" />
        </>
      );
    case "timer":
      return (
        <>
          <circle cx="200" cy="240" r="122" fill="rgba(255,255,255,0.03)" stroke="url(#edgeGradient)" strokeWidth="2" />
          <circle cx="200" cy="240" r="92" fill="rgba(10,14,24,0.7)" stroke={p} strokeOpacity="0.45" strokeWidth="10" />
          <circle cx="200" cy="240" r="72" fill="rgba(255,255,255,0.03)" stroke={s} strokeOpacity="0.32" strokeWidth="3" strokeDasharray="10 12" />
          <path d="M200 240 L200 176" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
          <path d="M200 240 L252 266" stroke={a} strokeWidth="8" strokeLinecap="round" />
          <circle cx="200" cy="240" r="16" fill="#ffffff" />
          <circle cx="200" cy="104" r="16" fill={a} opacity="0.85" />
          <rect x="174" y="84" width="52" height="24" rx="12" fill="rgba(255,255,255,0.04)" stroke={a} strokeOpacity="0.45" />
        </>
      );
    case "nodes":
      return (
        <>
          {[
            [118, 116], [282, 130], [104, 286], [286, 300], [200, 222], [200, 386],
          ].map(([x, y], index) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={index === 4 ? 34 : 26} fill={index % 2 === 0 ? p : s} opacity={index === 4 ? 0.88 : 0.7} />
          ))}
          {[
            [118, 116, 200, 222], [282, 130, 200, 222], [104, 286, 200, 222], [286, 300, 200, 222], [200, 222, 200, 386],
          ].map(([x1, y1, x2, y2], index) => (
            <path key={index} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={index % 2 === 0 ? a : "#ffffff"} strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" />
          ))}
          <circle cx="200" cy="222" r="64" fill="rgba(255,255,255,0.03)" stroke="url(#edgeGradient)" strokeWidth="2" />
        </>
      );
    case "podium":
      return (
        <>
          <rect x="94" y="276" width="70" height="116" rx="24" fill={s} opacity="0.65" />
          <rect x="166" y="220" width="68" height="172" rx="24" fill={p} opacity="0.92" />
          <rect x="236" y="252" width="70" height="140" rx="24" fill={a} opacity="0.75" />
          <circle cx="130" cy="236" r="26" fill={s} opacity="0.7" />
          <circle cx="200" cy="172" r="30" fill={p} opacity="0.9" />
          <circle cx="270" cy="212" r="26" fill={a} opacity="0.75" />
          <path d="M200 86 L214 120 L250 124 L224 148 L232 184 L200 164 L168 184 L176 148 L150 124 L186 120 Z" fill="#fff7ed" opacity="0.95" />
        </>
      );
    case "crystal":
      return (
        <>
          <path d="M200 88 L264 164 L234 372 L166 372 L136 164 Z" fill="url(#coreGradient)" opacity="0.96" />
          <path d="M136 164 L98 250 L148 332 Z" fill={s} opacity="0.45" />
          <path d="M264 164 L302 250 L252 332 Z" fill={p} opacity="0.45" />
          <path d="M200 112 L228 168 L212 300 L188 300 L172 168 Z" fill="#ffffff" opacity="0.82" />
          <circle cx="122" cy="140" r="20" fill={a} opacity="0.65" />
          <circle cx="286" cy="126" r="18" fill={s} opacity="0.62" />
          <circle cx="96" cy="286" r="14" fill={p} opacity="0.68" />
          <circle cx="306" cy="286" r="14" fill={a} opacity="0.68" />
        </>
      );
    case "figure":
    default:
      return (
        <>
          <circle cx="200" cy="144" r="42" fill="rgba(255,255,255,0.98)" opacity="0.95" />
          <path
            d="M200 194 C150 194 122 236 126 286 C130 338 152 404 200 404 C248 404 270 338 274 286 C278 236 250 194 200 194 Z"
            fill="url(#silhouetteGradient)"
          />
          <path d="M146 244 C118 266 104 322 114 376" stroke={s} strokeOpacity="0.55" strokeWidth="20" strokeLinecap="round" />
          <path d="M254 244 C282 266 296 322 286 376" stroke={p} strokeOpacity="0.55" strokeWidth="20" strokeLinecap="round" />
          <path d="M170 402 L150 454" stroke={p} strokeOpacity="0.7" strokeWidth="22" strokeLinecap="round" />
          <path d="M230 402 L250 454" stroke={s} strokeOpacity="0.7" strokeWidth="22" strokeLinecap="round" />
          <circle cx="200" cy="266" r="116" fill="url(#edgeGradient)" opacity="0.22" />
          {Array.from({ length: 10 }).map((_, index) => (
            <circle
              key={index}
              cx={80 + index * 26}
              cy={430 - (index % 3) * 18}
              r={index % 3 === 0 ? 5 : 3}
              fill={index % 2 === 0 ? a : "#ffffff"}
              opacity={0.66 - index * 0.04}
            />
          ))}
        </>
      );
  }
}

export function CinematicGymArt({
  variant = "ascension",
  className,
  compact = false,
  caption,
  subcaption,
}: CinematicGymArtProps) {
  const config = VARIANTS[variant];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] shadow-[0_20px_60px_rgba(2,6,23,0.4)]",
        compact ? "min-h-[280px]" : "min-h-[360px]",
        className,
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_35%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,8,20,0.2),rgba(5,8,20,0.75))]" />
      <div className="absolute inset-x-[-10%] top-[-12%] h-48 rounded-full blur-3xl" style={{ background: config.aura }} />
      <div className="absolute bottom-[-10%] right-[-2%] h-48 w-48 rounded-full blur-3xl" style={{ background: `${config.secondary}40` }} />
      <div className="absolute left-5 top-5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-slate-200">
        {caption || config.label}
      </div>

      {Array.from({ length: 8 }).map((_, index) => (
        <motion.div
          key={index}
          className="absolute h-1.5 w-1.5 rounded-full"
          style={{
            background: index % 2 === 0 ? config.primary : config.secondary,
            left: `${10 + index * 10}%`,
            top: `${16 + (index % 4) * 18}%`,
            opacity: 0.65,
          }}
          animate={{ y: [0, -14 - (index % 3) * 6, 0], opacity: [0.3, 0.85, 0.3] }}
          transition={{ duration: 4 + (index % 4), repeat: Infinity, ease: "easeInOut", delay: index * 0.18 }}
        />
      ))}

      <motion.div
        className="absolute inset-0"
        animate={{ y: [0, -8, 0], scale: [1, 1.015, 1] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg viewBox="0 0 400 520" className="h-full w-full">
          <defs>
            <linearGradient id="coreGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={config.primary} />
              <stop offset="100%" stopColor={config.secondary} />
            </linearGradient>
            <linearGradient id="edgeGradient" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor={config.primary} />
              <stop offset="50%" stopColor={config.accent} />
              <stop offset="100%" stopColor={config.secondary} />
            </linearGradient>
            <linearGradient id="silhouetteGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="60%" stopColor="#090f1e" />
              <stop offset="100%" stopColor="#111827" />
            </linearGradient>
            <linearGradient id="panelGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
            </linearGradient>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="8" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g filter="url(#glow)">
            <ellipse cx="200" cy="250" rx="144" ry="186" fill="url(#edgeGradient)" opacity="0.22" />
          </g>
          {renderGlyph(config)}
        </svg>
      </motion.div>

      <div className="absolute inset-x-4 bottom-4 rounded-[24px] border border-white/10 bg-[#07101dcc] px-4 py-3 backdrop-blur-xl">
        <div className="text-[11px] uppercase tracking-[0.26em] text-slate-400">{config.label}</div>
        <div className="mt-2 text-sm leading-6 text-slate-200">{subcaption || config.subtitle}</div>
      </div>
    </div>
  );
}
