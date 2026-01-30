import { RpgIcon } from "@/components/ui/rpg-icon";
import { cn } from "@/lib/utils";

interface AttributeDisplayProps {
  label: string;
  value: number;
  maxValue?: number;
  icon: string;
  onClick?: () => void;
}

export function AttributeDisplay({ label, value, maxValue, icon, onClick }: AttributeDisplayProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 p-3 bg-secondary/50 rounded-lg border border-border/50",
        onClick && "cursor-pointer hover:bg-accent/50 transition-colors",
      )}
    >
      <RpgIcon icon={icon} className="ra-lg text-primary" />
      <span className="text-xs font-medium tracking-wide uppercase text-muted-foreground">{label}</span>
      <span className="text-2xl font-black tabular-nums">
        {value}
        {maxValue !== undefined && <span className="text-muted-foreground text-sm">/{maxValue}</span>}
      </span>
    </div>
  );
}
