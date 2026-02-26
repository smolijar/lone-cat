import type { CombatEnemy } from "@/types/combat";
import { useI18n } from "@/i18n";

interface EnemyStatsProps {
  enemy: CombatEnemy;
}

export function EnemyStats({ enemy }: EnemyStatsProps) {
  const { t } = useI18n();
  const percentage = (enemy.ep / enemy.maxEp) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{enemy.name}</h3>
        <div className="text-sm text-muted-foreground">
          {t("combatSkillShort")}: {enemy.cs}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-sm font-medium">
          {enemy.ep}/{enemy.maxEp}
        </div>
        <div className="flex-1">
          <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                percentage > 66 ? "bg-green-500" : percentage > 33 ? "bg-yellow-500" : "bg-red-500"
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
