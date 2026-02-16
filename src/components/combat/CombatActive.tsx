import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/i18n";
import { D10 } from "@/components/D10";
import { Zap } from "lucide-react";
import type { Character } from "@/char";
import type { CombatState } from "@/types/combat";
import { getCombatResult } from "@/systems/lone-wolf/combat-table";
import { calculateCombatRatio } from "@/lib/combat-utils";
import { EnemyStats } from "./EnemyStats";
import { CombatHistory } from "./CombatHistory";
import { CombatRatioOverrideDialog } from "./CombatRatioOverrideDialog";
import { CombatModifiersCollapsible } from "./CombatModifiersCollapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface CombatActiveProps {
  character: Character;
  state: CombatState;
  onUpdateState: (updates: Partial<CombatState>) => void;
  onRoll: (diceValue: number) => void;
  onFlee: () => void;
  onExit: () => void;
}

export function CombatActive({
  character,
  state,
  onUpdateState,
  onRoll,
  onFlee,
  onExit,
}: CombatActiveProps) {
  const { t } = useI18n();
  const [currentRoll, setCurrentRoll] = useState<number | null>(null);

  // Calculate combat ratio using the utility function
  const ratioCalc = calculateCombatRatio(
    character.attributes.cs.base,
    state.modifiers,
    state.enemy.cs,
    state.csOverride,
    state.ratioOverride
  );

  // Calculate damage preview
  const damagePreview = currentRoll !== null ? (() => {
    const result = getCombatResult(ratioCalc.finalRatio, currentRoll);
    const enemyDamage = state.currentPlayerDoubleDamage ? result.enemyDamage * 2 : result.enemyDamage;
    const playerDamage = state.currentEnemyDoubleDamage ? result.playerDamage * 2 : result.playerDamage;
    return { enemyDamage, playerDamage };
  })() : null;

  const handleDiceRoll = (value: number) => {
    setCurrentRoll(value);
  };

  const handleAcceptRoll = () => {
    if (currentRoll !== null) {
      onRoll(currentRoll);
      setCurrentRoll(null);
    }
  };

  const handleDiscardRoll = () => {
    setCurrentRoll(null);
  };

  const handleToggleModifier = (itemId: string) => {
    const updatedModifiers = state.modifiers.map(m => 
      m.itemId === itemId && m.source !== "potion" ? { ...m, enabled: !m.enabled } : m
    );
    onUpdateState({ modifiers: updatedModifiers });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("combat")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Player & Enemy Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Player Stats */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{character.name}</h3>
              <div className="text-sm text-muted-foreground">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span>
                        {t("combatSkillShort")}: {ratioCalc.effectiveCS} ({ratioCalc.modifierCS > 0 ? "+" : ""}{ratioCalc.modifierCS})
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{t("combatSkill")}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm font-medium">
                {state.playerCurrentEp}/{character.attributes.ep.base}
              </div>
              <div className="flex-1">
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      (state.playerCurrentEp / character.attributes.ep.base * 100) > 66 
                        ? "bg-green-500" 
                        : (state.playerCurrentEp / character.attributes.ep.base * 100) > 33 
                        ? "bg-yellow-500" 
                        : "bg-red-500"
                    }`}
                    style={{ width: `${(state.playerCurrentEp / character.attributes.ep.base) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Enemy Stats */}
          <EnemyStats enemy={state.enemy} />
        </div>

        {/* Combat Ratio */}
        <div className="p-4 bg-muted/50 rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground mb-1">{t("combatRatio")}</div>
              <div className="flex items-center gap-2">
                <div className={state.ratioOverride !== null ? "text-3xl font-bold line-through opacity-60" : "text-3xl font-bold"}>
                  {state.ratioOverride !== null ? (
                    <>{ratioCalc.clampedRatio > 0 ? "+" : ""}{ratioCalc.clampedRatio}</>
                  ) : (
                    <>{ratioCalc.finalRatio > 0 ? "+" : ""}{ratioCalc.finalRatio}</>
                  )}
                </div>
                {state.ratioOverride !== null && (
                  <div className="text-3xl font-bold text-primary">
                    {ratioCalc.finalRatio > 0 ? "+" : ""}{ratioCalc.finalRatio}
                  </div>
                )}
                <CombatRatioOverrideDialog
                  calculatedRatio={ratioCalc.clampedRatio}
                  currentOverride={state.ratioOverride}
                  onSetOverride={(ratio) => onUpdateState({ ratioOverride: ratio })}
                  onClearOverride={() => onUpdateState({ ratioOverride: null })}
                />
              </div>
            </div>
          </div>

          {/* Modifiers Collapsible */}
          <CombatModifiersCollapsible
            modifiers={state.modifiers}
            onToggleModifier={handleToggleModifier}
            playerDoubleDamage={state.currentPlayerDoubleDamage}
            enemyDoubleDamage={state.currentEnemyDoubleDamage}
            onTogglePlayerDouble={(enabled) => onUpdateState({ currentPlayerDoubleDamage: enabled })}
            onToggleEnemyDouble={(enabled) => onUpdateState({ currentEnemyDoubleDamage: enabled })}
          />
        </div>

        {/* Dice & Actions */}
        <div className="space-y-4">
          <div className="flex justify-center">
            <D10 
              value={currentRoll ?? undefined} 
              onRoll={currentRoll === null ? handleDiceRoll : undefined}
              disabled={currentRoll !== null}
              size="md" 
            />
          </div>

          {/* Damage Preview */}
          {damagePreview && (
            <div className="bg-muted/30 p-4 rounded-lg space-y-2">
              <div className="text-center text-sm font-medium text-muted-foreground mb-2">
                {t("damagePreview")}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-1">{t("enemy")}</div>
                  <div className="flex items-center justify-center gap-2">
                    {state.currentPlayerDoubleDamage && (
                      <Zap className="h-4 w-4 text-green-600" />
                    )}
                    <span className="text-2xl font-bold">
                      {state.enemy.ep} (-{damagePreview.enemyDamage})
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    → {Math.max(0, state.enemy.ep - damagePreview.enemyDamage)} {t("enduranceShort")}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-1">{t("yourEp")}</div>
                  <div className="flex items-center justify-center gap-2">
                    {state.currentEnemyDoubleDamage && (
                      <Zap className="h-4 w-4 text-red-600" />
                    )}
                    <span className="text-2xl font-bold">
                      {state.playerCurrentEp} (-{damagePreview.playerDamage})
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    → {Math.max(0, state.playerCurrentEp - damagePreview.playerDamage)} {t("enduranceShort")}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <Button 
              onClick={handleAcceptRoll}
              disabled={currentRoll === null}
              className="col-span-2"
            >
              {t("acceptRoll")}
            </Button>
            <Button 
              onClick={handleDiscardRoll}
              variant="outline"
              disabled={currentRoll === null}
            >
              {t("discardRoll")}
            </Button>
            <Button onClick={onFlee} variant="outline">
              {t("flee")}
            </Button>
          </div>
        </div>

        {/* Combat History */}
        {state.rounds.length > 0 && (
          <CombatHistory rounds={state.rounds} />
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={onExit} variant="outline" className="w-full">
          {t("exitCombat")}
        </Button>
      </CardFooter>
    </Card>
  );
}
