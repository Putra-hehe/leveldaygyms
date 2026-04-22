import { useMemo } from "react";
import { format } from "date-fns";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Dumbbell,
  Flame,
  Plus,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";

import {
  AssistantMessage,
  CommunityMessage,
  DailyDungeon,
  FocusSession,
  Habit,
  LeaderboardEntry,
  MomentumState,
  Quest,
  Reminder,
  ScheduleItem,
  User,
  WeeklyBoss,
} from "../types";
import { getGoalTrackMeta, getUserClassMeta } from "../utils/product";
import { isoToLocalDateKey, toLocalDateKey } from "../utils/date";
import { LevelBadge } from "../components/LevelBadge";
import { XPBar } from "../components/XPBar";
import { SystemPanel } from "../components/SystemPanel";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

interface DashboardProps {
  user: User;
  todayQuestsAll: Quest[];
  todayQuests: Quest[];
  habits: Habit[];
  focusSessions: FocusSession[];
  weeklyBoss?: WeeklyBoss;
  dailyDungeon?: DailyDungeon;
  momentum?: MomentumState;
  reminders: Reminder[];
  scheduleItems: ScheduleItem[];
  communityMessages: CommunityMessage[];
  assistantMessages: AssistantMessage[];
  leaderboardPreview: LeaderboardEntry[];
  onAddQuest: () => void;
  onAddQuestAI: () => void;
  onQuestClick: (quest: Quest) => void;
  onQuestComplete: (questId: string) => void;
  onViewAllQuests: () => void;
  onViewAllHabits: () => void;
  onViewDungeon: () => void;
  onViewPlanner: () => void;
  onViewCommunity: () => void;
  onViewLeaderboard: () => void;
  moodToday?: string;
  onMoodChange: (mood: string) => void;
  onHabitOpen: () => void;
  onHabitToggle: (habitId: string) => void;
  onStartFocus: () => void;
  onSelectWeeklyBoss: (selection: any) => void;
  onAssistantSend: (message: string) => void | Promise<void>;
  assistantLoading?: boolean;
}

function dashboardArtVariant(goalTrack?: string) {
  switch (goalTrack) {
    case "fitness":
      return "eruption" as const;
    case "portfolio":
      return "targets" as const;
    case "consistency":
      return "habits" as const;
    default:
      return "ascension" as const;
  }
}

