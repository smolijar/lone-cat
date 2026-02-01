import { useI18n } from "@/i18n";
import type { CombatRound } from "@/types/combat";

interface CombatHistoryProps {
  rounds: CombatRound[];
}

export function CombatHistory({ rounds }: CombatHistoryProps) {
  const { t } = useI18n();

  if (rounds.length === 0) {
    return null;
  }

  // Calculate EP before damage for each round
  const getEpBefore = (roundIndex: number, isPlayer: boolean): number => {
    if (roundIndex === 0) {
      // First round - we need to calculate from the "after" values
      const round = rounds[0];
      if (!round) return 0;
      if (isPlayer) {
        return round.playerEpAfter + round.playerDamage;
      } else {
        return round.enemyEpAfter + round.enemyDamage;
      }
    }
    // Use previous round's "after" value
    const prevRound = rounds[roundIndex - 1];
    if (!prevRound) return 0;
    return isPlayer ? prevRound.playerEpAfter : prevRound.enemyEpAfter;
  };

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">{t("combatHistory")}</h3>
      <div className="border rounded-md overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-2 py-1 text-left font-medium">{t("round")}</th>
              <th className="px-2 py-1 text-center font-medium">{t("roll")}</th>
              <th className="px-2 py-1 text-center font-medium">{t("combatRatio")}</th>
              <th className="px-2 py-1 text-right font-medium">{t("enemyEp")}</th>
              <th className="px-2 py-1 text-right font-medium">{t("yourEp")}</th>
            </tr>
          </thead>
          <tbody>
            {rounds.map((round, index) => {
              const enemyBefore = getEpBefore(index, false);
              const playerBefore = getEpBefore(index, true);
              
              return (
                <tr key={round.roundNumber} className="border-t hover:bg-muted/30">
                  <td className="px-2 py-1 font-medium">{round.roundNumber}</td>
                  <td className="px-2 py-1 text-center">{round.diceRoll}</td>
                  <td className="px-2 py-1 text-center">
                    {round.combatRatio > 0 ? "+" : ""}{round.combatRatio}
                  </td>
                  <td className="px-2 py-1 text-right">
                    {enemyBefore} (-{round.enemyDamage}
                    {round.playerDoubleDamage && <span className="text-xs">×2</span>})
                  </td>
                  <td className="px-2 py-1 text-right">
                    {playerBefore} (-{round.playerDamage}
                    {round.enemyDoubleDamage && <span className="text-xs">×2</span>})
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
