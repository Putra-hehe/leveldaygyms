import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Dumbbell,
  LucideIcon,
  Palette,
  Shield,
  Sword,
  Target,
  Zap,
} from "lucide-react";

import { BrandMark } from "../components/BrandMark";
import { CinematicGymArt, GymArtVariant } from "../components/CinematicGymArt";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { cn } from "../components/ui/utils";
import { UserClass } from "../types";
import { GoalTrackId, GOAL_TRACKS, USER_CLASS_META } from "../utils/product";

interface OnboardingPageProps {
  onComplete: (
    userClass: UserClass,
    goal: string,
    schedule: string[],
    priorityMuscles: string[],
    trainingStyle: string,
  ) => void;
}

const weekDays = [
  { id: "Mon", label: "Sen" },
  { id: "Tue", label: "Sel" },
  { id: "Wed", label: "Rab" },
  { id: "Thu", label: "Kam" },
  { id: "Fri", label: "Jum" },
  { id: "Sat", label: "Sab" },
  { id: "Sun", label: "Min" },
] as const;

const muscleOptions = [
  "Dada",
  "Punggung",
  "Bahu",
  "Bisep",
  "Trisep",
  "Inti/Perut",
  "Kuadrisep",
  "Hamstring",
  "Glutes",
  "Betis",
] as const;

const goalCards: Array<{ id: GoalTrackId; icon: LucideIcon }> = [
  { id: "assignments", icon: Dumbbell },
  { id: "exam-prep", icon: Target },
  { id: "consistency", icon: Shield },
  { id: "portfolio", icon: Palette },
  { id: "fitness", icon: Sword },
];

const protocolOptions = [
  {
    id: "balanced",
    title: "Balanced split",
    description: "Mau progres yang rapi, recovery aman, dan flow mingguan stabil.",
    accent: "from-violet-500/20 to-cyan-500/10",
  },
  {
    id: "power",
    title: "Power focus",
    description: "Lebih cocok kalau kamu suka lift utama, angka, dan dorongan kekuatan.",
    accent: "from-amber-500/20 to-orange-500/10",
  },
  {
    id: "pump",
    title: "Pump focus",
    description: "Buat yang lebih termotivasi oleh volume, koneksi otot, dan visual progress.",
    accent: "from-fuchsia-500/20 to-purple-500/10",
  },
] as const;

const classCards: Array<{ id: UserClass; icon: LucideIcon; gradient: string }> = [
  { id: "scholar", icon: BookOpen, gradient: "from-sky-500 to-cyan-500" },
  { id: "creator", icon: Palette, gradient: "from-purple-500 to-fuchsia-500" },
  { id: "warrior", icon: Sword, gradient: "from-orange-500 to-red-500" },
];

const stepMeta: { id: string; title: string; description: string; art: GymArtVariant }[] = [
  {
    id: "goal",
    title: "Pemain terdeteksi",
    description: "Pilih jalur progress utama supaya quest awal dan dashboard terasa personal.",
    art: "ascension",
  },
  {
    id: "muscles",
    title: "Prioritas build",
    description: "Pilih sampai 3 kelompok otot utama untuk jadi highlight di flow app.",
    art: "targets",
  },
  {
    id: "schedule",
    title: "Mission cadence",
    description: "Tentukan hari latihan paling realistis agar ritme tidak cepat putus.",
    art: "planner",
  },
  {
    id: "protocol",
    title: "Sistem progres",
    description: "Tentukan gaya program yang paling enak dipakai setiap minggu.",
    art: "eruption",
  },
  {
    id: "class",
    title: "Identity lock",
    description: "Pilih cara aplikasi bicara dan mendorongmu setiap hari.",
    art: "settings",
  },
];

function pillClass(active: boolean) {
  return cn(
    "rounded-[22px] border px-4 py-4 text-left transition-all",
    active
      ? "border-cyan-400/30 bg-cyan-500/12 text-white shadow-[0_16px_40px_rgba(34,211,238,0.08)]"
      : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-violet-400/30 hover:bg-white/[0.06]",
  );
}

