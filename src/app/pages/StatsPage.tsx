import { motion } from "motion/react";
import { Award, Clock, Flame, Target, TrendingUp } from "lucide-react";
import { format, subDays } from "date-fns";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { SystemPanel } from "../components/SystemPanel";
import { Card } from "../components/ui/card";
import { FocusSession, Habit, Quest } from "../types";
import { isoToLocalDateKey, toLocalDateKey } from "../utils/date";

interface StatsPageProps {
  quests: Quest[];
  habits: Habit[];
  focusSessions: FocusSession[];
  moodByDate?: Record<string, string>;
}

export function StatsPage({ quests, habits, focusSessions, moodByDate }: StatsPageProps) {
  const totalQuests = quests.length;
  const completedQuests = quests.filter((quest) => quest.status === "completed").length;
  const totalHabits = habits.length;
  const totalFocusTime = focusSessions.reduce((sum, session) => sum + (session.completed ? session.duration : 0), 0);
  const completionRate = totalQuests > 0 ? Math.round((completedQuests / totalQuests) * 100) : 0;

  const last7Days = Array.from({ length: 7 }).map((_, index) => {
    const date = subDays(new Date(), 6 - index);
    const key = toLocalDateKey(date);
    return {
      key,
      day: format(date, "EEE"),
      xp: 0,
      tasks: 0,
      focusMinutes: 0,
    };
  });

  const bucketByKey = new Map(last7Days.map((day) => [day.key, day]));

  for (const quest of quests) {
    if (quest.status !== "completed" || !quest.completedAt) continue;
    const key = isoToLocalDateKey(quest.completedAt);
    if (!key) continue;
    const bucket = bucketByKey.get(key);
    if (!bucket) continue;
    bucket.xp += quest.xpReward;
    bucket.tasks += 1;
  }

  for (const habit of habits) {
    for (const entry of habit.completedDates) {
      const key = isoToLocalDateKey(entry);
      if (!key) continue;
      const bucket = bucketByKey.get(key);
      if (!bucket) continue;
      bucket.xp += habit.xpPerCompletion;
      bucket.tasks += 1;
    }
  }

  for (const session of focusSessions) {
    if (!session.completed) continue;
    const key = isoToLocalDateKey(session.startTime);
    if (!key) continue;
    const bucket = bucketByKey.get(key);
    if (!bucket) continue;
    bucket.xp += session.xpEarned;
    bucket.tasks += 1;
    bucket.focusMinutes += session.duration;
  }

  const weeklyXP = last7Days.map(({ day, xp }) => ({ day, xp }));
  const weeklyProductivity = last7Days.map(({ day, tasks }) => ({ day, tasks }));
  const weeklyFocus = last7Days.map(({ day, focusMinutes }) => ({ day, focusMinutes }));
  const weeklyTotalXP = last7Days.reduce((sum, day) => sum + day.xp, 0);
  const weeklyFocusMinutes = last7Days.reduce((sum, day) => sum + day.focusMinutes, 0);

  const prevWeekKeys = new Set(
    Array.from({ length: 7 }).map((_, index) => {
      const date = subDays(new Date(), 13 - index);
      return toLocalDateKey(date);
    }),
  );

  const prevWeekXP = (() => {
    let xp = 0;
    for (const quest of quests) {
      if (quest.status !== "completed" || !quest.completedAt) continue;
      const key = isoToLocalDateKey(quest.completedAt);
      if (key && prevWeekKeys.has(key)) xp += quest.xpReward;
    }
    for (const habit of habits) {
      for (const entry of habit.completedDates) {
        const key = isoToLocalDateKey(entry);
        if (key && prevWeekKeys.has(key)) xp += habit.xpPerCompletion;
      }
    }
    for (const session of focusSessions) {
      if (!session.completed) continue;
      const key = isoToLocalDateKey(session.startTime);
      if (key && prevWeekKeys.has(key)) xp += session.xpEarned;
    }
    return xp;
  })();

  const weeklyDeltaPct = prevWeekXP > 0 ? Math.round(((weeklyTotalXP - prevWeekXP) / prevWeekXP) * 100) : null;

  const categoryMap = new Map<string, number>();
  for (const quest of quests) {
    if (quest.status !== "completed") continue;
    const category = quest.tags?.[0] || "Other";
    categoryMap.set(category, (categoryMap.get(category) || 0) + quest.xpReward);
  }
  if (categoryMap.size === 0) categoryMap.set("Other", 1);

  const palette = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#a855f7"];
  const categoryEntries = Array.from(categoryMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const totalCategoryXP = categoryEntries.reduce((sum, [, value]) => sum + value, 0) || 1;
  const categoryData = categoryEntries.map(([name, value], index) => ({
    name,
    value,
    share: Math.round((value / totalCategoryXP) * 100),
    color: palette[index % palette.length],
  }));

  const todayKey = toLocalDateKey(new Date());
  const moodToday = moodByDate?.[todayKey];
  const averageDailyXP = Math.round(weeklyTotalXP / Math.max(last7Days.length, 1));

  return (
    <div className="app-page-shell mobile-safe-shell space-y-6">
      <SystemPanel
        kicker="Progress analytics"
        title={<>Progress dibuat terasa <span className="text-gradient">lebih jelas, bukan lebih ribet</span>.</>}
        description="Halaman statistik sekarang memakai hero visual yang sama dengan halaman lain. Angka penting langsung muncul di atas, lalu grafik dan breakdown ada di bawah supaya tetap enak dibaca di mobile maupun desktop."
        artVariant="leaderboard"
        artCaption="Progress analytics"
        artSubcaption={moodToday ? `Mood hari ini: ${moodToday}` : "Pantau XP, sesi, dan ritme mingguanmu."}
        chips={[
          <span key="weekly" className="system-chip">7 day snapshot</span>,
          <span key="xp" className="system-chip border-violet-400/20 bg-violet-500/10">{weeklyTotalXP} XP minggu ini</span>,
          moodToday ? <span key="mood" className="system-chip border-cyan-400/20 bg-cyan-500/10">Mood: {moodToday}</span> : <span key="mood-fallback" className="system-chip">Mood tidak dicatat</span>,
        ]}
        stats={[
          { label: "Quest selesai", value: completedQuests, detail: `${completionRate}% completion` },
          { label: "Habit aktif", value: totalHabits, detail: "engine konsistensi" },
          { label: "Focus minggu ini", value: `${weeklyFocusMinutes} min`, detail: `${averageDailyXP} XP per hari` },
        ]}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Latihan selesai",
            value: completedQuests,
            subtitle: `${completionRate}% tingkat selesai`,
            icon: Target,
            tone: "from-purple-500/10 to-purple-600/10 border-purple-500/20",
            iconTone: "bg-purple-500/20 text-purple-300",
          },
          {
            title: "Habit aktif",
            value: totalHabits,
            subtitle: "Menjaga konsistensi",
            icon: Flame,
            tone: "from-orange-500/10 to-orange-600/10 border-orange-500/20",
            iconTone: "bg-orange-500/20 text-orange-300",
          },
          {
            title: "Total menit fokus",
            value: totalFocusTime,
            subtitle: "Akumulasi seluruh sesi timer",
            icon: Clock,
            tone: "from-cyan-500/10 to-cyan-600/10 border-cyan-500/20",
            iconTone: "bg-cyan-500/20 text-cyan-300",
          },
          {
            title: "Weekly XP",
            value: weeklyTotalXP,
            subtitle: weeklyDeltaPct === null ? "Minggu pertama terlacak" : `${weeklyDeltaPct >= 0 ? "+" : ""}${weeklyDeltaPct}% vs minggu lalu`,
            icon: Award,
            tone: "from-emerald-500/10 to-emerald-600/10 border-emerald-500/20",
            iconTone: "bg-emerald-500/20 text-emerald-300",
          },
        ].map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + index * 0.06 }}
            >
              <Card className={`h-full bg-gradient-to-br p-6 ${item.tone}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-[0.22em] text-slate-400">{item.title}</div>
                    <div className="mt-3 text-3xl font-semibold text-white">{item.value}</div>
                    <div className="mt-2 text-sm text-slate-300">{item.subtitle}</div>
                  </div>
                  <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.iconTone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-6 sm:p-7">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-violet-300" />
            <div>
              <div className="scene-kicker">XP trend</div>
              <h2 className="mt-1 text-2xl font-semibold text-white">Pergerakan XP 7 hari terakhir</h2>
            </div>
          </div>
          <div className="mt-6 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyXP}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.12)" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#12131f",
                    border: "1px solid rgba(139, 92, 246, 0.2)",
                    borderRadius: "14px",
                  }}
                />
                <Line type="monotone" dataKey="xp" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: "#8b5cf6", r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-sm text-slate-300">Rata-rata {averageDailyXP} XP per hari selama 7 hari terakhir.</div>
        </Card>

        <Card className="p-6 sm:p-7">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-cyan-300" />
            <div>
              <div className="scene-kicker">Task output</div>
              <h2 className="mt-1 text-2xl font-semibold text-white">Jumlah aktivitas yang selesai per hari</h2>
            </div>
          </div>
          <div className="mt-6 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyProductivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(6,182,212,0.12)" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#12131f",
                    border: "1px solid rgba(6, 182, 212, 0.2)",
                    borderRadius: "14px",
                  }}
                />
                <Bar dataKey="tasks" fill="url(#statsTasksGradient)" radius={[10, 10, 0, 0]} />
                <defs>
                  <linearGradient id="statsTasksGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-sm text-slate-300">Termasuk quest selesai, checklist habit, dan focus session yang beres.</div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.58fr_0.42fr]">
        <Card className="p-6 sm:p-7">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-cyan-300" />
            <div>
              <div className="scene-kicker">Focus lane</div>
              <h2 className="mt-1 text-2xl font-semibold text-white">Distribusi menit fokus minggu ini</h2>
            </div>
          </div>
          <div className="mt-6 h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyFocus}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(34,211,238,0.12)" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#12131f",
                    border: "1px solid rgba(34, 211, 238, 0.2)",
                    borderRadius: "14px",
                  }}
                />
                <Bar dataKey="focusMinutes" fill="url(#statsFocusGradient)" radius={[10, 10, 0, 0]} />
                <defs>
                  <linearGradient id="statsFocusGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#0891b2" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-sm text-slate-300">Total focus minggu ini: {weeklyFocusMinutes} menit.</div>
        </Card>

        <Card className="p-6 sm:p-7">
          <div className="scene-kicker">Category split</div>
          <h2 className="mt-2 text-2xl font-semibold text-white">Kategori quest yang paling banyak memberi XP</h2>
          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-center xl:flex-col">
            <div className="h-[220px] w-full xl:h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={62} outerRadius={92} paddingAngle={4} dataKey="value">
                    {categoryData.map((entry, index) => (
                      <Cell key={`${entry.name}-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, _name, entry: any) => [`${value} XP`, `${entry?.payload?.name || "Kategori"}`]}
                    contentStyle={{
                      backgroundColor: "#12131f",
                      border: "1px solid rgba(139, 92, 246, 0.2)",
                      borderRadius: "14px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full space-y-3">
              {categoryData.map((category) => (
                <div key={category.name} className="flex items-center justify-between gap-3 rounded-[20px] border border-white/10 bg-white/[0.04] px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: category.color }} />
                    <span className="truncate text-sm text-white">{category.name}</span>
                  </div>
                  <span className="shrink-0 text-sm text-slate-300">{category.share}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
