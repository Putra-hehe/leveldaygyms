import { Castle, CheckCircle2, Flame, Hourglass, Shield, Sparkles, Sword, Target, Timer } from "lucide-react";

import { SystemPanel } from "../components/SystemPanel";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { ToggleGroup, ToggleGroupItem } from "../components/ui/toggle-group";
import { DailyChallenge, DailyDungeon } from "../types";

interface DailyDungeonPageProps {
  dungeon?: DailyDungeon;
  onClaimReward: () => void;
  focusMin: 15 | 25;
  onChangeFocusMin: (minutes: 15 | 25) => void;
  onOpenQuests: () => void;
  onOpenHabits: () => void;
  onOpenFocus: () => void;
}

function iconForChallenge(challenge: DailyChallenge) {
  switch (challenge.type) {
    case "quest":
      return <Sword className="h-5 w-5 text-violet-200" />;
    case "habit":
      return <Flame className="h-5 w-5 text-orange-300" />;
    case "focus":
    default:
      return <Timer className="h-5 w-5 text-cyan-200" />;
  }
}

function labelForChallenge(challenge: DailyChallenge) {
  switch (challenge.type) {
    case "quest":
      return "Quest";
    case "habit":
      return "Habit";
    case "focus":
    default:
      return "Focus";
  }
}

