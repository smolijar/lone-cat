import { Card, CardContent } from "@/components/ui/card";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { GameSystemId } from "@/systems";
import { cn } from "@/lib/utils";
import { useI18n, type TranslationKey } from "@/i18n";

interface SystemOption {
  id: GameSystemId;
  nameKey: TranslationKey;
  icon: string;
  disabled?: boolean;
  disabledReasonKey?: TranslationKey;
}

const SYSTEMS: SystemOption[] = [
  {
    id: GameSystemId.LoneWolf,
    nameKey: "loneWolf",
    icon: "ra-wolf-head",
  },
  {
    id: GameSystemId.FightingFantasy,
    nameKey: "fightingFantasy",
    icon: "ra-sword",
    disabled: true,
    disabledReasonKey: "comingSoon",
  },
];

interface SystemSelectorProps {
  value: GameSystemId;
  onChange: (systemId: GameSystemId) => void;
}

export function SystemSelector({ value, onChange }: SystemSelectorProps) {
  const { t } = useI18n();

  return (
    <div className="grid grid-cols-2 gap-4">
      {SYSTEMS.map((system) => (
        <Card
          key={system.id}
          className={cn(
            "cursor-pointer transition-all hover:bg-accent/50",
            value === system.id && "ring-2 ring-primary bg-accent/10",
            system.disabled && "opacity-50 cursor-not-allowed hover:bg-background"
          )}
          onClick={() => !system.disabled && onChange(system.id)}
        >
          <CardContent className="flex flex-col items-center justify-center p-4 text-center h-32">
            <div className={cn(
              "mb-2",
              value === system.id && "text-primary"
            )}>
              <RpgIcon icon={system.icon} className="ra-2x" />
            </div>
            <h3 className="font-semibold text-sm leading-tight">{t(system.nameKey)}</h3>
            {system.disabled && (
              <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded mt-1.5">
                {system.disabledReasonKey ? t(system.disabledReasonKey) : ""}
              </span>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
