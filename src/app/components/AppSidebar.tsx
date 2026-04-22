import {
  BarChart3,
  CalendarRange,
  Dumbbell,
  Flame,
  Gift,
  Home,
  MessagesSquare,
  Plus,
  Settings,
  Shield,
  Swords,
  Target,
  Timer,
  Trophy,
} from "lucide-react";

import { MomentumState, User } from "../types";
import { getGoalTrackMeta, getUserClassMeta } from "../utils/product";
import { BrandMark } from "./BrandMark";
import { LevelBadge } from "./LevelBadge";
import { Button } from "./ui/button";

interface AppSidebarProps {
  user: User;
  momentum?: MomentumState;
  currentPage: string;
  onNavigate: (page: string) => void;
  onAddQuest: () => void;
  mobileHint?: boolean;
}

const sections = [
  {
    label: "Core loop",
    items: [
      { id: "dashboard", label: "Overview", icon: Home },
      { id: "quests", label: "Quest board", icon: Dumbbell },
      { id: "habits", label: "Habit engine", icon: Flame },
      { id: "focus", label: "Focus mode", icon: Timer },
      { id: "planner", label: "Mission planner", icon: CalendarRange },
    ],
  },
  {
    label: "Arena",
    items: [
      { id: "dungeon", label: "Daily dungeon", icon: Shield },
      { id: "rewards", label: "Reward vault", icon: Gift },
      { id: "community", label: "Community", icon: MessagesSquare },
      { id: "leaderboard", label: "Leaderboard", icon: Trophy },
      { id: "stats", label: "Progress", icon: BarChart3 },
      { id: "settings", label: "Settings", icon: Settings },
    ],
  },
] as const;

export function AppSidebar({ user, momentum, currentPage, onNavigate, onAddQuest, mobileHint = false }: AppSidebarProps) {
  const classMeta = getUserClassMeta(user.userClass);
  const goalMeta = getGoalTrackMeta(user.goalTrack);
  const progress = user.xpToNextLevel > 0 ? Math.min(100, (user.xp / user.xpToNextLevel) * 100) : 0;
  const rewardPoints = momentum?.rewardPoints ?? 0;
  const streak = momentum?.streak ?? 0;
  const priority = user.priorityMuscles?.slice(0, 3) ?? [];

  return (
    <aside className="flex w-full max-w-full flex-col bg-black/22 px-3 py-3 backdrop-blur-2xl md:sticky md:top-0 md:h-screen md:w-[308px] md:border-r md:border-white/10 md:px-4 md:py-4">
      <div className="soft-panel p-4">
        <BrandMark size="sm" showTagline />

        <div className="mt-4 rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-3">
            <LevelBadge level={user.level} size="sm" showCrown={false} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-white">{user.name}</div>
              <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400">{classMeta.label} · {goalMeta.shortLabel}</div>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-300">{user.dailyGoal || classMeta.ritual}</p>
          {priority.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {priority.map((item) => (
                <span key={item} className="system-chip border-cyan-400/15 bg-cyan-500/8 text-cyan-100">
                  {item}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-4 rounded-[24px] border border-white/10 bg-white/[0.04] p-3">
        <Button onClick={onAddQuest} className="hero-shimmer w-full justify-center">
          <Plus className="h-4 w-4" />
          Tambah latihan
        </Button>
      </div>

      {mobileHint ? (
        <div className="mt-4 rounded-[24px] border border-cyan-400/20 bg-cyan-500/8 p-4 text-sm text-cyan-50">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-[0.28em] text-cyan-200/80">Navigasi fitur</div>
              <div className="mt-2 font-semibold text-white">Geser ke bawah untuk lihat semua fitur</div>
            </div>
            <div className="flex flex-col items-center gap-1 text-cyan-200/80">
              <span className="h-2 w-2 rounded-full bg-cyan-300" />
              <span className="h-2 w-2 rounded-full bg-cyan-300/70" />
              <span className="h-2 w-2 rounded-full bg-cyan-300/40" />
            </div>
          </div>
          <div className="mobile-menu-scroll-cue mt-3 h-2 w-full rounded-full" />
          <div className="mt-3 flex flex-wrap gap-2">
            {sections.flatMap((section) => section.items).slice(0, 6).map((item) => (
              <span key={item.id} className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-slate-200">
                {item.label}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <nav className="mt-4 flex-1 space-y-6 overflow-y-auto pr-1">
        {sections.map((section) => (
          <div key={section.label}>
            <div className="px-3 text-[11px] uppercase tracking-[0.3em] text-slate-500">{section.label}</div>
            <div className="mt-3 space-y-1.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`flex w-full items-center gap-3 rounded-[20px] px-4 py-3 text-left transition ${
                      active
                        ? "bg-gradient-to-r from-violet-500/20 to-cyan-400/12 text-white shadow-[0_16px_40px_rgba(76,29,149,0.18)]"
                        : "text-slate-300 hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-cyan-200" : "text-slate-400"}`} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-4 rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-slate-400">
          <span>Progress level</span>
          <Target className="h-4 w-4 text-cyan-200" />
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/8">
          <div className="status-glow h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-400" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
          <span>{user.xp} / {user.xpToNextLevel} XP</span>
          <span>Lv {user.level + 1}</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-slate-300">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-center">
            <Gift className="mx-auto mb-1 h-4 w-4 text-violet-200" />
            {rewardPoints}
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-center">
            <Target className="mx-auto mb-1 h-4 w-4 text-cyan-200" />
            {streak}
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-center">
            <Swords className="mx-auto mb-1 h-4 w-4 text-amber-200" />
            {priority.length || 1}
          </div>
        </div>
      </div>
    </aside>
  );
}
