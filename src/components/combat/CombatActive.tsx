import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useI18n } from "@/i18n";
import { D10 } from "@/components/D10";
import { Zap, Edit2, ChevronDown, ChevronRight } from "lucide-react";
import type { Character } from "@/char";
import type { CombatState } from "@/types/combat";
import { getCombatResult } from "@/data/combatTable";
import { EnemyStats } from "./EnemyStats";
import { CombatHistory } from "./CombatHistory";
import { CombatModifierList } from "./CombatModifierList";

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
  const [overrideDialogOpen, setOverrideDialogOpen] = useState(false);
  const [overrideInput, setOverrideInput] = useState("");
  const [modifiersOpen, setModifiersOpen] = useState(false);

  // Calculate effective player CS
  const baseCS = character.attributes.cs.base;
  const modifierCS = state.modifiers
    .filter(m => m.enabled && m.attribute === "cs")
    .reduce((sum, m) => sum + m.value, 0);
  const effectiveCS = state.csOverride ?? (baseCS + modifierCS);
  
  // Calculate combat ratio (clamped to -11/11)
  const calculatedRatio = effectiveCS - state.enemy.cs;
  const clampedRatio = Math.max(-11, Math.min(11, calculatedRatio));
  const combatRatio = state.ratioOverride ?? clampedRatio;

  // Calculate damage preview
  const damagePreview = currentRoll !== null ? (() => {
    const result = getCombatResult(combatRatio, currentRoll);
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

  const handleOpenOverride = () => {
    setOverrideInput(state.ratioOverride?.toString() ?? "");
    setOverrideDialogOpen(true);
  };

  const handleSetOverride = () => {
    const value = parseInt(overrideInput);
    if (!isNaN(value)) {
      onUpdateState({ ratioOverride: value });
    }
    setOverrideDialogOpen(false);
  };

  const handleClearOverride = () => {
    onUpdateState({ ratioOverride: null });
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
                {t("combatSkillShort")}: {effectiveCS} ({modifierCS > 0 ? "+" : ""}{modifierCS})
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
                    <>{clampedRatio > 0 ? "+" : ""}{clampedRatio}</>
                  ) : (
                    <>{combatRatio > 0 ? "+" : ""}{combatRatio}</>
                  )}
                </div>
                {state.ratioOverride !== null && (
                  <div className="text-3xl font-bold text-primary">
                    {combatRatio > 0 ? "+" : ""}{combatRatio}
                  </div>
                )}
                <Dialog open={overrideDialogOpen} onOpenChange={setOverrideDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      size="icon"
                      variant={state.ratioOverride !== null ? "default" : "ghost"}
                      className="h-6 w-6"
                      onClick={handleOpenOverride}
                    >
                      <Edit2 className="h-3 w-3" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t("overrideRatio")}</DialogTitle>
                      <DialogDescription>
                        {t("combatRatio")}: {clampedRatio > 0 ? "+" : ""}{clampedRatio}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <Input
                        type="number"
                        value={overrideInput}
                        onChange={(e) => setOverrideInput(e.target.value)}
                        placeholder={t("override")}
                        className="text-center text-lg"
                        min={-11}
                        max={11}
                      />
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setOverrideDialogOpen(false)}>
                        {t("cancel")}
                      </Button>
                      {state.ratioOverride !== null && (
                        <Button variant="destructive" onClick={() => {
                          handleClearOverride();
                          setOverrideDialogOpen(false);
                        }}>
                          {t("clearOverride")}
                        </Button>
                      )}
                      <Button onClick={handleSetOverride}>
                        {t("setOverride")}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>

          {/* Modifiers Collapsible - inside ratio box */}
          <Collapsible
            open={modifiersOpen}
            onOpenChange={setModifiersOpen}
            className="border-t mt-3 pt-3"
          >
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between p-2 h-auto">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{t("modifiers")}</span>
                  {(() => {
                    const epBonus = state.modifiers
                      .filter(m => m.enabled && m.attribute === "ep")
                      .reduce((sum, m) => sum + m.value, 0);
                    return epBonus > 0 ? (
                      <span className="text-xs text-muted-foreground">
                        ({t("enduranceShort")} +{epBonus})
                      </span>
                    ) : null;
                  })()}
                </div>
                {modifiersOpen ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2 space-y-3">
              <CombatModifierList
                modifiers={state.modifiers}
                onToggle={handleToggleModifier}
                disabled={false}
              />
              
              {/* Multiplier Toggles - inside collapsible */}
              <div className="border-t pt-3">
                <div className="text-sm font-medium mb-2">{t("damageModifiers")}</div>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      id="player-2x-active"
                      checked={state.currentPlayerDoubleDamage}
                      onCheckedChange={(checked) => onUpdateState({
                        currentPlayerDoubleDamage: checked === true
                      })}
                    />
                    <Zap className="h-4 w-4 text-green-600" />
                    <span className="text-sm">{t("playerDouble")}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      id="enemy-2x-active"
                      checked={state.currentEnemyDoubleDamage}
                      onCheckedChange={(checked) => onUpdateState({
                        currentEnemyDoubleDamage: checked === true
                      })}
                    />
                    <Zap className="h-4 w-4 text-red-600" />
                    <span className="text-sm">{t("enemyDouble")}</span>
                  </label>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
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
