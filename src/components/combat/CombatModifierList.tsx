import { Checkbox } from "@/components/ui/checkbox";
import { useI18n } from "@/i18n";
import type { CombatModifier } from "@/types/combat";

interface CombatModifierListProps {
  modifiers: CombatModifier[];
  onToggle: (itemId: string) => void;
  disabled?: boolean;
}

export function CombatModifierList({ modifiers, onToggle, disabled }: CombatModifierListProps) {
  const { t } = useI18n();

  const csModifiers = modifiers.filter(m => m.attribute === "cs");
  const totalBonus = csModifiers
    .filter(m => m.enabled)
    .reduce((sum, m) => sum + m.value, 0);

  if (csModifiers.length === 0) {
    return (
      <div className="text-sm text-muted-foreground italic">
        {t("none")}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {csModifiers.map((modifier) => {
        const isDisabled = disabled || (modifier.source === "potion" && disabled !== false);
        
        return (
          <div key={modifier.itemId} className="flex items-center gap-2">
            <Checkbox
              id={`modifier-${modifier.itemId}`}
              checked={modifier.enabled}
              onCheckedChange={() => !isDisabled && onToggle(modifier.itemId)}
              disabled={isDisabled}
            />
            <label
              htmlFor={`modifier-${modifier.itemId}`}
              className={`text-sm flex-1 cursor-pointer ${
                isDisabled ? "text-muted-foreground line-through" : ""
              }`}
            >
              {modifier.name} ({modifier.value > 0 ? "+" : ""}{modifier.value} {t("combatSkillShort")})
              {modifier.source === "potion" && (
                <span className="ml-2 text-xs text-muted-foreground">
                  ({t("potionConsumed")})
                </span>
              )}
            </label>
          </div>
        );
      })}
      <div className="pt-2 border-t">
        <div className="text-sm font-medium">
          {t("combatSkillShort")} {t("modifiers")}: {totalBonus > 0 ? "+" : ""}{totalBonus}
        </div>
      </div>
    </div>
  );
}
