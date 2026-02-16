import { Card, CardContent } from "@/components/ui/card";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { GameSystemId } from "@/systems";
import { cn } from "@/lib/utils";

interface SystemOption {
  id: GameSystemId;
  name: string;
  icon: string;
  disabled?: boolean;
  disabledReason?: string;
}

const SYSTEMS: SystemOption[] = [
  {
    id: GameSystemId.LoneWolf,
    name: "Lone Wolf",
    icon: "ra-wolf-head",
  },
  {
    id: GameSystemId.FightingFantasy,
    name: "Fighting Fantasy",
    icon: "ra-sword",
    disabled: true,
    disabledReason: "Coming soon",
  },
];

interface SystemSelectorProps {
  value: GameSystemId;
  onChange: (systemId: GameSystemId) => void;
}

export function SystemSelector({ value, onChange }: SystemSelectorProps) {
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
            <h3 className="font-semibold text-sm leading-tight">{system.name}</h3>
            {system.disabled && (
              <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded mt-1.5">
                {system.disabledReason}
              </span>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
