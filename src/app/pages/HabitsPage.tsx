import { Flame, Plus, ShieldCheck, Sparkles } from "lucide-react";

import { Habit } from "../types";
import { isoToLocalDateKey, toLocalDateKey } from "../utils/date";
import { HabitCard } from "../components/HabitCard";
import { SystemPanel } from "../components/SystemPanel";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

interface HabitsPageProps {
  habits: Habit[];
  onAddHabit: () => void;
  onHabitClick: (habit: Habit) => void;
  onToggleHabit: (habitId: string) => void;
}

export function HabitsPage({ habits, onAddHabit, onHabitClick, onToggleHabit }: HabitsPageProps) {
  const todayKey = toLocalDateKey(new Date());
  const isCompletedToday = (habit: Habit) => habit.completedDates.some((date) => isoToLocalDateKey(date) === todayKey);

  const completedToday = habits.filter(isCompletedToday).length;
  const bestStreak = habits.reduce((max, habit) => Math.max(max, habit.longestStreak), 0);
  const supportScore = habits.length ? Math.round((completedToday / habits.length) * 100) : 0;

  return (
    <div className="app-page-shell mobile-safe-shell">
      <SystemPanel
        kicker="Habit engine"
        title={<>Kebiasaan kecil yang bikin <span className="text-gradient">sesi latihan lebih gampang jadi nyata</span>.</>}
        description="Halaman habit disamakan stylenya dengan mission board: ada hero visual, stat inti, dan card habit yang lebih tebal, terang, dan nyaman dibaca di mobile."
        artVariant="habits"
        artCaption="Consistency engine"
        artSubcaption="Habit tidak lagi terasa seperti menu tambahan, tapi bagian inti dari loop progresmu."
        chips={[
          <span key="done" className="system-chip">Selesai hari ini {completedToday}/{habits.length || 0}</span>,
          <span key="streak" className="system-chip">Best streak {bestStreak}</span>,
        ]}
        actions={[{ label: "Tambah habit", onClick: onAddHabit, icon: Plus }]}
        stats={[
          { label: "Skor konsistensi", value: `${supportScore}%`, detail: "support score" },
          { label: "Habit aktif", value: habits.length, detail: "total habit" },
          { label: "Habit hari ini", value: completedToday, detail: "sudah dicentang" },
        ]}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/18"><Flame className="h-6 w-6 text-orange-300" /></div>
            <div>
              <div className="text-2xl font-semibold text-white">{bestStreak}</div>
              <div className="text-sm text-slate-400">Streak terbaik</div>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/14"><ShieldCheck className="h-6 w-6 text-emerald-300" /></div>
            <div>
              <div className="text-2xl font-semibold text-white">{completedToday}/{habits.length}</div>
              <div className="text-sm text-slate-400">Selesai hari ini</div>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/14"><Sparkles className="h-6 w-6 text-cyan-300" /></div>
            <div>
              <div className="text-2xl font-semibold text-white">{supportScore}%</div>
              <div className="text-sm text-slate-400">Target bukan sempurna, tapi hadir lagi besok.</div>
            </div>
          </div>
        </Card>
      </div>

      {habits.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onClick={() => onHabitClick(habit)}
              onToggle={() => onToggleHabit(habit.id)}
              isCompletedToday={isCompletedToday(habit)}
            />
          ))}
        </div>
      ) : (
        <Card className="border-dashed p-12 text-center">
          <Flame className="mx-auto h-14 w-14 text-muted-foreground" />
          <h3 className="mt-4 text-xl font-medium">Belum ada habit pendukung</h3>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">Tambah 2 atau 3 kebiasaan kecil yang bikin kamu lebih gampang mulai latihan.</p>
          <Button onClick={onAddHabit} variant="outline" className="mt-6">
            <Plus className="mr-2 h-4 w-4" />
            Buat habit pertama
          </Button>
        </Card>
      )}
    </div>
  );
}
