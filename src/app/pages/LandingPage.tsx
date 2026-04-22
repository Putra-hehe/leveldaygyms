import { motion } from "motion/react";
import { ArrowRight, Dumbbell, Flame, LineChart, Timer } from "lucide-react";

import { BrandMark } from "../components/BrandMark";
import { CinematicGymArt } from "../components/CinematicGymArt";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { APP_DESCRIPTION, APP_TAGLINE } from "../utils/product";

interface LandingPageProps {
  onGetStarted: () => void;
}

const storyCards = [
  {
    title: "Program latihan yang simpel",
    description: "Catat sesi utama, target mingguan, dan langkah kecil tanpa tampilan yang rame.",
    icon: Dumbbell,
  },
  {
    title: "Habit biar tetap konsisten",
    description: "Buat anak gym yang butuh dorongan kecil supaya tetap datang dan jalan terus.",
    icon: Flame,
  },
  {
    title: "Timer latihan",
    description: "Pakai timer buat fokus sesi, istirahat, atau blok latihan singkat.",
    icon: Timer,
  },
  {
    title: "Progres gampang dibaca",
    description: "Lihat XP, streak, latihan selesai, dan ritme minggu ini dalam satu tempat.",
    icon: LineChart,
  },
];

export function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
      <div className="ambient-orb left-[-4rem] top-[6rem] h-72 w-72 bg-violet-500/50" />
      <div className="ambient-orb right-[-3rem] top-[12rem] h-64 w-64 bg-cyan-400/40" />

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75 }}
          className="grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center"
        >
          <div className="space-y-8">
            <BrandMark size="lg" showTagline />

            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-100 shadow-lg shadow-violet-500/10">
              {APP_TAGLINE}
            </div>

            <div className="space-y-5">
              <h1 className="max-w-4xl text-5xl font-semibold leading-[1.05] text-white sm:text-6xl xl:text-7xl">
                Tracker gym yang <span className="text-gradient">ringan</span> buat anak gym Indonesia.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
                {APP_DESCRIPTION}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={onGetStarted} className="px-8">
                Mulai sekarang
                <ArrowRight className="h-5 w-5" />
              </Button>
              <div className="soft-panel flex items-center gap-3 px-5 py-3 text-sm text-slate-300">
                Cocok untuk bulking, cutting, strength, dan jaga konsistensi gym.
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: "Simple", value: "Tidak terlalu banyak menu" },
                { label: "Relevan", value: "Bahasa dan target anak gym" },
                { label: "Praktis", value: "Bisa dipakai harian" },
              ].map((item) => (
                <div key={item.label} className="soft-panel px-4 py-4">
                  <div className="text-[11px] uppercase tracking-[0.26em] text-slate-400">{item.label}</div>
                  <div className="mt-2 text-sm font-medium text-white">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="relative"
          >
            <div className="cinematic-panel cinematic-shell p-4 sm:p-5">
              <div className="grid gap-4">
                <CinematicGymArt
                  variant="ascension"
                  caption="Pemain terdeteksi"
                  subcaption="Mulai transformasi build kamu hari ini."
                />

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="soft-panel p-5">
                    <div className="scene-kicker">Ringkasan hari ini</div>
                    <h2 className="mt-2 text-2xl font-semibold text-white">Fokus ke yang penting dulu</h2>
                    <div className="mt-4 grid gap-3 sm:grid-cols-3 md:grid-cols-1 xl:grid-cols-3">
                      {[
                        { label: "Sesi hari ini", value: "2 latihan" },
                        { label: "Streak", value: "6 hari" },
                        { label: "Timer", value: "25 menit" },
                      ].map((item) => (
                        <div key={item.label} className="rounded-3xl border border-white/10 bg-black/20 p-4">
                          <div className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</div>
                          <div className="mt-3 text-xl font-semibold text-white">{item.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="soft-panel p-5">
                    <div className="scene-kicker">Program latihan</div>
                    <div className="mt-3 space-y-3">
                      {[
                        ["Hari ini", "Push day ringan"],
                        ["Besok", "Cardio 20 menit"],
                        ["Minggu ini", "Naik beban bench press"],
                      ].map(([time, title]) => (
                        <div key={title} className="flex items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.04] px-4 py-3">
                          <div className="w-16 text-sm font-medium text-cyan-200">{time}</div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-white">{title}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <div className="mt-16 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {storyCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + index * 0.06, duration: 0.5 }}
              >
                <Card className="hover-lift h-full p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/15 text-cyan-100">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold text-white">{card.title}</h3>
                    <p className="text-sm leading-7 text-slate-300">{card.description}</p>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
