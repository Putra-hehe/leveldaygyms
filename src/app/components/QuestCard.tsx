import { motion } from "motion/react";
import { Calendar, CheckCircle2, Circle, Clock3, Dumbbell, Flag, Repeat, Tag, Trophy } from "lucide-react";
import { format } from "date-fns";

import { Quest } from "../types";
import { getDifficultyColor } from "../utils/xp";
import { isoToLocalDateKey, toLocalDateKey } from "../utils/date";
import { cn } from "./ui/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

interface QuestCardProps {
  quest: Quest;
  onClick?: () => void;
  onComplete?: () => void;
}

function getQuestMood(quest: Quest) {
  if (quest.isWeekly) {
    return {
      tone: "from-red-500/16 via-orange-500/10 to-transparent",
      iconWrap: "bg-red-500/15 text-red-200 border-red-400/20",
      label: "Heavy day",
    };
  }

  if (quest.isDaily) {
    return {
      tone: "from-emerald-500/14 via-cyan-500/10 to-transparent",
      iconWrap: "bg-emerald-500/15 text-emerald-200 border-emerald-400/20",
      label: "Harian",
    };
  }

  switch (quest.difficulty) {
    case "easy":
      return {
        tone: "from-emerald-500/14 via-cyan-500/8 to-transparent",
        iconWrap: "bg-emerald-500/12 text-emerald-200 border-emerald-400/20",
        label: "Santai",
      };
    case "hard":
      return {
        tone: "from-purple-500/18 via-fuchsia-500/10 to-transparent",
        iconWrap: "bg-purple-500/15 text-purple-100 border-purple-400/20",
        label: "Ganas",
      };
    default:
      return {
        tone: "from-sky-500/14 via-cyan-500/10 to-transparent",
        iconWrap: "bg-sky-500/15 text-sky-100 border-sky-400/20",
        label: "Serius",
      };
  }
}

function getFocusLabel(quest: Quest) {
  const source = `${quest.title} ${quest.tags.join(" ")}`.toLowerCase();

  if (source.includes("push")) return "Push";
  if (source.includes("pull")) return "Pull";
  if (source.includes("leg")) return "Leg";
  if (source.includes("upper")) return "Upper";
  if (source.includes("cardio")) return "Cardio";
  if (source.includes("recovery")) return "Recovery";
  return "Gym";
}

function getDueLabel(dueDate?: string, isOverdue?: boolean) {
  if (!dueDate) return null;
  const today = toLocalDateKey(new Date());
  const dueKey = isoToLocalDateKey(dueDate);
  if (!dueKey) return format(new Date(dueDate), "dd MMM");
  if (isOverdue) return "Terlambat";
  if (dueKey === today) return "Hari ini";

  const tomorrow = toLocalDateKey(new Date(Date.now() + 24 * 60 * 60 * 1000));
  if (dueKey === tomorrow) return "Besok";

  return format(new Date(dueDate), "dd MMM");
}

export function QuestCard({ quest, onClick, onComplete }: QuestCardProps) {
  const completedSubtasks = quest.subtasks.filter((subtask) => subtask.completed).length;
  const totalSubtasks = quest.subtasks.length;
  const progressPercentage = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  const todayKey = toLocalDateKey(new Date());
  const dueKey = isoToLocalDateKey(quest.dueDate);
  const isOverdue = !!dueKey && dueKey < todayKey && quest.status !== "completed";
  const mood = getQuestMood(quest);
  const dueLabel = getDueLabel(quest.dueDate, isOverdue);
  const focusLabel = getFocusLabel(quest);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className={cn(
          "group cursor-pointer overflow-hidden border-border/60 bg-card/55 p-0 backdrop-blur transition-all hover:border-primary/45 hover:shadow-[0_12px_30px_rgba(20,24,40,0.28)]",
          quest.status === "completed" && "opacity-80",
        )}
        onClick={onClick}
      >
        <div className={cn("bg-gradient-to-r p-[1px]", mood.tone)}>
          <div className="bg-card/95 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 gap-3">
                <div className={cn("mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border", mood.iconWrap)}>
                  {quest.status === "completed" ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : quest.status === "in_progress" ? (
                    <Clock3 className="h-5 w-5" />
                  ) : (
                    <Dumbbell className="h-5 w-5" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="max-w-full rounded-full border-border/60 bg-background/45 whitespace-normal break-words text-left">
                      {focusLabel}
                    </Badge>
                    <Badge className={cn("max-w-full rounded-full whitespace-normal break-words text-left", getDifficultyColor(quest.difficulty))}>{mood.label}</Badge>
                  </div>

                  <h3 className={cn("mt-3 break-words text-base font-semibold leading-snug sm:text-lg", quest.status === "completed" && "text-muted-foreground line-through")}>
                    {quest.title}
                  </h3>

                  {quest.description ? <p className="mt-1.5 break-words text-sm leading-6 text-muted-foreground">{quest.description}</p> : null}
                </div>
              </div>

              {quest.status !== "completed" && onComplete ? (
                <Button
                  variant="ghost"
                  size="icon"
                  title="Tandai selesai"
                  onClick={(event) => {
                    event.stopPropagation();
                    onComplete();
                  }}
                  className="h-9 w-9 rounded-2xl border border-border/60 bg-background/45"
                >
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              ) : null}
            </div>

            {totalSubtasks > 0 ? (
              <div className="mt-4 rounded-2xl border border-border/60 bg-background/45 p-3">
                <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Progress latihan</span>
                  <span>
                    {completedSubtasks}/{totalSubtasks}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <motion.div
                    className="h-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-cyan-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercentage}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                {dueLabel ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1",
                      isOverdue ? "bg-red-500/10 text-red-300" : "bg-secondary text-secondary-foreground",
                    )}
                  >
                    <Calendar className="h-3 w-3" />
                    {dueLabel}
                  </span>
                ) : null}
                {quest.isDaily ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-emerald-200">
                    <Repeat className="h-3 w-3" />
                    Ringan
                  </span>
                ) : null}
                {quest.isWeekly ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-red-200">
                    <Flag className="h-3 w-3" />
                    Mingguan
                  </span>
                ) : null}
                {quest.tags.length ? (
                  <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-border/60 bg-background/45 px-2.5 py-1 text-left text-secondary-foreground">
                    <Tag className="h-3 w-3" />
                    <span className="truncate sm:max-w-[180px] max-w-[120px]">{quest.tags.slice(0, 2).join(" • ")}</span>
                  </span>
                ) : null}
              </div>

              <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                <Trophy className="h-3 w-3" />
                +{quest.xpReward} XP
              </div>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
