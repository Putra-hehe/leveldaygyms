import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCheck,
  ChevronDown,
  Dumbbell,
  Flame,
  Plus,
  Sparkles,
  Sword,
  Target,
  X,
} from "lucide-react";

import { Quest, QuestDifficulty, Subtask } from "../types";
import { createId } from "../utils/id";
import { isoToLocalDateKey, makeDueDateISO } from "../utils/date";
import { getXPForDifficulty } from "../utils/xp";
import { cn } from "./ui/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

interface QuestCreateDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (quest: Quest) => void;
  defaultDueDate?: string;
  weeklyBossGoal?: string;
}

type QuestRole = "standard" | "daily" | "boss-step";

type SessionPreset = {
  id: string;
  title: string;
  description: string;
  difficulty: QuestDifficulty;
  role: QuestRole;
  tags: string[];
  subtasks: string[];
};

const QUICK_TAGS = ["push", "pull", "legs", "upper", "cardio", "recovery", "45 menit", "60 menit"];

const SESSION_PRESETS: SessionPreset[] = [
  {
    id: "push-day",
    title: "Push day",
    description: "Fokus dada, bahu, dan trisep. Cocok buat sesi utama hari ini.",
    difficulty: "normal",
    role: "standard",
    tags: ["push", "gym"],
    subtasks: ["Warm up 5-10 menit", "Main lift 3-4 set", "Finisher singkat"],
  },
  {
    id: "pull-day",
    title: "Pull day",
    description: "Fokus punggung, rear delt, dan bisep.",
    difficulty: "normal",
    role: "standard",
    tags: ["pull", "gym"],
    subtasks: ["Warm up ringan", "Latihan punggung utama", "Akhiri dengan bisep"],
  },
  {
    id: "leg-day",
    title: "Leg day",
    description: "Sesi lower body yang lebih berat dan butuh energi lebih.",
    difficulty: "hard",
    role: "boss-step",
    tags: ["legs", "gym"],
    subtasks: ["Aktivasi kaki", "Compound lift utama", "Aksesori + cooldown"],
  },
  {
    id: "upper-day",
    title: "Upper body ringkas",
    description: "Buat yang mau latihan cepat tapi tetap kena atas badan.",
    difficulty: "easy",
    role: "standard",
    tags: ["upper", "45 menit"],
    subtasks: ["2 gerakan dorong", "2 gerakan tarik", "Finisher opsional"],
  },
  {
    id: "cardio",
    title: "Cardio ringan",
    description: "Jaga konsisten, bakar kalori, dan bantu recovery aktif.",
    difficulty: "easy",
    role: "daily",
    tags: ["cardio", "recovery"],
    subtasks: ["Pemanasan", "Cardio 20-30 menit", "Pendinginan"],
  },
  {
    id: "custom",
    title: "Custom session",
    description: "Mulai dari kosong untuk target gym versi kamu sendiri.",
    difficulty: "normal",
    role: "standard",
    tags: ["gym"],
    subtasks: [],
  },
];

const ROLE_OPTIONS: Array<{ id: QuestRole; label: string; hint: string; icon: typeof Target }> = [
  { id: "standard", label: "Sesi utama", hint: "buat latihan hari ini", icon: Dumbbell },
  { id: "daily", label: "Ringan", hint: "buat cardio / recovery", icon: Flame },
  { id: "boss-step", label: "Target minggu ini", hint: "buat sesi berat", icon: Sword },
];

const EXAMPLE_TITLES = ["Chest + trisep 60 menit", "Back day habis kerja", "Leg day fokus squat", "Cardio incline 25 menit"];

function dedupeTags(tags: string[]) {
  return Array.from(new Set(tags.map((tag) => tag.trim()).filter(Boolean)));
}

function addDays(base: Date, days: number) {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next;
}

function buildSubtasks(items: string[]): Subtask[] {
  return items.map((title) => ({
    id: createId("subtask"),
    title,
    completed: false,
  }));
}

function difficultyCopy(value: QuestDifficulty) {
  switch (value) {
    case "easy":
      return { label: "Santai", hint: "cepat dan ringan" };
    case "normal":
      return { label: "Serius", hint: "latihan standar" };
    case "hard":
      return { label: "Ganas", hint: "sesi berat" };
    default:
      return { label: "Serius", hint: "latihan standar" };
  }
}

