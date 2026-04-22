import { useEffect, useMemo, useState } from "react";
import { Bell, Download, LogOut, ShieldCheck, Sparkles, User as UserIcon } from "lucide-react";

import { SystemPanel } from "../components/SystemPanel";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Separator } from "../components/ui/separator";
import { Switch } from "../components/ui/switch";
import { User } from "../types";
import { APP_NAME, APP_TAGLINE, getGoalTrackMeta, getUserClassMeta } from "../utils/product";

interface SettingsPageProps {
  user: User;
  onLogout: () => void | Promise<void>;
  onUpdateProfile: (name: string, email: string) => void;
  onExportData: () => void;
}

export function SettingsPage({ user, onLogout, onUpdateProfile, onExportData }: SettingsPageProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [questReminder, setQuestReminder] = useState(true);
  const [habitReminder, setHabitReminder] = useState(true);
  const [levelCelebration, setLevelCelebration] = useState(true);
  const [focusReminder, setFocusReminder] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
  }, [user.name, user.email]);

  const classMeta = getUserClassMeta(user.userClass);
  const goalMeta = getGoalTrackMeta(user.goalTrack);
  const hasProfileChanges = name.trim() !== user.name || email.trim() !== user.email;
  const scheduleCount = user.weeklySchedule?.length ?? 0;
  const priorityMuscles = user.priorityMuscles ?? [];

  const preferenceSummary = useMemo(() => {
    return [
      questReminder ? "quest reminder aktif" : null,
      habitReminder ? "habit reminder aktif" : null,
      focusReminder ? "timer reminder aktif" : null,
      levelCelebration ? "level celebration aktif" : null,
    ].filter(Boolean) as string[];
  }, [questReminder, habitReminder, focusReminder, levelCelebration]);

  return (
    <div className="app-page-shell mobile-safe-shell space-y-6">
      <SystemPanel
        kicker="Control core"
        title={<>Profil, ritme latihan, dan preferensi dibuat <span className="text-gradient">lebih rapi dan lebih nyaman dilihat</span>.</>}
        description="Halaman settings disamakan stylenya dengan halaman lain: ada hero visual, chips identitas, ringkasan program, lalu blok pengaturan yang enak disentuh di mobile. Firebase tetap jadi sumber data utama untuk user profile dan state aplikasi."
        artVariant="settings"
        artCaption="Control core"
        artSubcaption="Profile, build focus, dan preferensi harian."
        chips={[
          <span key="class" className="system-chip">{classMeta.label}</span>,
          <span key="goal" className="system-chip border-violet-400/20 bg-violet-500/10">{goalMeta.shortLabel}</span>,
          user.trainingStyle ? <span key="style" className="system-chip border-cyan-400/20 bg-cyan-500/10">{user.trainingStyle}</span> : <span key="style-fallback" className="system-chip">balanced</span>,
        ]}
        stats={[
          { label: "Level", value: user.level, detail: `${user.totalXP} total XP` },
          { label: "Hari latihan", value: scheduleCount, detail: "jadwal per minggu" },
          { label: "Priority build", value: priorityMuscles.length || 0, detail: "kelompok otot" },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <Card className="p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-cyan-100">
                <UserIcon className="h-5 w-5" />
              </div>
              <div>
                <div className="scene-kicker">Profile edit</div>
                <h2 className="mt-1 text-2xl font-semibold text-white">Data profil utama</h2>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama</Label>
                <Input id="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama kamu" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                  <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Identity</div>
                  <div className="mt-3 text-lg font-semibold text-white">{classMeta.label}</div>
                  <p className="mt-2 text-sm leading-7 text-slate-300">{classMeta.description}</p>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                  <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Goal track</div>
                  <div className="mt-3 text-lg font-semibold text-white">{goalMeta.shortLabel}</div>
                  <p className="mt-2 text-sm leading-7 text-slate-300">{goalMeta.description}</p>
                </div>
              </div>

              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Ritual harian</div>
                <div className="mt-3 text-sm leading-7 text-slate-300">{user.dailyGoal || classMeta.ritual}</div>
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={() => onUpdateProfile(name.trim() || user.name, email.trim() || user.email)}
                  disabled={!hasProfileChanges}
                >
                  Simpan perubahan
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-violet-100">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <div className="scene-kicker">Simple notifications</div>
                <h2 className="mt-1 text-2xl font-semibold text-white">Pengingat yang tidak terasa ramai</h2>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {[
                {
                  title: "Pengingat latihan",
                  description: "Bantu kamu ingat sesi gym yang memang sudah direncanakan.",
                  checked: questReminder,
                  onChange: setQuestReminder,
                },
                {
                  title: "Pengingat habit",
                  description: "Menjaga ritual kecil tetap hidup walau lagi sibuk.",
                  checked: habitReminder,
                  onChange: setHabitReminder,
                },
                {
                  title: "Notifikasi XP dan level",
                  description: "Biar progress terasa hidup tanpa bikin layar penuh noise.",
                  checked: levelCelebration,
                  onChange: setLevelCelebration,
                },
                {
                  title: "Pengingat timer",
                  description: "Mengingatkan buat lanjut setelah jeda terlalu lama.",
                  checked: focusReminder,
                  onChange: setFocusReminder,
                },
              ].map((item, index) => (
                <div key={item.title}>
                  <div className="flex items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-4">
                    <div>
                      <p className="font-medium text-white">{item.title}</p>
                      <p className="mt-1 text-sm leading-7 text-slate-300">{item.description}</p>
                    </div>
                    <Switch checked={item.checked} onCheckedChange={item.onChange} />
                  </div>
                  {index < 3 ? <Separator className="my-3 bg-white/6" /> : null}
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-emerald-100">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="scene-kicker">Build summary</div>
                <h2 className="mt-1 text-2xl font-semibold text-white">Ringkasan build kamu</h2>
              </div>
            </div>

            <div className="mt-6 grid gap-4">
              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Training style</div>
                <div className="mt-2 text-lg font-semibold text-white">{user.trainingStyle || "balanced"}</div>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Priority muscles</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {priorityMuscles.length ? priorityMuscles.map((muscle) => (
                    <span key={muscle} className="system-chip border-cyan-400/20 bg-cyan-500/10 text-cyan-100">{muscle}</span>
                  )) : <span className="text-sm text-slate-300">Belum ada prioritas otot.</span>}
                </div>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Weekly schedule</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(user.weeklySchedule ?? []).map((day) => (
                    <span key={day} className="system-chip">{day}</span>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-cyan-100">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="scene-kicker">Preference state</div>
                <h2 className="mt-1 text-2xl font-semibold text-white">Yang sedang aktif sekarang</h2>
              </div>
            </div>

            <div className="mt-6 space-y-3 text-sm leading-7 text-slate-300">
              {preferenceSummary.map((item) => (
                <div key={item} className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">{item}</div>
              ))}
              {!preferenceSummary.length ? (
                <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">Belum ada preferensi aktif.</div>
              ) : null}
            </div>
          </Card>

          <Card className="p-6 sm:p-7">
            <div className="scene-kicker">Data & account</div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Backup data dan akses keluar</h2>
            <div className="mt-4 rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-sm leading-7 text-slate-300">
              <div className="font-medium text-white">{APP_NAME}</div>
              <p className="mt-1">{APP_TAGLINE}</p>
            </div>
            <div className="mt-5 grid gap-3">
              <Button variant="outline" className="justify-start" onClick={onExportData}>
                <Download className="h-4 w-4" />
                Export data sekarang
              </Button>
              <Button variant="destructive" className="justify-start" onClick={onLogout}>
                <LogOut className="h-4 w-4" />
                Keluar dari akun
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
