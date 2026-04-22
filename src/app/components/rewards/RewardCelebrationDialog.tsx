import { Sparkles } from "lucide-react";
import { motion } from "motion/react";

import { RewardProgress } from "../../types";
import { Button } from "../ui/button";
import { Dialog, DialogContent } from "../ui/dialog";
import { RewardArt } from "./RewardArt";

interface RewardCelebrationDialogProps {
  reward: RewardProgress | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RewardCelebrationDialog({ reward, open, onOpenChange }: RewardCelebrationDialogProps) {
  if (!reward) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl overflow-hidden border-white/10 bg-slate-950/95 p-0 text-white">
        <div className="relative p-6 sm:p-8">
          <motion.div
            className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.32),transparent_52%),radial-gradient(circle_at_bottom_right,rgba(34,211,238,0.22),transparent_42%)]"
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative">
            <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-[0.3em] text-violet-200/80">
              <Sparkles className="h-4 w-4" /> reward claimed
            </div>
            <h3 className="mt-3 text-center text-3xl font-semibold">{reward.definition.title}</h3>
            <p className="mx-auto mt-3 max-w-md text-center text-sm leading-7 text-slate-300">
              {reward.definition.description}
            </p>
            <div className="mx-auto mt-6 max-w-sm">
              <RewardArt visualKey={reward.definition.visualKey} title={reward.definition.title} rarity={reward.definition.rarity} size="lg" />
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4 text-center">
                <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Kategori</div>
                <div className="mt-2 font-medium capitalize">{reward.definition.category}</div>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4 text-center">
                <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Rarity</div>
                <div className="mt-2 font-medium capitalize">{reward.definition.rarity}</div>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4 text-center">
                <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Milestone</div>
                <div className="mt-2 font-medium capitalize">{reward.definition.celebrationLevel}</div>
              </div>
            </div>
            <div className="mt-6 flex justify-center">
              <Button type="button" size="lg" onClick={() => onOpenChange(false)}>
                Lanjutkan progres
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
