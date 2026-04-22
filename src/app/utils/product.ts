import { UserClass } from "../types";

export const APP_NAME = "Levelday";
export const APP_TAGLINE = "Tracker gym simpel buat progress harian";
export const APP_DESCRIPTION =
  "Aplikasi tracking gym yang ringan untuk anak gym di Indonesia. Catat latihan, jaga konsistensi, pakai timer, dan lihat progres tanpa tampilan yang ribet.";

export type GoalTrackId = "assignments" | "exam-prep" | "consistency" | "portfolio" | "fitness";

export const GOAL_TRACKS: Record<
  GoalTrackId,
  {
    id: GoalTrackId;
    label: string;
    shortLabel: string;
    description: string;
    dailyGoal: string;
    weeklyBossGoal: string;
    starterQuestHint: string;
    examples: string[];
  }
> = {
  assignments: {
    id: "assignments",
    label: "Naik massa otot",
    shortLabel: "Bulking",
    description:
      "Fokus buat nambah massa otot dengan sesi latihan yang konsisten, volume cukup, dan progres beban yang rapi.",
    dailyGoal: "Jalani satu sesi atau satu langkah gym yang benar-benar jadi hari ini.",
    weeklyBossGoal: "Selesaikan target sesi utama minggu ini untuk dorong massa otot naik.",
    starterQuestHint: "Tentukan 1 sesi utama dan 2 latihan inti untuk minggu ini.",
    examples: ["upper body", "leg day", "hypertrophy"],
  },
  "exam-prep": {
    id: "exam-prep",
    label: "Turun lemak dengan tetap terjaga",
    shortLabel: "Cutting",
    description:
      "Cocok untuk yang lagi cutting dan ingin jaga ritme latihan, cardio, dan kebiasaan makan tanpa bikin capek mental.",
    dailyGoal: "Ambil satu langkah yang bikin cutting tetap jalan hari ini.",
    weeklyBossGoal: "Jaga latihan dan cardio inti minggu ini supaya cutting tetap konsisten.",
    starterQuestHint: "Pilih kombinasi latihan beban, cardio, dan recovery yang realistis.",
    examples: ["fat loss", "cardio", "kalori"],
  },
  consistency: {
    id: "consistency",
    label: "Bikin rutinitas gym yang nempel",
    shortLabel: "Konsisten",
    description:
      "Buat yang target utamanya hadir rutin ke gym, meski lagi sibuk, mager, atau energi naik turun.",
    dailyGoal: "Datang dan kerjakan langkah paling mudah supaya ritme tetap hidup.",
    weeklyBossGoal: "Lewati minggu ini dengan lebih sedikit sesi yang bolong.",
    starterQuestHint: "Pilih jadwal paling realistis yang bisa kamu jaga terus.",
    examples: ["jadwal gym", "habit", "disiplin"],
  },
  portfolio: {
    id: "portfolio",
    label: "Bentuk badan yang lebih rapi",
    shortLabel: "Aesthetic",
    description:
      "Cocok untuk anak gym yang pengen badan lebih rapi secara visual lewat kombinasi latihan, cardio, dan kebiasaan dasar.",
    dailyGoal: "Kerjakan satu hal yang bikin bentuk badanmu maju sedikit hari ini.",
    weeklyBossGoal: "Selesaikan sesi-sesi kunci minggu ini untuk jaga progress bentuk badan.",
    starterQuestHint: "Tentukan bagian tubuh yang jadi prioritas minggu ini.",
    examples: ["bahu", "dada", "back"],
  },
  fitness: {
    id: "fitness",
    label: "Naik strength dan performa",
    shortLabel: "Strength",
    description:
      "Pas untuk yang fokus naik beban, teknik, dan performa utama di squat, bench, deadlift, atau compound lainnya.",
    dailyGoal: "Kerjakan satu sesi yang bantu strength kamu naik dengan jelas.",
    weeklyBossGoal: "Jaga sesi compound utama minggu ini dan catat progres bebannya.",
    starterQuestHint: "Pilih 1 lift utama untuk jadi fokus minggu ini.",
    examples: ["bench", "squat", "deadlift"],
  },
};

export const USER_CLASS_META: Record<
  UserClass,
  {
    label: string;
    identity: string;
    description: string;
    strengths: string[];
    ritual: string;
  }
> = {
  scholar: {
    label: "Pemula Rapi",
    identity: "Suka langkah yang jelas",
    description: "Paling cocok buat yang nyaman kalau programnya simpel, jelas, dan gampang diikuti.",
    strengths: ["Rapi", "Terukur", "Stabil"],
    ritual: "Datang, cek target sesi, lalu kerjakan set inti dulu.",
  },
  creator: {
    label: "Santai Konsisten",
    identity: "Butuh flow yang ringan",
    description: "Cocok buat yang tetap jalan kalau targetnya tidak terlalu berat dan gampang dimulai.",
    strengths: ["Flow", "Ringan", "Mudah start"],
    ritual: "Mulai dari gerakan paling gampang supaya mood latihan naik dulu.",
  },
  warrior: {
    label: "Gaspol",
    identity: "Suka tantangan dan target",
    description: "Pas untuk yang termotivasi lewat angka, beban, streak, dan target mingguan yang jelas.",
    strengths: ["Target", "Disiplin", "Eksekusi"],
    ritual: "Masuk gym, kerjakan lift utama, lalu gas sampai target sesi beres.",
  },
};

export function getGoalTrackMeta(goalTrack?: string) {
  if (!goalTrack) return GOAL_TRACKS.assignments;
  return GOAL_TRACKS[goalTrack as GoalTrackId] ?? GOAL_TRACKS.assignments;
}

export function getUserClassMeta(userClass: UserClass) {
  return USER_CLASS_META[userClass];
}
