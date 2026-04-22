import { CalendarRange, Dumbbell, Flame, Home, Timer } from "lucide-react";

interface MobileNavProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

const menuItems = [
  { id: "dashboard", icon: Home, label: "Home" },
  { id: "quests", icon: Dumbbell, label: "Quest" },
  { id: "habits", icon: Flame, label: "Habit" },
  { id: "planner", icon: CalendarRange, label: "Plan" },
  { id: "focus", icon: Timer, label: "Timer" },
] as const;

export function MobileNav({ currentPage, onNavigate }: MobileNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#050812]/78 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl md:hidden">
      <div className="mx-auto flex max-w-xl items-center justify-around px-2 py-2.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex min-w-[58px] flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] transition ${
                active ? "bg-violet-500/16 text-white" : "text-slate-400"
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? "text-cyan-200" : "text-slate-400"}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
