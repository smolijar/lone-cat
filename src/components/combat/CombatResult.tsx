import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/i18n";
import type { CombatState } from "@/types/combat";
import { Trophy, Skull, FootprintsIcon } from "lucide-react";

interface CombatResultProps {
  state: CombatState;
  onApply: () => void;
  onDiscard: () => void;
}

export function CombatResult({ state, onApply, onDiscard }: CombatResultProps) {
  const { t } = useI18n();

  const isVictory = state.status === "victory";
  const isFled = state.status === "fled";
  const epChange = state.playerStartEp - state.playerCurrentEp;

  const consumedPotionNames = state.consumedPotions
    .map((cp) => {
      const modifier = state.modifiers.find((m) => m.itemId === cp.itemId);
      return modifier?.name || "";
    })
    .filter(Boolean);

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onDiscard()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isVictory ? (
              <>
                <Trophy className="w-5 h-5 text-green-600" />
                <span className="text-green-600">{t("victory")}</span>
              </>
            ) : isFled ? (
              <>
                <FootprintsIcon className="w-5 h-5 text-yellow-600" />
                <span className="text-yellow-600">{t("fled")}</span>
              </>
            ) : (
              <>
                <Skull className="w-5 h-5 text-red-600" />
                <span className="text-red-600">{t("defeat")}</span>
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {isVictory && (
              <span>
                <strong>{state.enemy.name}</strong> {t("defeatedIn")}{" "}
                <strong>{state.rounds.length}</strong> {t("rounds")}.
              </span>
            )}
            {isFled && <span>{t("fled")}.</span>}
            {!isVictory && !isFled && <span>{t("defeat")}.</span>}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-4">
          <div className="flex justify-between text-sm">
            <span>{t("yourEndurance")}:</span>
            <span className="font-medium">
              {state.playerStartEp} → {state.playerCurrentEp}{" "}
              <span className="text-red-600">(-{epChange})</span>
            </span>
          </div>

          {consumedPotionNames.length > 0 && (
            <div className="flex justify-between text-sm">
              <span>{t("potionsUsed")}:</span>
              <span className="font-medium">{consumedPotionNames.join(", ")}</span>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={onDiscard} variant="outline">
            {t("discardCombat")}
          </Button>
          <Button onClick={onApply}>
            {t("applyResults")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
