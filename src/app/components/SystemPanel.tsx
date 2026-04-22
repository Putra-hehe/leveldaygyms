import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { motion } from "motion/react";

import { GymArtVariant, CinematicGymArt } from "./CinematicGymArt";
import { Button } from "./ui/button";
import { cn } from "./ui/utils";

export interface SystemPanelAction {
  label: string;
  onClick?: () => void;
  icon?: LucideIcon;
  variant?: "default" | "outline" | "ghost";
}

export interface SystemPanelStat {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
}

interface SystemPanelProps {
  kicker: string;
  title: ReactNode;
  description: ReactNode;
  chips?: ReactNode[];
  actions?: SystemPanelAction[];
  stats?: SystemPanelStat[];
  artVariant?: GymArtVariant;
  artCaption?: string;
  artSubcaption?: string;
  className?: string;
  children?: ReactNode;
  compact?: boolean;
}

export function SystemPanel({
  kicker,
  title,
  description,
  chips,
  actions,
  stats,
  artVariant = "ascension",
  artCaption,
  artSubcaption,
  className,
  children,
  compact = false,
}: SystemPanelProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("cinematic-panel cinematic-shell relative overflow-hidden p-5 sm:p-7 lg:p-8", className)}
    >
      <div className="ambient-orb -left-20 top-8 h-52 w-52 bg-violet-500/30" />
      <div className="ambient-orb right-[-2rem] top-[-1rem] h-48 w-48 bg-cyan-400/24" />

      <div className={cn("grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center", compact && "lg:grid-cols-[1.15fr_0.85fr]")}>
        <div className="space-y-5">
          {chips?.length ? <div className="flex flex-wrap gap-2">{chips}</div> : null}

          <div>
            <div className="scene-kicker">{kicker}</div>
            <h1 className="mt-3 max-w-4xl text-3xl font-semibold leading-[1.06] text-white sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">{description}</p>
          </div>

          {actions?.length ? (
            <div className="flex flex-wrap gap-3">
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <Button key={action.label} onClick={action.onClick} variant={action.variant || "default"} size="lg" className="px-6">
                    {Icon ? <Icon className="h-4 w-4" /> : null}
                    {action.label}
                  </Button>
                );
              })}
            </div>
          ) : null}

          {stats?.length ? (
            <div className={cn("grid gap-3 sm:grid-cols-3", compact && "xl:grid-cols-3") }>
              {stats.map((stat) => (
                <div key={String(stat.label)} className="soft-panel px-4 py-4">
                  <div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">{stat.label}</div>
                  <div className="mt-3 text-2xl font-semibold text-white">{stat.value}</div>
                  {stat.detail ? <div className="mt-1 text-sm text-slate-400">{stat.detail}</div> : null}
                </div>
              ))}
            </div>
          ) : null}

          {children}
        </div>

        <CinematicGymArt
          variant={artVariant}
          compact={compact}
          caption={artCaption}
          subcaption={artSubcaption}
          className="h-full"
        />
      </div>
    </motion.section>
  );
}
