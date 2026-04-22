import { Badge, Habit, Quest, User, UserClass } from "../types";
import { createId } from "./id";
import { makeDueDateISO } from "./date";
import { GoalTrackId, getGoalTrackMeta } from "./product";

export const createMockUser = (
  name: string,
  email: string,
  userClass: UserClass,
): User => {
  return {
    id: createId("user"),
    name,
    email,
    userClass,
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    totalXP: 0,
    joinedDate: new Date().toISOString(),
    dailyGoal: "Datang, latihan, dan bikin progress kecil yang nyata hari ini.",
    weeklySchedule: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    goalTrack: "assignments",
    priorityMuscles: ["Dada", "Bahu"],
    trainingStyle: "balanced",
  };
};

function buildQuest(partial: Omit<Quest, "id" | "createdAt">): Quest {
  return {
    id: createId("quest"),
    createdAt: new Date().toISOString(),
    ...partial,
  };
}

function buildHabit(partial: Omit<Habit, "id" | "createdAt">): Habit {
  return {
    id: createId("habit"),
    createdAt: new Date().toISOString(),
    ...partial,
  };
}

export function createStarterQuests(
  goalTrack: string = "assignments",
  userClass: UserClass = "scholar",
): Quest[] {
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const inThreeDays = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
  const goal = getGoalTrackMeta(goalTrack);
  const classHint =
    userClass === "scholar"
      ? "Bikin targetnya jelas dan gampang dicek."
      : userClass === "creator"
      ? "Jaga supaya langkah awalnya ringan dan tidak bikin males duluan."
      : "Pilih target yang menantang tapi tetap realistis buat kamu sikat.";

  const library: Record<GoalTrackId, Quest[]> = {
    assignments: [
      buildQuest({
        title: "Tentukan sesi utama minggu ini",
        description: `Pilih 1 sesi upper atau lower yang paling penting minggu ini. ${classHint}`,
        difficulty: "normal",
        status: "pending",
        xpReward: 25,
        dueDate: makeDueDateISO(today),
        tags: ["bulking", "planning"],
        subtasks: [
          { id: createId("subtask"), title: "Pilih hari latihan utamanya", completed: false },
          { id: createId("subtask"), title: "Tentukan 2 latihan inti", completed: false },
          { id: createId("subtask"), title: "Siapkan target set dan repetisi", completed: false },
        ],
      }),
      buildQuest({
        title: "Selesaikan 1 sesi gym ringan sampai beres",
        description: "Tidak usah sempurna. Yang penting datang, jalan, dan selesai.",
        difficulty: "easy",
        status: "pending",
        xpReward: 10,
        dueDate: makeDueDateISO(today),
        tags: ["bulking", "workout"],
        subtasks: [],
      }),
      buildQuest({
        title: "Catat progres beban di latihan utama",
        description: "Tulis hasil set terbaik supaya sesi berikutnya lebih jelas arahnya.",
        difficulty: "hard",
        status: "pending",
        xpReward: 50,
        dueDate: makeDueDateISO(inThreeDays),
        tags: ["bulking", "progressive overload"],
        subtasks: [],
        isWeekly: true,
      }),
    ],
    "exam-prep": [
      buildQuest({
        title: "Tentukan kombinasi latihan dan cardio minggu ini",
        description: `Biar cutting jalan tanpa bikin badan drop. ${classHint}`,
        difficulty: "normal",
        status: "pending",
        xpReward: 25,
        dueDate: makeDueDateISO(today),
        tags: ["cutting", "planning"],
        subtasks: [
          { id: createId("subtask"), title: "Pilih 2 sampai 4 sesi gym", completed: false },
          { id: createId("subtask"), title: "Tentukan 1 sampai 2 sesi cardio", completed: false },
          { id: createId("subtask"), title: "Siapkan target langkah harian", completed: false },
        ],
      }),
      buildQuest({
        title: "Jalani cardio atau jalan cepat 20 menit",
        description: "Pilih yang paling realistis supaya cutting tetap bergerak maju.",
        difficulty: "easy",
        status: "pending",
        xpReward: 10,
        dueDate: makeDueDateISO(today),
        tags: ["cutting", "cardio"],
        subtasks: [],
      }),
      buildQuest({
        title: "Selesaikan sesi gym utama tanpa skip gerakan inti",
        description: "Latihan beban tetap jadi pondasi meski lagi cutting.",
        difficulty: "hard",
        status: "pending",
        xpReward: 50,
        dueDate: makeDueDateISO(inThreeDays),
        tags: ["cutting", "strength"],
        subtasks: [],
        isWeekly: true,
      }),
    ],
    consistency: [
      buildQuest({
        title: "Pasang jadwal gym paling realistis minggu ini",
        description: `Jangan kejar yang ideal, kejar yang benar-benar bisa kamu jaga. ${classHint}`,
        difficulty: "easy",
        status: "pending",
        xpReward: 10,
        dueDate: makeDueDateISO(today),
        tags: ["consistency", "schedule"],
        subtasks: [
          { id: createId("subtask"), title: "Pilih 2 atau 3 hari yang paling aman", completed: false },
          { id: createId("subtask"), title: "Tentukan jam berangkat", completed: false },
          { id: createId("subtask"), title: "Siapkan tas atau outfit gym", completed: false },
        ],
      }),
      buildQuest({
        title: "Datang ke gym walau cuma untuk sesi singkat",
        description: "Target utamanya hadir dulu. Kalau sudah datang, lanjutkan seperlunya.",
        difficulty: "normal",
        status: "pending",
        xpReward: 25,
        dueDate: makeDueDateISO(today),
        tags: ["consistency", "show-up"],
        subtasks: [],
        isDaily: true,
      }),
      buildQuest({
        title: "Selesaikan semua sesi yang kamu janjikan ke diri sendiri minggu ini",
        description: "Fokus pada janji yang realistis, bukan program yang terlalu ambisius.",
        difficulty: "hard",
        status: "pending",
        xpReward: 50,
        dueDate: makeDueDateISO(inThreeDays),
        tags: ["consistency", "weekly"],
        subtasks: [],
        isWeekly: true,
      }),
    ],
    portfolio: [
      buildQuest({
        title: "Pilih fokus bentuk badan minggu ini",
        description: `Misalnya bahu lebih lebar, dada lebih isi, atau punggung lebih tebal. ${classHint}`,
        difficulty: "normal",
        status: "pending",
        xpReward: 25,
        dueDate: makeDueDateISO(today),
        tags: ["aesthetic", "planning"],
        subtasks: [
          { id: createId("subtask"), title: "Tentukan bagian tubuh prioritas", completed: false },
          { id: createId("subtask"), title: "Pilih 2 latihan utama", completed: false },
          { id: createId("subtask"), title: "Tentukan target volume", completed: false },
        ],
      }),
      buildQuest({
        title: "Jalani sesi pump untuk area prioritas",
        description: "Cari sesi yang bikin target otot benar-benar kerasa kerja.",
        difficulty: "normal",
        status: "pending",
        xpReward: 25,
        dueDate: makeDueDateISO(tomorrow),
        tags: ["aesthetic", "pump"],
        subtasks: [],
      }),
      buildQuest({
        title: "Foto atau catat progres mingguan",
        description: "Biar kamu bisa lihat perubahan, bukan cuma menebak-nebak.",
        difficulty: "easy",
        status: "pending",
        xpReward: 10,
        dueDate: makeDueDateISO(inThreeDays),
        tags: ["aesthetic", "check-in"],
        subtasks: [],
        isWeekly: true,
      }),
    ],
    fitness: [
      buildQuest({
        title: "Pilih 1 lift utama untuk dikejar minggu ini",
        description: `Misalnya bench, squat, deadlift, atau overhead press. ${classHint}`,
        difficulty: "normal",
        status: "pending",
        xpReward: 25,
        dueDate: makeDueDateISO(today),
        tags: ["strength", "planning"],
        subtasks: [
          { id: createId("subtask"), title: "Pilih lift utama", completed: false },
          { id: createId("subtask"), title: "Tentukan target set kerja", completed: false },
          { id: createId("subtask"), title: "Tentukan beban target", completed: false },
        ],
      }),
      buildQuest({
        title: "Selesaikan sesi compound utama",
        description: "Fokus ke teknik dan eksekusi yang rapi dulu, baru dorong angka.",
        difficulty: "hard",
        status: "pending",
        xpReward: 50,
        dueDate: makeDueDateISO(today),
        tags: ["strength", "compound"],
        subtasks: [],
      }),
      buildQuest({
        title: "Catat top set terbaik minggu ini",
        description: "Simpan hasilnya supaya progres minggu depan bisa diukur.",
        difficulty: "easy",
        status: "pending",
        xpReward: 10,
        dueDate: makeDueDateISO(inThreeDays),
        tags: ["strength", "logbook"],
        subtasks: [],
        isWeekly: true,
      }),
    ],
  };

  return library[(goalTrack as GoalTrackId) ?? "assignments"] ?? library.assignments;
}

