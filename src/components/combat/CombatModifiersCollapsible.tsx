import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useI18n } from "@/i18n";
import { Zap, ChevronDown, ChevronRight } from "lucide-react";
import type { CombatModifier } from "@/types/combat";
import { CombatModifierList } from "./CombatModifierList";

interface CombatModifiersCollapsibleProps {
  modifiers: CombatModifier[];
  onToggleModifier?: (itemId: string) => void;
  playerDoubleDamage?: boolean;
  enemyDoubleDamage?: boolean;
  onTogglePlayerDouble?: (enabled: boolean) => void;
  onToggleEnemyDouble?: (enabled: boolean) => void;
  disabled?: boolean;
  defaultOpen?: boolean;
}

export function CombatModifiersCollapsible({
  modifiers,
  onToggleModifier,
  playerDoubleDamage = false,
  enemyDoubleDamage = false,
  onTogglePlayerDouble,
  onToggleEnemyDouble,
  disabled = false,
  defaultOpen = false,
}: CombatModifiersCollapsibleProps) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const epBonus = modifiers
    .filter(m => m.enabled && m.attribute === "ep")
    .reduce((sum, m) => sum + m.value, 0);

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="border-t mt-3 pt-3"
    >
      <CollapsibleTrigger asChild>
        <Button variant="ghost" className="w-full justify-between p-2 h-auto">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{t("modifiers")}</span>
            {epBonus > 0 && (
              <span className="text-xs text-muted-foreground">
                ({t("enduranceShort")} +{epBonus})
              </span>
            )}
          </div>
          {isOpen ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-2 space-y-3">
        {onToggleModifier && (
          <CombatModifierList
            modifiers={modifiers}
            onToggle={onToggleModifier}
            disabled={disabled}
          />
        )}

        {/* Damage Multiplier Toggles */}
        {(onTogglePlayerDouble || onToggleEnemyDouble) && (
          <div className="border-t pt-3">
            <div className="text-sm font-medium mb-2">{t("damageModifiers")}</div>
            <div className="flex flex-col gap-2">
              {onTogglePlayerDouble && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={playerDoubleDamage}
                    onCheckedChange={(checked) => onTogglePlayerDouble(checked === true)}
                  />
                  <Zap className="h-4 w-4 text-green-600" />
                  <span className="text-sm">{t("playerDouble")}</span>
                </label>
              )}
              {onToggleEnemyDouble && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={enemyDoubleDamage}
                    onCheckedChange={(checked) => onToggleEnemyDouble(checked === true)}
                  />
                  <Zap className="h-4 w-4 text-red-600" />
                  <span className="text-sm">{t("enemyDouble")}</span>
                </label>
              )}
            </div>
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
