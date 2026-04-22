import { CheckCircle2, Circle, Flame, Sparkles } from "lucide-react";
import { motion } from "motion/react";

import { Habit } from "../types";
import { Card } from "./ui/card";

interface HabitCardProps {
  habit: Habit;
  onClick?: () => void;
  onToggle?: () => void;
  isCompletedToday?: boolean;
}

export function HabitCard({ habit, onClick, onToggle, isCompletedToday = false }: HabitCardProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -3 }} transition={{ duration: 0.2 }}>
      <Card
        className="group cursor-pointer overflow-hidden p-0"
        onClick={onClick}
        style={{ boxShadow: `0 18px 48px ${habit.color || "rgba(139,92,246,0.12)"}` }}
      >
        <div className="bg-gradient-to-r p-[1px]" style={{ backgroundImage: `linear-gradient(120deg, ${habit.color || "rgba(139,92,246,0.55)"}, rgba(34,211,238,0.28), transparent)` }}>
          <div className="bg-card/95 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-slate-300">
                  <Sparkles className="h-3 w-3 text-cyan-200" />
                  Habit engine
                </div>
                <h3 className="mt-3 text-lg font-semibold text-white">{habit.title}</h3>
                {habit.description ? <p className="mt-2 text-sm leading-6 text-slate-300">{habit.description}</p> : null}
              </div>

              <button
                onClick={(event) => {
                  event.stopPropagation();
                  onToggle?.();
                }}
                className="mt-0.5 shrink-0 rounded-2xl border border-white/10 bg-white/[0.04] p-2 transition hover:border-cyan-400/25"
              >
                {isCompletedToday ? <CheckCircle2 className="h-6 w-6 text-emerald-300" /> : <Circle className="h-6 w-6 text-slate-400" />}
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[20px] border border-white/10 bg-white/[0.04] p-3">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Flame className="h-4 w-4 text-orange-300" />
                  Streak sekarang
                </div>
                <div className="mt-2 text-2xl font-semibold text-white">{habit.currentStreak}</div>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-white/[0.04] p-3">
                <div className="text-sm text-slate-300">Terbaik</div>
                <div className="mt-2 text-2xl font-semibold text-white">{habit.longestStreak}</div>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-white/[0.04] p-3">
                <div className="text-sm text-slate-300">Reward</div>
                <div className="mt-2 text-2xl font-semibold text-white">+{habit.xpPerCompletion}</div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-slate-400">
              <span>{habit.frequency}</span>
              <span>{isCompletedToday ? "Sudah hari ini" : "Belum dicentang"}</span>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