export function OnboardingPage({ onComplete }: OnboardingPageProps) {
  const [step, setStep] = useState(0);
  const [selectedGoal, setSelectedGoal] = useState<GoalTrackId | null>(null);
  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<string[]>([]);
  const [selectedProtocol, setSelectedProtocol] = useState<string>("balanced");
  const [selectedClass, setSelectedClass] = useState<UserClass | null>(null);

  const currentMeta = stepMeta[step];
  const progress = ((step + 1) / stepMeta.length) * 100;
  const selectedGoalMeta = selectedGoal ? GOAL_TRACKS[selectedGoal] : null;
  const selectedProtocolMeta = protocolOptions.find((option) => option.id === selectedProtocol);

  const canProceed = useMemo(() => {
    if (step === 0) return !!selectedGoal;
    if (step === 1) return selectedMuscles.length > 0;
    if (step === 2) return selectedSchedule.length > 0;
    if (step === 3) return !!selectedProtocol;
    if (step === 4) return !!selectedClass;
    return false;
  }, [step, selectedGoal, selectedMuscles.length, selectedSchedule.length, selectedProtocol, selectedClass]);

  const handleNext = () => {
    if (step < stepMeta.length - 1) {
      setStep((current) => current + 1);
      return;
    }

    if (selectedGoal && selectedClass) {
      onComplete(
        selectedClass,
        selectedGoal,
        selectedSchedule,
        selectedMuscles,
        selectedProtocol,
      );
    }
  };

  const toggleMuscle = (muscle: string) => {
    setSelectedMuscles((current) => {
      if (current.includes(muscle)) return current.filter((item) => item !== muscle);
      if (current.length >= 3) return [...current.slice(1), muscle];
      return [...current, muscle];
    });
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="ambient-orb left-[-4rem] top-[5rem] h-72 w-72 bg-violet-500/40" />
      <div className="ambient-orb right-[-3rem] top-[10rem] h-72 w-72 bg-cyan-400/30" />

      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <BrandMark size="sm" showTagline />
          <div className="system-chip">
            Setup mission {step + 1}/{stepMeta.length}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr] xl:items-start">
          <Card className="p-5 sm:p-6">
            <div className="space-y-5">
              <div>
                <div className="scene-kicker">Tujuan misi</div>
                <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">Bikin alur masuk yang terasa seperti ranked gym app.</h1>
                <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
                  Firebase tetap dipakai untuk backend dan database. Yang diubah di sini adalah cara app mengenal gaya latihanmu, fokus ototmu, dan ritme mingguanmu.
                </p>
              </div>

              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Progress setup</div>
                  <div className="text-sm text-slate-300">{Math.round(progress)}%</div>
                </div>
                <Progress value={progress} className="mt-3" />
              </div>

              <div className="space-y-3">
                {stepMeta.map((item, index) => {
                  const active = step === index;
                  const done = step > index;
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "rounded-[24px] border p-4 transition-all",
                        active ? "border-violet-400/30 bg-violet-500/10" : "border-white/10 bg-white/[0.03]",
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl border text-sm font-semibold",
                          done ? "border-cyan-300/30 bg-cyan-500/15 text-cyan-100" : active ? "border-violet-300/30 bg-violet-500/15 text-white" : "border-white/10 bg-white/[0.05] text-slate-300",
                        )}>
                          {done ? <Check className="h-4 w-4" /> : index + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-white">{item.title}</div>
                          <div className="mt-1 text-sm leading-6 text-slate-400">{item.description}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <CinematicGymArt
                variant={currentMeta.art}
                compact
                caption={currentMeta.title}
                subcaption={currentMeta.description}
              />

              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-300">
                <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Snapshot build</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedGoalMeta ? <span className="system-chip border-violet-400/20 bg-violet-500/10">{selectedGoalMeta.shortLabel}</span> : null}
                  {selectedMuscles.map((item) => (
                    <span key={item} className="system-chip border-cyan-400/20 bg-cyan-500/10">{item}</span>
                  ))}
                  {selectedSchedule.length ? <span className="system-chip">{selectedSchedule.length} hari latihan</span> : null}
                  {selectedProtocolMeta ? <span className="system-chip">{selectedProtocolMeta.title}</span> : null}
                  {selectedClass ? <span className="system-chip">{USER_CLASS_META[selectedClass].label}</span> : null}
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6 lg:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="scene-kicker">{currentMeta.title}</div>
                <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">{currentMeta.description}</h2>
              </div>
              <div className="system-chip">{step + 1} / {stepMeta.length}</div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentMeta.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="mt-6"
              >
                {step === 0 ? (
                  <div className="space-y-4">
                    <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-sm leading-7 text-slate-300">
                      Pilih jalur utama supaya dashboard, quest awal, dan weekly mission lebih relevan dari hari pertama.
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      {goalCards.map((card) => {
                        const Icon = card.icon;
                        const meta = GOAL_TRACKS[card.id];
                        const active = selectedGoal === card.id;
                        return (
                          <button key={card.id} type="button" onClick={() => setSelectedGoal(card.id)} className={pillClass(active)}>
                            <div className="flex items-center gap-3">
                              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05]">
                                <Icon className="h-5 w-5 text-cyan-200" />
                              </div>
                              <div>
                                <div className="font-medium text-white">{meta.shortLabel}</div>
                                <div className="text-sm text-slate-400">{meta.label}</div>
                              </div>
                            </div>
                            <p className="mt-4 text-sm leading-6 text-slate-300">{meta.description}</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {meta.examples.map((example) => (
                                <span key={example} className="rounded-full border border-white/10 bg-black/20 px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-slate-300">
                                  {example}
                                </span>
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {step === 1 ? (
                  <div className="space-y-4">
                    <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-sm leading-7 text-slate-300">
                      Pilih sampai 3 fokus otot. Urutan akan dipakai untuk membuat highlight di dashboard dan starter quest fokusmu.
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {muscleOptions.map((muscle) => {
                        const active = selectedMuscles.includes(muscle);
                        return (
                          <button key={muscle} type="button" onClick={() => toggleMuscle(muscle)} className={pillClass(active)}>
                            <div className="flex items-center justify-between gap-3">
                              <div className="min-w-0 text-left font-medium text-white">{muscle}</div>
                              <div className={cn("flex h-8 w-8 items-center justify-center rounded-full border", active ? "border-cyan-300/30 bg-cyan-500/15 text-cyan-100" : "border-white/10 bg-white/[0.04] text-slate-400")}>
                                {active ? <Check className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <div className="text-sm text-slate-400">Maksimal 3 pilihan. Kalau pilih lebih, sistem otomatis mengganti yang paling lama.</div>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="space-y-4">
                    <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-sm leading-7 text-slate-300">
                      Jangan pilih jadwal ideal. Pilih jadwal yang paling mungkin benar-benar kamu jalani tiap minggu.
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
                      {weekDays.map((day) => {
                        const active = selectedSchedule.includes(day.id);
                        return (
                          <button
                            key={day.id}
                            type="button"
                            onClick={() =>
                              setSelectedSchedule((current) =>
                                current.includes(day.id) ? current.filter((item) => item !== day.id) : [...current, day.id],
                              )
                            }
                            className={pillClass(active)}
                          >
                            <div className="text-center">
                              <div className="text-lg font-semibold text-white">{day.label}</div>
                              <div className="mt-1 text-[11px] uppercase tracking-[0.18em] text-slate-400">{day.id}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {step === 3 ? (
                  <div className="space-y-4">
                    <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-sm leading-7 text-slate-300">
                      Ini bukan mengunci program selamanya. Ini hanya menentukan nuansa starter plan, copywriting, dan highlight metrik awal.
                    </div>
                    <div className="grid gap-3 lg:grid-cols-3">
                      {protocolOptions.map((option) => {
                        const active = selectedProtocol === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setSelectedProtocol(option.id)}
                            className={cn(
                              "rounded-[24px] border bg-gradient-to-br p-5 text-left transition-all",
                              active ? "border-cyan-400/30 from-cyan-500/15 to-violet-500/10" : `border-white/10 ${option.accent}`,
                            )}
                          >
                            <div className="text-lg font-semibold text-white">{option.title}</div>
                            <div className="mt-2 text-sm leading-6 text-slate-300">{option.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {step === 4 ? (
                  <div className="space-y-4">
                    <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-sm leading-7 text-slate-300">
                      Pilih persona yang paling mendekati cara kamu mau dibimbing. Ini menentukan tone onboarding, ritual, dan beberapa highlight di dashboard.
                    </div>
                    <div className="grid gap-3 lg:grid-cols-3">
                      {classCards.map((card) => {
                        const Icon = card.icon;
                        const meta = USER_CLASS_META[card.id];
                        const active = selectedClass === card.id;
                        return (
                          <button
                            key={card.id}
                            type="button"
                            onClick={() => setSelectedClass(card.id)}
                            className={pillClass(active)}
                          >
                            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.gradient}`}>
                              <Icon className="h-5 w-5 text-white" />
                            </div>
                            <div className="mt-4 text-lg font-semibold text-white">{meta.label}</div>
                            <div className="mt-1 text-sm text-slate-400">{meta.identity}</div>
                            <p className="mt-3 text-sm leading-6 text-slate-300">{meta.description}</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {meta.strengths.map((strength) => (
                                <span key={strength} className="rounded-full border border-white/10 bg-black/20 px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-slate-300">
                                  {strength}
                                </span>
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
              <Button variant="outline" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}>
                <ArrowLeft className="h-4 w-4" />
                Kembali
              </Button>

              <Button onClick={handleNext} disabled={!canProceed} className="hero-shimmer px-6">
                {step === stepMeta.length - 1 ? (
                  <>
                    <Check className="h-4 w-4" />
                    Masuk ke aplikasi
                  </>
                ) : (
                  <>
                    Lanjutkan
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