export function Dashboard({
  user,
  todayQuestsAll,
  todayQuests,
  habits,
  focusSessions,
  weeklyBoss,
  dailyDungeon,
  momentum,
  reminders,
  scheduleItems,
  leaderboardPreview,
  onAddQuest,
  onQuestClick,
  onQuestComplete,
  onViewAllQuests,
  onViewAllHabits,
  onViewDungeon,
  onViewPlanner,
  onViewLeaderboard,
  onHabitToggle,
  onStartFocus,
}: DashboardProps) {
  const classMeta = getUserClassMeta(user.userClass);
  const goalMeta = getGoalTrackMeta(user.goalTrack);
  const todayKey = toLocalDateKey(new Date());

  const completedQuests = useMemo(() => todayQuestsAll.filter((quest) => quest.status === "completed").length, [todayQuestsAll]);
  const completionRate = todayQuestsAll.length ? Math.round((completedQuests / todayQuestsAll.length) * 100) : 0;
  const todayFocusSessions = focusSessions.filter((session) => session.completed && isoToLocalDateKey(session.startTime) === todayKey);
  const todayFocusMinutes = todayFocusSessions.reduce((sum, session) => sum + session.duration, 0);
  const completedHabits = habits.filter((habit) => habit.completedDates.some((date) => isoToLocalDateKey(date) === todayKey)).length;
  const streak = momentum?.streak ?? 0;
  const nextMove = todayQuests[0]?.title || weeklyBoss?.goalTitle || user.dailyGoal || goalMeta.dailyGoal;
  const todaysBlocks = scheduleItems.filter((item) => item.dateKey === todayKey).slice(0, 3);
  const todaysReminders = reminders.filter((item) => item.dateKey === todayKey && !item.completed).slice(0, 3);
  const leaderboardCut = leaderboardPreview.slice(0, 3);

  return (
    <div className="app-page-shell mobile-safe-shell">
      <SystemPanel
        kicker="Mission board"
        title={<>{user.name}, fokus utama hari ini <span className="text-gradient">{nextMove}</span>.</>}
        description="Layout utama dibuat lebih cinematic seperti ranked gym app: ada hero visual, stat penting, mission queue, dan quick actions yang tetap ringan di mobile."
        artVariant={dashboardArtVariant(user.goalTrack)}
        artCaption={format(new Date(), "EEEE, d MMM")}
        artSubcaption={weeklyBoss?.goalTitle || goalMeta.weeklyBossGoal}
        chips={[
          <span key="goal" className="system-chip">{goalMeta.shortLabel}</span>,
          <span key="class" className="system-chip">{classMeta.label}</span>,
          ...(user.priorityMuscles?.slice(0, 3).map((item) => <span key={item} className="system-chip border-cyan-400/20 bg-cyan-500/10 text-cyan-100">{item}</span>) || []),
        ]}
        actions={[
          { label: "Tambah latihan", onClick: onAddQuest, icon: Plus },
          { label: "Buka timer", onClick: onStartFocus, icon: Timer, variant: "outline" },
          { label: "Quest board", onClick: onViewAllQuests, icon: CalendarDays, variant: "outline" },
        ]}
        stats={[
          { label: "Latihan selesai", value: `${completedQuests}/${todayQuestsAll.length || 0}`, detail: `${completionRate}% selesai` },
          { label: "Menit fokus", value: `${todayFocusMinutes}`, detail: "hari ini" },
          { label: "Habit on", value: `${completedHabits}/${habits.length || 0}`, detail: `${streak} hari streak` },
        ]}
      >
        <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-4">
            <LevelBadge level={user.level} />
            <div className="min-w-0 flex-1">
              <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Level progress</div>
              <div className="mt-2 text-xl font-semibold text-white">Level {user.level}</div>
              <div className="text-sm text-slate-300">{classMeta.identity}</div>
            </div>
          </div>
          <div className="mt-5">
            <XPBar currentXP={user.xp} xpToNextLevel={user.xpToNextLevel} level={user.level} showLevel={false} />
          </div>
        </div>
      </SystemPanel>

      <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="scene-kicker">Quest queue</div>
              <h2 className="mt-2 text-2xl font-semibold text-white">Yang perlu kamu kerjakan sekarang</h2>
            </div>
            <Button variant="ghost" onClick={onViewAllQuests}>Lihat semua</Button>
          </div>

          <div className="mt-5 space-y-3">
            {todayQuests.slice(0, 4).length ? (
              todayQuests.slice(0, 4).map((quest) => (
                <button
                  key={quest.id}
                  type="button"
                  onClick={() => onQuestClick(quest)}
                  className="w-full rounded-[26px] border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-cyan-400/25 hover:bg-white/[0.06]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-base font-semibold text-white">
                        <Dumbbell className="h-4 w-4 text-cyan-300" />
                        {quest.title}
                      </div>
                      {quest.description ? <p className="mt-2 text-sm leading-6 text-slate-300">{quest.description}</p> : null}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {quest.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="rounded-full border border-white/10 bg-black/20 px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-slate-300">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={(event) => {
                        event.stopPropagation();
                        onQuestComplete(quest.id);
                      }}
                    >
                      Selesai
                    </Button>
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-[26px] border border-dashed border-white/10 bg-white/[0.03] p-6 text-sm text-slate-300">
                Belum ada latihan aktif untuk hari ini. Tambah satu sesi sederhana supaya flow tetap hidup.
              </div>
            )}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="scene-kicker">Habit engine</div>
                <h2 className="mt-2 text-2xl font-semibold text-white">Penjaga konsistensi</h2>
              </div>
              <Button variant="ghost" onClick={onViewAllHabits}>Lihat semua</Button>
            </div>
            <div className="mt-5 space-y-3">
              {habits.slice(0, 3).map((habit) => {
                const doneToday = habit.completedDates.some((date) => isoToLocalDateKey(date) === todayKey);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => onHabitToggle(habit.id)}
                    className="flex w-full items-center justify-between rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:border-cyan-400/25"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">{habit.title}</div>
                      <div className="mt-1 text-xs text-slate-400">{habit.currentStreak} hari streak</div>
                    </div>
                    <div className={`rounded-full px-3 py-1 text-xs ${doneToday ? "bg-emerald-500/15 text-emerald-200" : "bg-white/8 text-slate-300"}`}>
                      {doneToday ? "Sudah" : "Belum"}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="p-6">
            <div className="scene-kicker">Mission support</div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Sistem pendukung hari ini</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              <button type="button" onClick={onViewPlanner} className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-cyan-400/25">
                <div className="flex items-center gap-2 text-white"><CalendarDays className="h-4 w-4 text-cyan-200" /> Planner</div>
                <p className="mt-2 text-sm leading-6 text-slate-300">{todaysBlocks.length ? `${todaysBlocks.length} blok aktif hari ini.` : "Belum ada blok hari ini."}</p>
              </button>
              <button type="button" onClick={onViewDungeon} className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-violet-400/25">
                <div className="flex items-center gap-2 text-white"><Zap className="h-4 w-4 text-violet-200" /> Dungeon</div>
                <p className="mt-2 text-sm leading-6 text-slate-300">{dailyDungeon ? `${dailyDungeon.challenges.filter((item) => item.status === "completed").length}/${dailyDungeon.challenges.length} challenge beres.` : "Belum ada dungeon hari ini."}</p>
              </button>
              <button type="button" onClick={onViewLeaderboard} className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-amber-400/25">
                <div className="flex items-center gap-2 text-white"><Trophy className="h-4 w-4 text-amber-200" /> Leaderboard</div>
                <p className="mt-2 text-sm leading-6 text-slate-300">{leaderboardCut.length ? `Top ${leaderboardCut.length} user siap dilihat.` : "Belum ada snapshot publik."}</p>
              </button>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <div className="scene-kicker">Today planner</div>
          <h3 className="mt-2 text-2xl font-semibold text-white">Mission blocks</h3>
          <div className="mt-4 space-y-3">
            {todaysBlocks.length ? todaysBlocks.map((item) => (
              <div key={item.id} className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
                <div className="text-sm font-semibold text-white">{item.title}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">{item.startTime} - {item.endTime} · {item.lane}</div>
              </div>
            )) : <div className="rounded-[22px] border border-dashed border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">Belum ada blok jadwal aktif.</div>}
          </div>
        </Card>

        <Card className="p-6">
          <div className="scene-kicker">Today reminders</div>
          <h3 className="mt-2 text-2xl font-semibold text-white">Jaga flow harian</h3>
          <div className="mt-4 space-y-3">
            {todaysReminders.length ? todaysReminders.map((item) => (
              <div key={item.id} className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
                <div className="text-sm font-semibold text-white">{item.title}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">{item.time} · {item.type}</div>
              </div>
            )) : <div className="rounded-[22px] border border-dashed border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">Tidak ada reminder terbuka hari ini.</div>}
          </div>
        </Card>

        <Card className="p-6">
          <div className="scene-kicker">Weekly focus</div>
          <h3 className="mt-2 text-2xl font-semibold text-white">Target minggu ini</h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">{weeklyBoss?.goalTitle || goalMeta.weeklyBossGoal}</p>
          <div className="mt-4 rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
            <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Ritual class</div>
            <div className="mt-2 text-sm leading-6 text-white">{classMeta.ritual}</div>
          </div>
          {leaderboardCut.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {leaderboardCut.map((entry) => (
                <span key={entry.id} className="system-chip">#{entry.rank} {entry.name}</span>
              ))}
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
