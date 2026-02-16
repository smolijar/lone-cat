import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { useI18n } from "@/i18n";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Sword, Heart } from "lucide-react";
import type { Character } from "@/char";
import type { CombatState } from "@/types/combat";
import { calculateCombatRatio } from "@/lib/combat-utils";
import { CombatRatioOverrideDialog } from "./CombatRatioOverrideDialog";
import { CombatModifiersCollapsible } from "./CombatModifiersCollapsible";

interface CombatSetupProps {
  character: Character;
  state: CombatState;
  onUpdateState: (updates: Partial<CombatState>) => void;
  onBeginCombat: () => void;
  onCancel: () => void;
  onConsumePotion: (itemId: string) => void;
}

export function CombatSetup({
  character,
  state,
  onUpdateState,
  onBeginCombat,
  onCancel,
  onConsumePotion,
}: CombatSetupProps) {
  const { t } = useI18n();

  // Calculate combat ratio
  const ratioCalc = calculateCombatRatio(
    character.attributes.cs.base,
    state.modifiers,
    state.enemy.cs,
    state.csOverride,
    state.ratioOverride
  );

  // Get consumable potions with CS modifiers
  const consumablePotions = character.items.filter((item) => {
    if (state.consumedPotions.some(cp => cp.itemId === item.id)) {
      return false;
    }
    return (item.type === "potion" || item.type === "food") && 
           item.modifiers?.some(m => m.attribute === "cs");
  });

  const handleToggleModifier = (itemId: string) => {
    const updatedModifiers = state.modifiers.map(m => 
      m.itemId === itemId ? { ...m, enabled: !m.enabled } : m
    );
    onUpdateState({ modifiers: updatedModifiers });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("combat")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Compact Enemy Input */}
        <div className="space-y-3">
          <Input
            value={state.enemy.name}
            onChange={(e) => onUpdateState({
              enemy: { ...state.enemy, name: e.target.value }
            })}
            placeholder={t("enemyName")}
            className="text-lg font-semibold"
          />
          
          <div className="flex items-center gap-3">
            {/* CS Input */}
            <div className="flex items-center gap-2 flex-1">
              <Sword className="h-4 w-4 text-muted-foreground" />
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="text-sm font-medium min-w-[24px]">{t("combatSkillShort")}</span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{t("combatSkill")}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <NumberInput
                value={state.enemy.cs}
                onChange={(cs) => onUpdateState({ enemy: { ...state.enemy, cs } })}
                min={0}
              />
            </div>

            {/* EP Input */}
            <div className="flex items-center gap-2 flex-1">
              <Heart className="h-4 w-4 text-muted-foreground" />
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="text-sm font-medium min-w-[24px]">{t("enduranceShort")}</span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{t("endurance")}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <NumberInput
                value={state.enemy.maxEp}
                onChange={(ep) => onUpdateState({ enemy: { ...state.enemy, ep, maxEp: ep } })}
                min={0}
              />
            </div>
          </div>
        </div>

        {/* Combat Ratio Display */}
        <div className="p-4 bg-muted/50 rounded-lg">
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

        {/* Potions Section */}
        <div className="border-t pt-3">
          {consumablePotions.length > 0 && (
            <div className="mt-3 pt-3 space-y-2 border-t">
              <div className="text-sm font-medium">{t("potionsBeforeCombat")}</div>
              {consumablePotions.map((potion) => {
                const csModifier = potion.modifiers?.find(m => m.attribute === "cs");
                return (
                  <div key={potion.id} className="flex items-center justify-between text-sm">
                    <span>
                      {potion.name} (+{csModifier?.value} {t("combatSkillShort")})
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onConsumePotion(potion.id)}
                    >
                      {t("consumePotion")}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1">
          {t("cancel")}
        </Button>
        <Button 
          onClick={onBeginCombat} 
          className="flex-1"
          disabled={!state.enemy.name || state.enemy.cs <= 0 || state.enemy.maxEp <= 0}
        >
          {t("beginCombat")}
        </Button>
      </CardFooter>
    </Card>
  );
}
