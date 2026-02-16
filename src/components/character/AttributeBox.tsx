import { RpgIcon } from "@/components/ui/rpg-icon";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface AttributeBoxProps {
  label: string;
  icon: string;
  value: number;
  maxValue?: number;
  onClick?: () => void;
  colorBar?: { percentage: number };
  modifier?: number;
  layout?: "horizontal" | "vertical";
  labelTooltip?: string;
}

function getHealthColor(percentage: number): string {
  if (percentage > 66) return "bg-green-500";
  if (percentage > 33) return "bg-yellow-500";
  return "bg-red-500";
}

export function AttributeBox({ 
  label, 
  icon, 
  value, 
  maxValue, 
  onClick, 
  colorBar, 
  modifier,
  layout = "horizontal",
  labelTooltip,
}: AttributeBoxProps) {
  const displayValue = modifier ? value + modifier : value;
  
  if (layout === "vertical") {
    return (
      <div
        onClick={onClick}
        className={cn(
          "flex flex-col items-center gap-1 p-3 bg-secondary/50 rounded-lg border border-border/50",
          onClick && "cursor-pointer hover:bg-accent/50 transition-colors",
        )}
      >
        <RpgIcon icon={icon} className="ra-lg text-primary" />
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="text-xs font-medium tracking-wide uppercase text-muted-foreground">
                {label}
              </span>
            </TooltipTrigger>
            {labelTooltip && (
              <TooltipContent>
                <p>{labelTooltip}</p>
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
        <span className="text-2xl font-black tabular-nums">
          {value}
          {maxValue !== undefined && <span className="text-muted-foreground text-sm">/{maxValue}</span>}
        </span>
      </div>
    );
  }
  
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
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-xs font-medium uppercase text-muted-foreground">{label}</span>
              </TooltipTrigger>
              {labelTooltip && (
                <TooltipContent>
                  <p>{labelTooltip}</p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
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
