import { QuestDifficulty, User } from "../types";
import { ChatCompletionMessage, requestChatCompletion, resolveAIExecutionConfig } from "./aiClient";

export interface QuestTemplate {
  title: string;
  description?: string;
  difficulty: QuestDifficulty;
  tags?: string[];
}

const fallbackQuests: QuestTemplate[] = [
  {
    title: "Push-up Harian",
    description: "Lakukan 20 push-up untuk menjaga ritme dan meningkatkan kekuatan dasar.",
    difficulty: "easy",
    tags: ["push", "bodyweight"],
  },
  {
    title: "Upper body 45 menit",
    description: "Fokus compound movement atas badan lalu akhiri dengan finisher singkat.",
    difficulty: "normal",
    tags: ["upper", "gym"],
  },
  {
    title: "Leg day fokus squat",
    description: "Bangun sesi kaki dengan squat sebagai lift utama lalu tambah aksesori seperlunya.",
    difficulty: "hard",
    tags: ["legs", "strength"],
  },
];

function sanitizeDifficulty(value: unknown): QuestDifficulty {
  if (value === "easy" || value === "normal" || value === "hard") return value;
  return "normal";
}

function sanitizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) return ["ai quest"];
  const tags = value
    .map((item) => String(item || "").trim())
    .filter(Boolean)
    .slice(0, 6);
  return tags.length ? tags : ["ai quest"];
}

function extractJSONObject(raw: string): string {
  const trimmed = raw.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return trimmed;
}

function sanitizeTemplate(value: unknown): QuestTemplate | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const title = String(record.title || "").trim();
  if (!title) return null;

  const descriptionRaw = String(record.description || "").trim();
  return {
    title,
    description: descriptionRaw || undefined,
    difficulty: sanitizeDifficulty(record.difficulty),
    tags: sanitizeTags(record.tags),
  };
}

function buildMessages(user: User | null, mood: string): ChatCompletionMessage[] {
  const level = user?.level ?? 1;
  const goalTrack = user?.goalTrack?.trim() || "gym progression";
  const dailyGoal = user?.dailyGoal?.trim() || "latihan yang realistis dan konsisten";
  const priorityMuscles = Array.isArray(user?.priorityMuscles) && user?.priorityMuscles?.length
    ? user?.priorityMuscles.join(", ")
    : "full body";
  const trainingStyle = user?.trainingStyle?.trim() || "balanced";
  const execution = resolveAIExecutionConfig();

  return [
    {
      role: "system",
      content: [
        "Kamu adalah AI coach Levelday untuk aplikasi gym berbahasa Indonesia.",
        "Tugasmu membuat 1 quest latihan gym yang nyata, singkat, dan actionable.",
        "Quest harus cocok untuk ditambahkan langsung ke aplikasi.",
        "Jangan balas dengan markdown, jangan beri penjelasan tambahan.",
        "Balas JSON murni dengan format tepat:",
        '{"title":"...","description":"...","difficulty":"easy|normal|hard","tags":["tag1","tag2"]}',
        "Judul maksimal 60 karakter. Deskripsi maksimal 160 karakter. Tag 2 sampai 5 item.",
      ].join(" "),
    },
    {
      role: "user",
      content: [
        `Buat 1 quest gym untuk user level ${level}.`,
        `Mood hari ini: ${mood}.`,
        `Goal track: ${goalTrack}.`,
        `Target harian: ${dailyGoal}.`,
        `Prioritas otot: ${priorityMuscles}.`,
        `Gaya latihan: ${trainingStyle}.`,
        `Model aktif: ${execution.transport === "firebase-functions" ? `firebase proxy (${execution.model})` : `${execution.provider} (${execution.model})`}.`,
        "Pastikan hasilnya spesifik untuk latihan, bukan tugas produktivitas umum.",
      ].join(" "),
    },
  ];
}

export async function generateSmartQuest(user: User | null, mood = "normal"): Promise<QuestTemplate> {
  try {
    const reply = await requestChatCompletion({
      messages: buildMessages(user, mood),
      temperature: 0.8,
      maxCompletionTokens: 220,
    });

    const parsed = JSON.parse(extractJSONObject(reply));
    const template = sanitizeTemplate(parsed);
    if (!template) throw new Error("AI_SMART_QUEST_INVALID_PAYLOAD");
    return template;
  } catch (error) {
    console.warn("[AI Quest] Falling back to local quest:", error);
    const randomIndex = Math.floor(Math.random() * fallbackQuests.length);
    return fallbackQuests[randomIndex];
  }
}