export function QuestCreateDialog({
  open,
  onClose,
  onCreate,
  defaultDueDate,
  weeklyBossGoal,
}: QuestCreateDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState<QuestDifficulty>("normal");
  const [dueDate, setDueDate] = useState<string | undefined>(undefined);
  const [questRole, setQuestRole] = useState<QuestRole>("standard");
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtask, setNewSubtask] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<string>("custom");
  const [showOptional, setShowOptional] = useState(false);
  const [customXP, setCustomXP] = useState<number | "">(getXPForDifficulty("normal"));

  useEffect(() => {
    if (!open) return;
    setDueDate(defaultDueDate);
  }, [open, defaultDueDate]);

  useEffect(() => {
    if (open) return;
    resetForm();
  }, [open]);

  const suggestedXP = useMemo(() => getXPForDifficulty(difficulty), [difficulty]);
  const xpReward = typeof customXP === "number" && Number.isFinite(customXP)
    ? Math.max(5, Math.min(500, Math.round(customXP)))
    : suggestedXP;
  const dueDateValue = (dueDate ? isoToLocalDateKey(dueDate) : null) || "";

  function resetForm() {
    setTitle("");
    setDescription("");
    setDifficulty("normal");
    setDueDate(undefined);
    setQuestRole("standard");
    setTags([]);
    setNewTag("");
    setSubtasks([]);
    setNewSubtask("");
    setSelectedPreset("custom");
    setShowOptional(false);
    setCustomXP(getXPForDifficulty("normal"));
  }

  function applyPreset(preset: SessionPreset) {
    setSelectedPreset(preset.id);
    setQuestRole(preset.role);
    setDifficulty(preset.difficulty);
    setCustomXP(getXPForDifficulty(preset.difficulty));
    setTitle(preset.id === "custom" ? "" : preset.title);
    setDescription(preset.description);
    setTags(dedupeTags(preset.tags));
    setSubtasks(buildSubtasks(preset.subtasks));
    if (preset.role === "daily") {
      setDueDate(makeDueDateISO(new Date()));
    }
  }

  const handleAddTag = (value?: string) => {
    const trimmed = (value ?? newTag).trim();
    if (!trimmed) return;
    if (tags.includes(trimmed)) {
      setNewTag("");
      return;
    }
    setTags((current) => [...current, trimmed]);
    setNewTag("");
  };

  const handleRemoveTag = (tag: string) => {
    setTags((current) => current.filter((item) => item !== tag));
  };

  const handleAddSubtask = (value?: string) => {
    const trimmed = (value ?? newSubtask).trim();
    if (!trimmed) return;
    setSubtasks((current) => [
      ...current,
      {
        id: createId("subtask"),
        title: trimmed,
        completed: false,
      },
    ]);
    setNewSubtask("");
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks((current) => current.filter((subtask) => subtask.id !== id));
  };

  const applyDuePreset = (preset: "today" | "tomorrow" | "weekend") => {
    const now = new Date();
    const nextDate =
      preset === "today"
        ? now
        : preset === "tomorrow"
          ? addDays(now, 1)
          : addDays(now, Math.max(1, 6 - now.getDay()));
    setDueDate(makeDueDateISO(nextDate));
  };

  const handleCreate = () => {
    const questTags = dedupeTags([
      ...tags,
      ...(questRole === "daily" ? ["ringan"] : []),
      ...(questRole === "boss-step" ? ["heavy day"] : []),
      ...(selectedPreset !== "custom" ? [selectedPreset] : []),
    ]);

    const resolvedDueDate = dueDate || (questRole === "daily" ? makeDueDateISO(new Date()) : undefined);

    const quest: Quest = {
      id: createId("quest"),
      title: title.trim() || "Latihan gym",
      description: description.trim() || undefined,
      difficulty,
      status: "pending",
      xpReward,
      dueDate: resolvedDueDate,
      tags: questTags,
      subtasks,
      createdAt: new Date().toISOString(),
      isDaily: questRole === "daily",
      isWeekly: questRole === "boss-step",
    };

    onCreate(quest);
    resetForm();
    onClose();
  };

  const difficultyMeta = difficultyCopy(difficulty);
  const canCreate = title.trim().length > 0 || description.trim().length > 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent className="max-h-[96dvh] w-[min(98vw,1320px)] overflow-y-auto border-border/60 bg-background/95 p-0 pointer-events-auto">
        <DialogHeader className="border-b border-border/60 px-5 pb-4 pt-5 sm:px-6">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 text-primary">
              <Dumbbell className="h-5 w-5" />
            </span>
            Buat quest gym cepat
          </DialogTitle>
          <p className="mt-2 text-sm text-muted-foreground">
            Cukup pilih tipe latihan, isi nama sesi, lalu simpan. Detail lain opsional.
          </p>
        </DialogHeader>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className="rounded-[28px] border border-primary/20 bg-gradient-to-br from-purple-500/12 via-background to-cyan-500/12 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Quick pick</div>
                <div className="mt-1 text-lg font-semibold">Pilih template latihan</div>
              </div>
              <Badge variant="secondary" className="rounded-full px-3 py-1">
                <Sparkles className="mr-1 h-3.5 w-3.5" />
                lebih cepat
              </Badge>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {SESSION_PRESETS.map((preset) => {
                const active = selectedPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={cn(
                      "rounded-3xl border p-4 text-left transition-all",
                      active
                        ? "border-primary bg-primary/10 shadow-[0_0_0_1px_rgba(139,92,246,0.22)]"
                        : "border-border/60 bg-background/40 hover:border-primary/35 hover:bg-primary/5",
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1 text-base font-semibold leading-snug break-words">{preset.title}</div>
                      <Badge variant="outline" className="rounded-full capitalize">
                        {difficultyCopy(preset.difficulty).label}
                      </Badge>
                    </div>
                    <p className="mt-2 break-words text-sm leading-6 text-muted-foreground">{preset.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {questRole === "boss-step" && weeklyBossGoal ? (
            <div className="rounded-3xl border border-cyan-500/20 bg-cyan-500/10 p-4 text-sm text-cyan-50/90">
              <div className="font-medium text-cyan-50">Target mingguan aktif</div>
              <p className="mt-1">{weeklyBossGoal}</p>
            </div>
          ) : null}

          <div className="space-y-5">
            <div className="space-y-5">
              <div className="rounded-[28px] border border-border/60 bg-card/45 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Label htmlFor="new-quest-title" className="text-base font-semibold">
                      Nama sesi atau target
                    </Label>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Pakai nama yang langsung kebayang. Contoh: chest day 60 menit.
                    </p>
                  </div>
                  <Badge variant="outline" className="rounded-full px-3 py-1">
                    +{xpReward} XP
                  </Badge>
                </div>

                <Input
                  id="new-quest-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Contoh: Pull day habis kerja"
                  className="mt-4 h-12 rounded-2xl text-base"
                />

                <div className="mt-3 flex flex-wrap gap-2">
                  {EXAMPLE_TITLES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTitle(item)}
                      className="rounded-full border border-border/60 bg-background/50 px-3 py-2 text-left text-sm leading-5 transition hover:border-primary/40 hover:bg-primary/5 break-words"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-[28px] border border-border/60 bg-card/45 p-4 sm:p-5">
                <div className="flex items-center gap-2 font-semibold">
                  <Target className="h-4 w-4 text-primary" />
                  Tipe quest
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {ROLE_OPTIONS.map(({ id, label, hint, icon: Icon }) => {
                    const active = questRole === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setQuestRole(id)}
                        className={cn(
                          "rounded-2xl border p-4 text-left transition-all min-w-0",
                          active
                            ? "border-primary bg-primary/10 shadow-[0_0_0_1px_rgba(139,92,246,0.18)]"
                            : "border-border/60 bg-background/35 hover:border-primary/35",
                        )}
                      >
                        <Icon className="h-5 w-5 text-primary" />
                        <div className="mt-3 font-medium break-words">{label}</div>
                        <p className="mt-1 break-words text-xs leading-5 text-muted-foreground">{hint}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[28px] border border-border/60 bg-card/35 p-3 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-base font-semibold">Pengaturan inti quest</div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Semua card dibuat horizontal biar teks tetap mendatar, tombol lebih besar, dan kamu tinggal scroll ke samping kalau perlu.
                    </p>
                  </div>
                  <Badge variant="outline" className="rounded-full px-3 py-1">
                    scroll horizontal
                  </Badge>
                </div>

                <div className="-mx-1 mt-4 overflow-x-auto pb-2 [scrollbar-width:thin]">
                  <div className="flex min-w-max gap-4 px-1">
                    <div className="w-[min(84vw,380px)] flex-none rounded-[28px] border border-border/60 bg-card/55 p-4 sm:p-5">
                      <div className="flex items-center gap-2 font-semibold">
                        <Flame className="h-4 w-4 text-primary" />
                        Intensitas
                      </div>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">Pilih level sesi. Label dibuat mendatar supaya mudah dibaca.</p>
                      <div className="mt-4 grid grid-cols-3 gap-3">
                        {(["easy", "normal", "hard"] as const).map((item) => {
                          const meta = difficultyCopy(item);
                          const active = difficulty === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => {
                                setDifficulty(item);
                              }}
                              className={cn(
                                "flex min-h-[112px] w-full flex-col items-center justify-center rounded-2xl border px-4 py-4 text-center transition-all",
                                active
                                  ? "border-primary bg-primary/10 text-foreground"
                                  : "border-border/60 bg-background/35 text-muted-foreground hover:border-primary/35",
                              )}
                            >
                              <div className="text-lg font-semibold">{meta.label}</div>
                              <div className="mt-2 text-sm leading-5">{meta.hint}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="w-[min(84vw,420px)] flex-none rounded-[28px] border border-border/60 bg-card/55 p-4 sm:p-5">
                      <div className="flex items-center gap-2 font-semibold">
                        <Sparkles className="h-4 w-4 text-primary" />
                        XP quest
                      </div>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">XP sepenuhnya bisa kamu atur sendiri. Intensitas cuma jadi saran awal, bukan penentu final.</p>
                      <div className="mt-4 grid grid-cols-3 gap-3">
                        {[10, suggestedXP, Math.min(150, suggestedXP + 25)].map((value, index) => (
                          <Button
                            key={`${value}-${index}`}
                            type="button"
                            size="sm"
                            variant={xpReward === value ? "default" : "outline"}
                            className="h-14 w-full rounded-2xl px-4 text-center text-base font-semibold"
                            onClick={() => setCustomXP(value)}
                          >
                            {value} XP
                          </Button>
                        ))}
                      </div>
                      <div className="mt-4 space-y-3">
                        <div>
                          <Label htmlFor="new-quest-xp">XP manual</Label>
                          <Input
                            id="new-quest-xp"
                            type="number"
                            min={5}
                            max={500}
                            step={5}
                            inputMode="numeric"
                            value={customXP}
                            onChange={(event) => {
                              const value = event.target.value;
                              setCustomXP(value === "" ? "" : Number(value));
                            }}
                            className="mt-2 h-12 min-w-0 rounded-2xl px-4 text-base"
                          />
                        </div>
                        <div className="rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 text-center text-lg font-semibold text-primary">
                          Reward akhir: +{xpReward} XP
                        </div>
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">Saran default saat ini: {suggestedXP} XP untuk intensitas {difficultyMeta.label.toLowerCase()}.</p>
                    </div>

                    <div className="w-[min(84vw,420px)] flex-none rounded-[28px] border border-border/60 bg-card/55 p-4 sm:p-5">
                      <div className="flex items-center gap-2 font-semibold">
                        <CalendarDays className="h-4 w-4 text-primary" />
                        Jadwal
                      </div>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">Pilih tanggal manual atau pakai tombol cepat. Semua tombol dibuat besar supaya gampang dipencet.</p>
                      <Input
                        id="new-quest-due-date"
                        type="date"
                        value={dueDateValue}
                        onChange={(event) => {
                          const value = event.target.value;
                          if (!value) {
                            setDueDate(undefined);
                            return;
                          }
                          const [year, month, day] = value.split("-").map((part) => parseInt(part, 10));
                          const localDate = new Date(year, (month || 1) - 1, day || 1);
                          setDueDate(makeDueDateISO(localDate));
                        }}
                        className="mt-4 h-12 rounded-2xl"
                      />
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <Button type="button" size="sm" variant="outline" className="h-14 w-full rounded-2xl px-4 text-center text-base" onClick={() => applyDuePreset("today")}>
                          Hari ini
                        </Button>
                        <Button type="button" size="sm" variant="outline" className="h-14 w-full rounded-2xl px-4 text-center text-base" onClick={() => applyDuePreset("tomorrow")}>
                          Besok
                        </Button>
                        <Button type="button" size="sm" variant="outline" className="h-14 w-full rounded-2xl px-4 text-center text-base" onClick={() => applyDuePreset("weekend")}>
                          Weekend
                        </Button>
                        <Button type="button" size="sm" variant={dueDate ? "secondary" : "ghost"} className="h-14 w-full rounded-2xl px-4 text-center text-base" onClick={() => setDueDate(undefined)}>
                          Hapus
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Collapsible open={showOptional} onOpenChange={setShowOptional}>
                <div className="rounded-[28px] border border-border/60 bg-card/45 p-4 sm:p-5">
                  <CollapsibleTrigger asChild>
                    <button type="button" className="flex w-full items-center justify-between gap-3 text-left">
                      <div>
                        <div className="text-base font-semibold">Detail opsional</div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Isi kalau mau tambah catatan, langkah, atau tag. Kalau tidak, langsung simpan juga bisa.
                        </p>
                      </div>
                      <span className={cn("rounded-full border border-border/60 p-2 transition", showOptional && "rotate-180") }>
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </button>
                  </CollapsibleTrigger>

                  <CollapsibleContent className="pt-4">
                    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                      <div>
                        <Label htmlFor="new-quest-description">Catatan singkat</Label>
                        <Textarea
                          id="new-quest-description"
                          value={description}
                          onChange={(event) => setDescription(event.target.value)}
                          placeholder="Contoh: fokus progressive overload atau jangan skip warm up."
                          rows={3}
                          className="mt-2 rounded-2xl"
                        />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 font-semibold">
                          <CheckCheck className="h-4 w-4 text-primary" />
                          Langkah latihan
                        </div>
                        <div className="mt-3 flex gap-2">
                          <Input
                            value={newSubtask}
                            onChange={(event) => setNewSubtask(event.target.value)}
                            placeholder="Tambah langkah, misalnya warm up"
                            className="rounded-2xl"
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                handleAddSubtask();
                              }
                            }}
                          />
                          <Button onClick={() => handleAddSubtask()} size="sm" type="button" className="rounded-2xl">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>

                        {subtasks.length > 0 ? (
                          <div className="mt-3 space-y-2">
                            {subtasks.map((subtask, index) => (
                              <div
                                key={subtask.id}
                                className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-background/50 p-3 min-w-0"
                              >
                                <div>
                                  <div className="text-xs text-muted-foreground">Step {index + 1}</div>
                                  <div className="break-words">{subtask.title}</div>
                                </div>
                                <button type="button" onClick={() => handleRemoveSubtask(subtask.id)}>
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      <div>
                        <Label>Tag cepat</Label>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {QUICK_TAGS.map((tag) => (
                            <Button
                              key={tag}
                              type="button"
                              size="sm"
                              variant={tags.includes(tag) ? "default" : "outline"}
                              className="min-w-0 max-w-full rounded-full whitespace-normal break-words text-left"
                              onClick={() => (tags.includes(tag) ? handleRemoveTag(tag) : handleAddTag(tag))}
                            >
                              {tag}
                            </Button>
                          ))}
                        </div>

                        <div className="mt-3 flex gap-2">
                          <Input
                            value={newTag}
                            onChange={(event) => setNewTag(event.target.value)}
                            placeholder="Tambah tag sendiri"
                            className="rounded-2xl"
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                handleAddTag();
                              }
                            }}
                          />
                          <Button onClick={() => handleAddTag()} size="sm" type="button" className="rounded-2xl">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            </div>

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
              <div className="rounded-[28px] border border-primary/20 bg-gradient-to-br from-purple-500/14 via-background to-cyan-500/14 p-5">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Preview</div>
                <div className="mt-3 text-xl font-semibold leading-tight">{title.trim() || "Nama sesi kamu akan muncul di sini"}</div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {description.trim() || "Bisa dibiarkan kosong kalau kamu cuma mau bikin sesi cepat."}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge className="max-w-full rounded-full border-primary/20 bg-primary/10 text-primary whitespace-normal break-words text-left">{difficultyMeta.label}</Badge>
                  <Badge variant="outline" className="min-w-0 max-w-full rounded-full whitespace-normal break-words text-left">+{xpReward} XP</Badge>
                  <Badge variant="outline" className="min-w-0 max-w-full rounded-full whitespace-normal break-words text-left">
                    {questRole === "daily" ? "Ringan" : questRole === "boss-step" ? "Target minggu ini" : "Sesi utama"}
                  </Badge>
                </div>

                <div className="mt-4 rounded-2xl bg-background/60 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tanggal</span>
                    <span>{dueDateValue || "Belum dipilih"}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Langkah</span>
                    <span>{subtasks.length || "-"}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tag</span>
                    <span>{tags.length || "-"}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] border border-border/60 bg-card/45 p-5">
                <div className="text-sm font-semibold">Biar makin simpel</div>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <li>• Isi nama sesi dulu, sisanya bisa nanti.</li>
                  <li>• Untuk latihan biasa, cukup pilih intensitas dan jadwal.</li>
                  <li>• Pakai detail opsional cuma kalau memang butuh breakdown.</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 z-20 -mx-1 flex flex-col gap-3 rounded-2xl border border-border/60 bg-background/95 px-2 pb-2 pt-3 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full text-sm text-muted-foreground sm:w-auto">
              {canCreate ? "Quest siap disimpan." : "Isi minimal nama sesi atau catatan singkat."}
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Button
                variant="outline"
                type="button"
                onClick={() => {
                  resetForm();
                  onClose();
                }}
                className="h-11 w-full rounded-2xl sm:w-auto"
              >
                Tutup
              </Button>
              <Button
                type="button"
                onClick={handleCreate}
                disabled={!canCreate}
                className="h-11 w-full rounded-2xl bg-gradient-to-r from-purple-500 to-cyan-500 text-white sm:w-auto"
              >
                Simpan quest
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
