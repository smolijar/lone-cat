import { RpgIcon } from "@/components/ui/rpg-icon";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";

interface EnduranceBarProps {
  value: number;
  cap: number;
  onClick?: () => void;
}

function getHealthColor(percentage: number): string {
  if (percentage > 66) return "bg-green-500";
  if (percentage > 33) return "bg-yellow-500";
  return "bg-red-500";
}

export function EnduranceBar({ value, cap, onClick }: EnduranceBarProps) {
  const { t } = useI18n();
  const percentage = Math.round((value / cap) * 100);
  const colorClass = getHealthColor(percentage);

  return (
    <div
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 p-3 bg-secondary/50 rounded-lg border border-border/50",
        onClick && "cursor-pointer hover:bg-accent/50 transition-colors",
      )}
    >
      <RpgIcon icon="ra-hearts" className="ra-lg text-red-500" />
      <span className="text-xs font-medium tracking-wide uppercase text-muted-foreground">{t("endurance")}</span>
      <span className="text-2xl font-black tabular-nums">
        {value}<span className="text-muted-foreground text-sm">/{cap}</span>
      </span>
      <div className="w-full h-2 bg-secondary rounded-full overflow-hidden mt-1">
        <div
          className={cn("h-full rounded-full transition-all", colorClass)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
