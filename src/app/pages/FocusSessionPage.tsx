import { useEffect, useMemo, useState } from "react";
import { Coffee, Pause, Play, RotateCcw, Sparkles, Sword, Target, Timer } from "lucide-react";

import { DailyDungeon, FocusSession, WeeklyBoss } from "../types";
import { getLocalWeekKey, isoToLocalDateKey, toLocalDateKey } from "../utils/date";
import { SystemPanel } from "../components/SystemPanel";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { useIsMobile } from "../components/ui/use-mobile";

interface FocusSessionPageProps {
  focusSessions: FocusSession[];
  weeklyBoss?: WeeklyBoss;
  dailyDungeon?: DailyDungeon;
  onComplete: (duration: number, xpEarned: number) => void;
}

const DURATION_OPTIONS = [15, 25, 45, 90] as const;
type FocusDuration = (typeof DURATION_OPTIONS)[number];
type SessionMode = "focus" | "break";

function getXPForDuration(duration: FocusDuration): number {
  switch (duration) {
    case 15:
      return 15;
    case 25:
      return 30;
    case 45:
      return 55;
    case 90:
      return 100;
    default:
      return 30;
  }
}

function getBreakMinutes(duration: FocusDuration): number {
  return duration >= 45 ? 10 : 5;
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
}

