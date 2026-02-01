import { D10 } from "@/components/D10";
import { RpgIcon } from "@/components/ui/rpg-icon";

interface AttributeRollerProps {
  label: string;
  icon: string;
  baseValue: number;
  rollValue: number | null;
  onRoll: (value: number) => void;
  disabled?: boolean;
}

export function AttributeRoller({ label, icon, baseValue, rollValue, onRoll, disabled }: AttributeRollerProps) {
  return (
    <div className="flex flex-col items-center gap-2 p-4 rounded-lg border bg-card/50">
      <div className="flex items-center gap-2">
        <RpgIcon icon={icon} />
        <span className="font-semibold">{label}</span>
      </div>

      <D10 value={rollValue ?? undefined} onRoll={onRoll} size="sm" disabled={disabled} />

      <div className="flex items-center gap-1.5 text-sm">
        <span className="text-muted-foreground">{baseValue}</span>
        <span className="text-muted-foreground">+</span>
        <span className="font-bold text-primary">{rollValue ?? "?"}</span>
        <span className="text-muted-foreground">=</span>
        <span className="font-black">{rollValue !== null ? baseValue + rollValue : "?"}</span>
      </div>
    </div>
  );
}