export function createStarterHabits(
  goalTrack: string = "assignments",
  userClass: UserClass = "scholar",
): Habit[] {
  const universal = buildHabit({
    title: "Siapkan perlengkapan gym sebelum berangkat",
    description: "Tas, sepatu, botol, atau handuk siap dulu biar tidak banyak alasan buat skip.",
    frequency: "daily",
    currentStreak: 0,
    longestStreak: 0,
    xpPerCompletion: 10,
    completedDates: [],
    color: "#8b5cf6",
  });

  const classHabit =
    userClass === "creator"
      ? buildHabit({
          title: "Mulai dari latihan yang paling kamu suka",
          description: "Naikkan mood latihan dulu, habis itu lanjut ke gerakan lain.",
          frequency: "daily",
          currentStreak: 0,
          longestStreak: 0,
          xpPerCompletion: 10,
          completedDates: [],
          color: "#ec4899",
        })
      : userClass === "warrior"
      ? buildHabit({
          title: "Selesaikan lift utama sebelum hal lain",
          description: "Kerjakan bagian terpenting dulu sebelum energi kebuang ke mana-mana.",
          frequency: "daily",
          currentStreak: 0,
          longestStreak: 0,
          xpPerCompletion: 15,
          completedDates: [],
          color: "#f97316",
        })
      : buildHabit({
          title: "Cek target sesi sebelum mulai latihan",
          description: "Lihat lagi target set, rep, atau gerakan inti biar sesi lebih jelas.",
          frequency: "daily",
          currentStreak: 0,
          longestStreak: 0,
          xpPerCompletion: 10,
          completedDates: [],
          color: "#06b6d4",
        });

  const goalHabitMap: Record<GoalTrackId, Habit> = {
    assignments: buildHabit({
      title: "Tambah asupan protein dengan sadar",
      description: "Langkah kecil ini bantu target massa otot lebih konsisten.",
      frequency: "daily",
      currentStreak: 0,
      longestStreak: 0,
      xpPerCompletion: 10,
      completedDates: [],
      color: "#10b981",
    }),
    "exam-prep": buildHabit({
      title: "Jaga langkah harian tetap aktif",
      description: "Tidak harus ekstrem, yang penting cutting tetap bergerak.",
      frequency: "daily",
      currentStreak: 0,
      longestStreak: 0,
      xpPerCompletion: 15,
      completedDates: [],
      color: "#22c55e",
    }),
    consistency: buildHabit({
      title: "Pilih jam gym besok sebelum tidur",
      description: "Biar besok tinggal jalan, bukan debat sama diri sendiri lagi.",
      frequency: "daily",
      currentStreak: 0,
      longestStreak: 0,
      xpPerCompletion: 10,
      completedDates: [],
      color: "#f59e0b",
    }),
    portfolio: buildHabit({
      title: "Latih area prioritas minimal 1 gerakan",
      description: "Sedikit tapi rutin lebih kerasa daripada niat besar yang putus-putus.",
      frequency: "daily",
      currentStreak: 0,
      longestStreak: 0,
      xpPerCompletion: 10,
      completedDates: [],
      color: "#a855f7",
    }),
    fitness: buildHabit({
      title: "Catat beban kerja setelah set utama",
      description: "Log sederhana bikin progres strength lebih gampang dibaca.",
      frequency: "daily",
      currentStreak: 0,
      longestStreak: 0,
      xpPerCompletion: 10,
      completedDates: [],
      color: "#38bdf8",
    }),
  };

  return [universal, classHabit, goalHabitMap[(goalTrack as GoalTrackId) ?? "assignments"] ?? goalHabitMap.assignments];
}

