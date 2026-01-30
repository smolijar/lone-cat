import { NumberInput } from "@/components/ui/number-input";
import { RpgIcon } from "@/components/ui/rpg-icon";

interface AttributeInputProps {
  label: string;
  icon: string;
  minValue: number;
  maxValue: number;
  value: string;
  onChange: (value: string) => void;
}

export function AttributeInput({ label, icon, minValue, maxValue, value, onChange }: AttributeInputProps) {
  const numValue = parseInt(value) || minValue;

  return (
    <div className="flex flex-col items-center gap-3 p-4 rounded-lg border bg-card/50">
      <div className="flex items-center gap-2">
        <RpgIcon icon={icon} />
        <span className="font-semibold">{label}</span>
      </div>
      <NumberInput
        value={numValue}
        onChange={v => onChange(String(v))}
        min={minValue}
        max={maxValue}
      />
    </div>
  );
}
