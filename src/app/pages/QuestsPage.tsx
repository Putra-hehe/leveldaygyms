import { useMemo, useState } from "react";
import { CalendarDays, Filter, Plus, Search, Sparkles, Sword, Target, Trophy } from "lucide-react";

import { Quest, QuestDifficulty } from "../types";
import { QuestCard } from "../components/QuestCard";
import { SystemPanel } from "../components/SystemPanel";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Card } from "../components/ui/card";
import { cn } from "../components/ui/utils";
import { isoToLocalDateKey, toLocalDateKey } from "../utils/date";

interface QuestsPageProps {
  quests: Quest[];
  onAddQuest: () => void;
  onAddQuestAI: () => void;
  onQuestClick: (quest: Quest) => void;
  onCompleteQuest: (questId: string) => void;
}

type QuestTab = "active" | "scheduled" | "cleared";

const difficultyLabels: Record<QuestDifficulty | "all", string> = {
  all: "Semua",
  easy: "Santai",
  normal: "Serius",
  hard: "Ganas",
};

export function QuestsPage({ quests, onAddQuest, onAddQuestAI, onQuestClick, onCompleteQuest }: QuestsPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuestDifficulty | "all">("all");
  const [activeTab, setActiveTab] = useState<QuestTab>("active");

  const todayKey = toLocalDateKey(new Date());

  const filteredBySearchAndDifficulty = useMemo(() => {
    return quests.filter((quest) => {
      const matchesSearch =
        !searchQuery ||
        quest.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quest.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quest.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesDifficulty = selectedDifficulty === "all" || quest.difficulty === selectedDifficulty;
      return matchesSearch && matchesDifficulty;
    });
  }, [quests, searchQuery, selectedDifficulty]);

  const activeQuests = filteredBySearchAndDifficulty
    .filter((quest) => {
      if (quest.status === "completed") return false;
      const dueKey = isoToLocalDateKey(quest.dueDate);
      return !dueKey || dueKey <= todayKey;
    })
    .sort((a, b) => {
      const aDue = isoToLocalDateKey(a.dueDate) ?? todayKey;
      const bDue = isoToLocalDateKey(b.dueDate) ?? todayKey;
      return aDue.localeCompare(bDue);
    });

  const scheduledQuests = filteredBySearchAndDifficulty
    .filter((quest) => {
      if (quest.status === "completed") return false;
      const dueKey = isoToLocalDateKey(quest.dueDate);
      return !!dueKey && dueKey > todayKey;
    })
    .sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""));

  const clearedQuests = filteredBySearchAndDifficulty
    .filter((quest) => quest.status === "completed")
    .sort((a, b) => (b.completedAt || "").localeCompare(a.completedAt || ""));

  const bossSteps = quests.filter((quest) => !!quest.isWeekly && quest.status !== "completed").length;
  const dailySupport = quests.filter((quest) => !!quest.isDaily && quest.status !== "completed").length;
  const doneToday = quests.filter((quest) => quest.status === "completed" && isoToLocalDateKey(quest.completedAt) === todayKey).length;

  const renderQuestList = (items: Quest[], emptyState: { title: string; description: string; action?: string; onAction?: () => void }) => {
    if (!items.length) {
      return (
        <Card className="border-dashed bg-card/35 p-12 text-center">
          <Target className="mx-auto h-14 w-14 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">{emptyState.title}</h3>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">{emptyState.description}</p>
          {emptyState.action && emptyState.onAction ? (
            <Button onClick={emptyState.onAction} variant="outline" className="mt-6 rounded-2xl">
              <Plus className="mr-2 h-4 w-4" />
              {emptyState.action}
            </Button>
          ) : null}
        </Card>
      );
    }

    return (
      <div className="space-y-3">
        {items.map((quest) => (
          <QuestCard
            key={quest.id}
            quest={quest}
            onClick={() => onQuestClick(quest)}
            onComplete={quest.status === "completed" ? undefined : () => onCompleteQuest(quest.id)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="app-page-shell mobile-safe-shell">
      <SystemPanel
        kicker="Quest board"
        title={<>Program latihan yang <span className="text-gradient">lebih hidup, lebih rapi, dan lebih enak dibaca</span>.</>}
        description="Tampilan quest sekarang dibuat lebih dekat ke ranked gym app: ada mission board, filter cepat, status aktif, dan card yang punya hierarki visual jelas tanpa terasa rame."
        artVariant="quests"
        artCaption="Quest board active"
        artSubcaption="Starter session, heavy day, dan support quest tampil dalam satu sistem visual."
        chips={[
          <span key="a" className="system-chip">Aktif {activeQuests.length}</span>,
          <span key="b" className="system-chip">Mingguan {bossSteps}</span>,
          <span key="c" className="system-chip">Selesai hari ini {doneToday}</span>,
        ]}
        actions={[
          { label: "Buat cepat", onClick: onAddQuest, icon: Plus },
          { label: "Pakai AI", onClick: onAddQuestAI, icon: Sparkles, variant: "outline" },
        ]}
        stats={[
          { label: "Sesi aktif", value: activeQuests.length, detail: "siap digerakkan" },
          { label: "Sesi berat", value: bossSteps, detail: "minggu ini" },
          { label: "Support quest", value: dailySupport, detail: "quest ringan" },
        ]}
      />

      <div className="grid gap-4 xl:grid-cols-[0.8fr_0.2fr]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari sesi, fokus latihan, atau tag"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-12 rounded-2xl pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/60 bg-card/40 p-2">
          <div className="flex items-center gap-2 px-2 text-sm text-muted-foreground">
            <Filter className="h-4 w-4" />
            Intensitas
          </div>
          {(["all", "easy", "normal", "hard"] as const).map((difficulty) => (
            <button
              key={difficulty}
              type="button"
              onClick={() => setSelectedDifficulty(difficulty)}
              className={cn(
                "rounded-xl px-3 py-2 text-sm transition-all",
                selectedDifficulty === difficulty
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-background/50 hover:text-foreground",
              )}
            >
              {difficultyLabels[difficulty]}
            </button>
          ))}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as QuestTab)}>
        <TabsList className="grid h-auto w-full max-w-lg grid-cols-3 rounded-2xl bg-card/45 p-1">
          <TabsTrigger value="active" className="rounded-xl">Aktif ({activeQuests.length})</TabsTrigger>
          <TabsTrigger value="scheduled" className="rounded-xl">Jadwal ({scheduledQuests.length})</TabsTrigger>
          <TabsTrigger value="cleared" className="rounded-xl">Selesai ({clearedQuests.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-6">
          {renderQuestList(activeQuests, {
            title: "Belum ada sesi aktif",
            description: "Mulai dari satu quest gym sederhana biar ritme latihan kebangun dulu.",
            action: "Buat quest",
            onAction: onAddQuest,
          })}
        </TabsContent>

        <TabsContent value="scheduled" className="mt-6">
          {renderQuestList(scheduledQuests, {
            title: "Belum ada sesi terjadwal",
            description: "Masukkan latihan berikutnya supaya minggu kamu lebih rapi dan tidak mepet.",
          })}
        </TabsContent>

        <TabsContent value="cleared" className="mt-6">
          {renderQuestList(clearedQuests, {
            title: "Belum ada sesi selesai",
            description: "Quest yang kamu bereskan bakal jadi bukti progres dan konsistensi di sini.",
          })}
        </TabsContent>
      </Tabs>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 p-3 text-primary"><CalendarDays className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold text-white">Lebih gampang diatur</div>
              <p className="text-sm text-muted-foreground">Quick create tetap cepat, detail bisa disempurnakan belakangan.</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-cyan-500/10 p-3 text-cyan-300"><Target className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold text-white">Cocok buat anak gym</div>
              <p className="text-sm text-muted-foreground">Preset quest dan card tone dibuat supaya terasa relevan dengan sesi latihan.</p>
            </div>
          </div>
        </Card>
        <Card className="p-4 md:col-span-2 xl:col-span-1">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-300"><Trophy className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold text-white">Status lebih jelas</div>
              <p className="text-sm text-muted-foreground">Active, scheduled, dan cleared dipisah supaya alur membaca lebih cepat.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
