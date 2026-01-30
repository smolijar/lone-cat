import { RpgIcon } from "@/components/ui/rpg-icon";
import { cn } from "@/lib/utils";

interface AttributeBoxProps {
  label: string;
  icon: string;
  value: number;
  maxValue?: number;
  onClick?: () => void;
  colorBar?: { percentage: number };
  modifier?: number;
}

function getHealthColor(percentage: number): string {
  if (percentage > 66) return "bg-green-500";
  if (percentage > 33) return "bg-yellow-500";
  return "bg-red-500";
}

export function AttributeBox({ label, icon, value, maxValue, onClick, colorBar, modifier }: AttributeBoxProps) {
  const displayValue = modifier ? value + modifier : value;
  
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 p-3 bg-secondary/50 rounded-lg border border-border/50",
        onClick && "cursor-pointer hover:bg-accent/50 transition-colors",
      )}
    >
      <RpgIcon icon={icon} className="ra-lg text-primary shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1">
          <span className="text-xs font-medium uppercase text-muted-foreground">{label}</span>
          <span className="text-lg font-black tabular-nums ml-auto">
            {displayValue}
            {modifier !== undefined && modifier !== 0 && (
              <span className="text-xs text-muted-foreground ml-1">
                ({value}{modifier > 0 ? "+" : ""}{modifier})
              </span>
            )}
            {maxValue !== undefined && <span className="text-muted-foreground text-sm">/{maxValue}</span>}
          </span>
        </div>
        {colorBar && (
          <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden mt-1">
            <div
              className={cn("h-full rounded-full transition-all", getHealthColor(colorBar.percentage))}
              style={{ width: `${colorBar.percentage}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