export function FocusSessionPage({ focusSessions, weeklyBoss, dailyDungeon, onComplete }: FocusSessionPageProps) {
  const isMobile = useIsMobile();
  const [duration, setDuration] = useState<FocusDuration>(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [breakMinutes, setBreakMinutes] = useState(getBreakMinutes(25));
  const [mode, setMode] = useState<SessionMode>("focus");
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!isActive) return undefined;

    if (timeLeft <= 0) {
      if (mode === "focus") {
        const xp = getXPForDuration(duration);
        onComplete(duration, xp);
        const nextBreakMinutes = getBreakMinutes(duration);
        setBreakMinutes(nextBreakMinutes);
        setMode("break");
        setTimeLeft(nextBreakMinutes * 60);
      } else {
        setMode("focus");
        setTimeLeft(duration * 60);
      }
      setIsActive(false);
      return undefined;
    }

    const timer = window.setInterval(() => setTimeLeft((current) => current - 1), 1000);
    return () => window.clearInterval(timer);
  }, [isActive, timeLeft, mode, duration, onComplete]);

  const handleDurationChange = (raw: string) => {
    const parsed = Number(raw) as FocusDuration;
    if (!DURATION_OPTIONS.includes(parsed)) return;
    setDuration(parsed);
    setBreakMinutes(getBreakMinutes(parsed));
    setMode("focus");
    setTimeLeft(parsed * 60);
    setIsActive(false);
  };

  const toggleTimer = () => setIsActive((current) => !current);
  const resetTimer = () => {
    setIsActive(false);
    setMode("focus");
    setBreakMinutes(getBreakMinutes(duration));
    setTimeLeft(duration * 60);
  };

  const currentRoundMinutes = mode === "focus" ? duration : breakMinutes;
  const currentRoundSeconds = currentRoundMinutes * 60;
  const progress = currentRoundSeconds > 0 ? ((currentRoundSeconds - timeLeft) / currentRoundSeconds) * 100 : 0;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const todayKey = toLocalDateKey(new Date());
  const currentWeekKey = getLocalWeekKey(new Date());

  const todaySessions = useMemo(
    () => focusSessions.filter((session) => session.completed && isoToLocalDateKey(session.startTime) === todayKey),
    [focusSessions, todayKey],
  );
  const weekSessions = useMemo(
    () => focusSessions.filter((session) => session.completed && getLocalWeekKey(new Date(session.startTime)) === currentWeekKey),
    [focusSessions, currentWeekKey],
  );

  const todayMinutes = todaySessions.reduce((sum, session) => sum + session.duration, 0);
  const todayXP = todaySessions.reduce((sum, session) => sum + session.xpEarned, 0);
  const weekMinutes = weekSessions.reduce((sum, session) => sum + session.duration, 0);

  const pendingDungeonFocus = dailyDungeon?.challenges.find((challenge) => challenge.type === "focus" && challenge.status !== "completed");
  const loopHeadline =
    pendingDungeonFocus && weeklyBoss?.goalTitle
      ? `Sesi ini bisa bantu target mingguan ${weeklyBoss.goalTitle} makin maju.`
      : pendingDungeonFocus
        ? "Sesi ini bisa bantu kamu beresin target timer hari ini."
        : weeklyBoss?.goalTitle
          ? `Pakai sesi ini buat dorong target ${weeklyBoss.goalTitle}.`
          : "Satu sesi timer yang beres sudah cukup buat bikin hari ini tetap jalan.";

  const modeMeta =
    mode === "focus"
      ? {
          label: "Mode timer",
          description: `Selesaikan sesi ini untuk dapat +${getXPForDuration(duration)} XP.`,
        }
      : {
          label: "Mode istirahat",
          description: "Istirahat sebentar lalu lanjut lagi sebelum mood turun.",
        };

  return (
    <div className="app-page-shell mobile-safe-shell">
      <SystemPanel
        kicker="Focus mode"
        title={<>Timer yang terasa seperti <span className="text-gradient">command center</span>, bukan halaman utilitas biasa.</>}
        description={loopHeadline}
        artVariant="focus"
        artCaption={mode === "focus" ? "Timer active" : "Recovery mode"}
        artSubcaption={modeMeta.description}
        chips={[
          <span key="minutes" className="system-chip">{currentRoundMinutes} menit</span>,
          <span key="xp" className="system-chip">+{getXPForDuration(duration)} XP</span>,
          pendingDungeonFocus ? <span key="dungeon" className="system-chip border-violet-400/20 bg-violet-500/10">Dungeon focus</span> : <span key="dungeon" className="system-chip">Free focus</span>,
        ]}
        actions={[
          { label: isActive ? "Pause" : mode === "focus" ? "Mulai timer" : "Mulai istirahat", onClick: toggleTimer, icon: isActive ? Pause : Play },
          { label: "Reset", onClick: resetTimer, icon: RotateCcw, variant: "outline" },
        ]}
        stats={[
          { label: "Sesi hari ini", value: todaySessions.length, detail: "focus block" },
          { label: "Menit fokus", value: todayMinutes, detail: "terkumpul hari ini" },
          { label: "XP hari ini", value: todayXP, detail: "hasil timer" },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <Card className="p-6 sm:p-8 text-center">
          <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-slate-300">
            {mode === "focus" ? <Timer className="h-4 w-4 text-violet-300" /> : <Coffee className="h-4 w-4 text-cyan-300" />}
            <span>{modeMeta.label}</span>
          </div>

          <div className="text-6xl font-semibold tracking-tight sm:text-8xl">
            <span className="text-gradient">{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}</span>
          </div>

          <div className="mx-auto mt-6 max-w-xl">
            <Progress value={progress} />
            <div className="mt-3 text-sm text-slate-300">{modeMeta.description}</div>
          </div>

          {!isActive && mode === "focus" ? (
            <div className="mx-auto mt-8 max-w-xs">
              {isMobile ? (
                <select className="border-input bg-input-background rounded-md w-full h-10 px-3 py-2 text-sm" value={String(duration)} onChange={(event) => handleDurationChange(event.target.value)}>
                  <option value="15">15 menit · mulai ringan</option>
                  <option value="25">25 menit · standar</option>
                  <option value="45">45 menit · sesi fokus</option>
                  <option value="90">90 menit · sesi panjang</option>
                </select>
              ) : (
                <Select value={String(duration)} onValueChange={handleDurationChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 menit · mulai ringan</SelectItem>
                    <SelectItem value="25">25 menit · standar</SelectItem>
                    <SelectItem value="45">45 menit · sesi fokus</SelectItem>
                    <SelectItem value="90">90 menit · sesi panjang</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" onClick={toggleTimer} className="px-8">
              {isActive ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              {isActive ? "Pause" : mode === "focus" ? "Mulai timer" : "Mulai istirahat"}
            </Button>
            <Button size="lg" variant="outline" onClick={resetTimer}>
              <RotateCcw className="h-5 w-5" />
              Reset
            </Button>
          </div>

          <div className="mt-6 text-sm text-slate-400">
            {mode === "focus" ? `Complete this block to earn +${getXPForDuration(duration)} XP.` : "Istirahat selesai? Timer akan balik ke sesi berikutnya."}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="scene-kicker">Live impact</div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Efek langsung dari sesi ini</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center gap-2 font-medium text-white"><Target className="h-4 w-4 text-cyan-200" /> Target harian</div>
                <p className="mt-2 text-slate-300">{pendingDungeonFocus ? pendingDungeonFocus.titleSnapshot : "Belum ada target timer khusus hari ini, tapi kamu tetap bisa kumpulkan progress dan XP."}</p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center gap-2 font-medium text-white"><Sword className="h-4 w-4 text-violet-200" /> Target mingguan</div>
                <p className="mt-2 text-slate-300">{weeklyBoss?.goalTitle ? `${weeklyBoss.goalTitle} · ${weeklyBoss.damage}/${weeklyBoss.maxHP} damage dealt this week.` : weeklyBoss ? `${weeklyBoss.bossName} is active. Focus XP will keep the fight moving.` : "Choose a weekly boss target so your biggest objective gets a health bar."}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="scene-kicker">Focus summary</div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Hasil sesi fokusmu</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4"><div className="text-2xl font-semibold text-white">{todaySessions.length}</div><div className="mt-1 text-sm text-slate-400">Sessions today</div></div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4"><div className="text-2xl font-semibold text-white">{formatMinutes(todayMinutes)}</div><div className="mt-1 text-sm text-slate-400">Focused today</div></div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4"><div className="text-2xl font-semibold text-white">{todayXP}</div><div className="mt-1 text-sm text-slate-400">XP today</div></div>
            </div>
            <div className="mt-4 rounded-[22px] border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-300">
              <div className="mb-2 flex items-center gap-2 font-medium text-white"><Sparkles className="h-4 w-4 text-primary" /> Progress minggu ini</div>
              {weekSessions.length ? `You have protected ${formatMinutes(weekMinutes)} across ${weekSessions.length} sessions this week.` : "Belum ada sesi timer yang selesai minggu ini. Mulai satu dulu sudah bagus."}
            </div>
          </Card>

          <Card className="p-6">
            <div className="scene-kicker">Focus notes</div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Catatan pendek</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">Kalau lagi malas, mulai dari 15 atau 25 menit saja. Yang penting jalan dulu.</div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">Longer sessions are worth more XP, but they only help if you can begin them consistently.</div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">When the timer ends, capture your next step before leaving. That keeps tomorrow lighter.</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