function formatDateLabel(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1, 12, 0, 0, 0);
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function DailyDungeonPage({
  dungeon,
  onClaimReward,
  focusMin,
  onChangeFocusMin,
  onOpenQuests,
  onOpenHabits,
  onOpenFocus,
}: DailyDungeonPageProps) {
  if (!dungeon) {
    return (
      <div className="app-page-shell mobile-safe-shell space-y-6">
        <SystemPanel
          kicker="Daily dungeon"
          title={<>Run harian singkat untuk <span className="text-gradient">menjaga momentum tetap hidup</span>.</>}
          description="Kalau dungeon belum muncul hari ini, cukup selesaikan satu quest, habit, atau focus session. Sistem akan membentuk run harian secara otomatis tanpa mengubah Firebase backend yang sudah kamu pakai."
          artVariant="vault"
          artCaption="Dungeon belum aktif"
          artSubcaption="Mulai satu aktivitas supaya sistem membangun run harian."
          chips={[
            <span key="mode" className="system-chip">Short daily run</span>,
            <span key="focus" className="system-chip border-cyan-400/20 bg-cyan-500/10">Focus {focusMin} menit</span>,
          ]}
          actions={[
            { label: "Buka quest board", onClick: onOpenQuests, icon: Target },
            { label: "Mulai focus", onClick: onOpenFocus, icon: Timer, variant: "outline" },
          ]}
          stats={[
            { label: "Status", value: "Idle", detail: "belum tergenerate" },
            { label: "Target focus", value: `${focusMin} min`, detail: "untuk tile focus" },
            { label: "Tujuan", value: "Momentum", detail: "bukan grind panjang" },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="p-6">
            <div className="scene-kicker">Cara kerja</div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Dungeon dibuat supaya hari berat tetap punya kemenangan kecil</h2>
            <div className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">Biasanya run harian terdiri dari kombinasi 1 quest, 1 habit, dan 1 focus tile.</div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">Partial clear tetap dapat reward. Full clear kasih XP lebih besar.</div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">Tujuannya menjaga ritme, bukan menggantikan seluruh program latihan mingguanmu.</div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Castle className="h-4 w-4 text-cyan-200" />
              Focus requirement
            </div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Atur syarat timer untuk tile focus</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Pilih 15 menit kalau kamu ingin dungeon tetap ringan. Pilih 25 menit kalau kamu mau standar run terasa lebih serius.
            </p>
            <ToggleGroup
              type="single"
              value={String(focusMin)}
              onValueChange={(value) => {
                if (value === "15" || value === "25") {
                  onChangeFocusMin(value === "15" ? 15 : 25);
                }
              }}
              className="mt-5 justify-start"
            >
              <ToggleGroupItem value="15" className={focusMin === 15 ? "bg-primary text-primary-foreground" : ""}>
                15 min
              </ToggleGroupItem>
              <ToggleGroupItem value="25" className={focusMin === 25 ? "bg-primary text-primary-foreground" : ""}>
                25 min
              </ToggleGroupItem>
            </ToggleGroup>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button variant="outline" onClick={onOpenHabits} className="justify-start">
                <Flame className="h-4 w-4" />
                Buka habits
              </Button>
              <Button variant="outline" onClick={onOpenFocus} className="justify-start">
                <Timer className="h-4 w-4" />
                Start focus
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const totalChallenges = dungeon.challenges.length;
  const completedCount = dungeon.challenges.filter((challenge) => challenge.status === "completed").length;
  const progressValue = totalChallenges ? (completedCount / totalChallenges) * 100 : 0;
  const partialThreshold = Math.max(1, Math.ceil(totalChallenges * 0.4));

  const runStatus =
    completedCount === totalChallenges
      ? "clear"
      : completedCount >= partialThreshold
        ? "partial"
        : "active";

  const canClaim = !dungeon.rewardClaimed && runStatus !== "active";
  const statusCopy =
    runStatus === "clear"
      ? "Full clear"
      : runStatus === "partial"
        ? "Partial clear"
        : "In progress";

  return (
    <div className="app-page-shell mobile-safe-shell space-y-6">
      <SystemPanel
        kicker="Daily dungeon"
        title={<>Run harianmu sedang <span className="text-gradient">{statusCopy.toLowerCase()}</span>.</>}
        description="Tampilan dungeon dibuat lebih cinematic: ada header visual, status run, reward panel, dan launcher cepat. Tetap ringan di mobile dan tetap memakai logika data yang sama."
        artVariant="vault"
        artCaption={formatDateLabel(dungeon.dateKey)}
        artSubcaption={statusCopy}
        chips={[
          <span key="date" className="system-chip">{formatDateLabel(dungeon.dateKey)}</span>,
          <span key="status" className="system-chip border-violet-400/20 bg-violet-500/10">{statusCopy}</span>,
          <span key="focus" className="system-chip border-cyan-400/20 bg-cyan-500/10">Focus {focusMin} min</span>,
        ]}
        actions={[
          { label: "Buka quest board", onClick: onOpenQuests, icon: Target },
          { label: "Open habits", onClick: onOpenHabits, icon: Flame, variant: "outline" },
          { label: "Start focus", onClick: onOpenFocus, icon: Timer, variant: "outline" },
        ]}
        stats={[
          { label: "Progress", value: `${completedCount}/${totalChallenges}`, detail: `${Math.round(progressValue)}% cleared` },
          { label: "Partial unlock", value: partialThreshold, detail: "minimal step" },
          { label: "Full clear", value: `+${dungeon.reward.clearXp} XP`, detail: "reward maksimal" },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <Card className="p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="scene-kicker">Run progress</div>
              <h2 className="mt-2 text-2xl font-semibold text-white">{completedCount} dari {totalChallenges} tile sudah beres</h2>
            </div>
            <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-slate-200">
              {Math.round(progressValue)}%
            </div>
          </div>

          <div className="mt-5">
            <Progress value={progressValue} />
            <div className="mt-2 text-sm text-slate-300">
              Partial reward terbuka di {partialThreshold}/{totalChallenges}. Full clear memberi +{dungeon.reward.clearXp} XP.
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {dungeon.challenges.map((challenge, index) => {
              const completed = challenge.status === "completed";
              return (
                <div
                  key={challenge.id}
                  className={`rounded-[24px] border p-4 transition-all ${
                    completed
                      ? "border-emerald-400/20 bg-emerald-500/10"
                      : "border-white/10 bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="mt-0.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-black/20">
                      {iconForChallenge(challenge)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="system-chip border-white/10 bg-white/[0.05] text-slate-200">{labelForChallenge(challenge)}</span>
                        <span className="text-xs uppercase tracking-[0.18em] text-slate-500">Step {index + 1}</span>
                      </div>
                      <div className={`mt-2 text-sm font-medium sm:text-base ${completed ? "text-slate-400 line-through" : "text-white"}`}>
                        {challenge.titleSnapshot}
                      </div>
                    </div>
                    <div className="shrink-0">
                      {completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                      ) : (
                        <Hourglass className="h-5 w-5 text-slate-500" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Sparkles className="h-4 w-4 text-violet-200" />
              Reward chest
            </div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Klaim XP kalau run-mu memang pantas</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4 text-slate-300">
                Partial clear <span className="font-semibold text-white">+{dungeon.reward.partialXp} XP</span>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4 text-slate-300">
                Full clear <span className="font-semibold text-white">+{dungeon.reward.clearXp} XP</span>
              </div>
            </div>

            <Button onClick={onClaimReward} disabled={!canClaim} className="mt-5 w-full">
              {dungeon.rewardClaimed
                ? "Reward sudah diklaim"
                : canClaim
                  ? runStatus === "clear"
                    ? `Klaim full reward (+${dungeon.reward.clearXp} XP)`
                    : `Klaim partial reward (+${dungeon.reward.partialXp} XP)`
                  : "Selesaikan lebih banyak tile dulu"}
            </Button>

            <p className="mt-3 text-sm leading-7 text-slate-300">
              Dungeon bukan pengganti seluruh program mingguan. Ini emergency lane supaya hari yang berantakan tetap punya rasa progress.
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Castle className="h-4 w-4 text-cyan-200" />
              Focus requirement
            </div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Atur standar tile focus</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Ubah syarat focus tile sesuai energi harimu. Ini ikut menentukan dungeon terasa ringan atau menantang.
            </p>
            <ToggleGroup
              type="single"
              value={String(focusMin)}
              onValueChange={(value) => {
                if (value === "15" || value === "25") {
                  onChangeFocusMin(value === "15" ? 15 : 25);
                }
              }}
              className="mt-5 justify-start"
            >
              <ToggleGroupItem value="15" className={focusMin === 15 ? "bg-primary text-primary-foreground" : ""}>
                15 min
              </ToggleGroupItem>
              <ToggleGroupItem value="25" className={focusMin === 25 ? "bg-primary text-primary-foreground" : ""}>
                25 min
              </ToggleGroupItem>
            </ToggleGroup>
          </Card>

          <Card className="p-6">
            <div className="scene-kicker">Quick launchers</div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Clear satu tile langsung dari sini</h2>
            <div className="mt-4 grid gap-3">
              <Button variant="outline" className="justify-start" onClick={onOpenQuests}>
                <Target className="h-4 w-4" />
                Open quest board
              </Button>
              <Button variant="outline" className="justify-start" onClick={onOpenHabits}>
                <Flame className="h-4 w-4" />
                Open habits
              </Button>
              <Button variant="outline" className="justify-start" onClick={onOpenFocus}>
                <Timer className="h-4 w-4" />
                Start focus session
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Shield className="h-4 w-4 text-amber-200" />
              Run note
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Kemenangan kecil yang selesai lebih berharga daripada target besar yang terus ditunda. Daily dungeon ada untuk menjaga ritme itu tetap hidup.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default DailyDungeonPage;
