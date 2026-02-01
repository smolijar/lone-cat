import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberInput } from "@/components/ui/number-input";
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
import { Sword, Heart, Zap, Edit2, ChevronDown, ChevronRight } from "lucide-react";
import type { Character } from "@/char";
import type { CombatState } from "@/types/combat";
import { CombatModifierList } from "./CombatModifierList";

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
              <span className="text-sm font-medium min-w-[24px]">{t("combatSkillShort")}</span>
              <NumberInput
                value={state.enemy.cs}
                onChange={(cs) => onUpdateState({ enemy: { ...state.enemy, cs } })}
                min={0}
              />
            </div>

            {/* EP Input */}
            <div className="flex items-center gap-2 flex-1">
              <Heart className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium min-w-[24px]">{t("enduranceShort")}</span>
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
              />
              
              {/* Multiplier Toggles - inside collapsible */}
              <div className="border-t pt-3">
                <div className="text-sm font-medium mb-2">{t("damageModifiers")}</div>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      id="player-2x-setup"
                      checked={state.currentPlayerDoubleDamage}
                      onCheckedChange={(checked) => 
                        onUpdateState({ currentPlayerDoubleDamage: checked as boolean })
                      }
                    />
                    <Zap className="h-4 w-4 text-green-600" />
                    <span className="text-sm">{t("playerDouble")}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      id="enemy-2x-setup"
                      checked={state.currentEnemyDoubleDamage}
                      onCheckedChange={(checked) => 
                        onUpdateState({ currentEnemyDoubleDamage: checked as boolean })
                      }
                    />
                    <Zap className="h-4 w-4 text-red-600" />
                    <span className="text-sm">{t("enemyDouble")}</span>
                  </label>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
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