export const mockQuests: Quest[] = createStarterQuests();
export const mockHabits: Habit[] = createStarterHabits();

export const mockBadges: Badge[] = [
  {
    id: "badge-first-quest",
    name: "Langkah Pertama",
    description: "Selesaikan latihan pertamamu.",
    rarity: "common",
    iconType: "award",
    isLocked: true,
    requirement: "Complete 1 quest",
  },
  {
    id: "badge-streak-starter",
    name: "Mulai Konsisten",
    description: "Bangun streak 3 hari.",
    rarity: "uncommon",
    iconType: "flame",
    isLocked: true,
    requirement: "Get a 3-day streak",
  },
  {
    id: "badge-dungeon",
    name: "Gas Harian",
    description: "Selesaikan Daily Dungeon sekali.",
    rarity: "rare",
    iconType: "shield",
    isLocked: true,
    requirement: "Clear 1 daily dungeon",
  },
  {
    id: "badge-boss",
    name: "Target Mingguan",
    description: "Kalahkan Weekly Boss.",
    rarity: "epic",
    iconType: "sword",
    isLocked: true,
    requirement: "Defeat 1 weekly boss",
  },
  {
    id: "badge-quest-master",
    name: "Rajin Latihan",
    description: "Selesaikan 25 latihan.",
    rarity: "rare",
    iconType: "trophy",
    isLocked: true,
    requirement: "Complete 25 quests",
  },
  {
    id: "badge-focus-monk",
    name: "Timer Master",
    description: "Selesaikan 40 sesi timer.",
    rarity: "epic",
    iconType: "zap",
    isLocked: true,
    requirement: "Complete 40 focus sessions",
  },
  {
    id: "badge-semester-climber",
    name: "Level Naik",
    description: "Capai level 10.",
    rarity: "legendary",
    iconType: "crown",
    isLocked: true,
    requirement: "Reach level 10",
  },
];
