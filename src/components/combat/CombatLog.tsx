import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronRight, Trophy, Skull, FootprintsIcon, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n";
import type { CompletedCombat } from "@/types/combat";
import { CombatHistory } from "./CombatHistory";

interface CombatLogProps {
  combatLog: CompletedCombat[];
  onDeleteCombat: (combatId: string) => void;
}

export function CombatLog({ combatLog, onDeleteCombat }: CombatLogProps) {
  const { t } = useI18n();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (combatLog.length === 0) {
    return null;
  }

  const getStatusIcon = (status: CompletedCombat["status"]) => {
    switch (status) {
      case "victory":
        return <Trophy className="h-4 w-4 text-green-600" />;
      case "defeat":
        return <Skull className="h-4 w-4 text-red-600" />;
      case "fled":
        return <FootprintsIcon className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getStatusText = (status: CompletedCombat["status"]) => {
    return t(status);
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  // Sort by timestamp descending (newest first)
  const sortedLog = [...combatLog].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("combatLog")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {sortedLog.map((combat) => {
          const isExpanded = expandedId === combat.id;
          
          return (
            <div key={combat.id} className="border rounded-lg">
              <Button
                variant="ghost"
                className="w-full justify-start p-3 h-auto"
                onClick={() => setExpandedId(isExpanded ? null : combat.id)}
              >
                <div className="flex items-start gap-3 w-full">
                  <div className="mt-1">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </div>
                  
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2 mb-1">
                      {getStatusIcon(combat.status)}
                      <span className="font-semibold">{combat.enemyName}</span>
                      <span className="text-xs text-muted-foreground">
                        {getStatusText(combat.status)}
                      </span>
                    </div>
                    
                    <div className="text-xs text-muted-foreground space-x-3">
                      <span>{t("page")} {combat.startPage}</span>
                      <span>•</span>
                      <span>{combat.rounds.length} {t("rounds")}</span>
                      <span>•</span>
                      <span>{formatTimestamp(combat.timestamp)}</span>
                    </div>

                    <div className="text-xs text-muted-foreground mt-1">
                      <span>
                        {t("combatSkillShort")}: {combat.enemyCs} | {t("enduranceShort")}: {combat.enemyMaxEp}
                      </span>
                      {combat.consumedPotions.length > 0 && (
                        <>
                          <span className="mx-2">•</span>
                          <span>{combat.consumedPotions.length} {t("potionConsumed")}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Button>

              {isExpanded && (
                <div className="px-3 pb-3 border-t">
                  <div className="pt-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="grid grid-cols-2 gap-2 text-sm flex-1">
                        <div>
                          <span className="text-muted-foreground">{t("yourEp")}: </span>
                          <span>{combat.playerStartEp} → {combat.playerEndEp}</span>
                        </div>
                        {combat.consumedPotions.length > 0 && (
                          <div>
                            <span className="text-muted-foreground">{t("potionsUsed")}: </span>
                            <span>{combat.consumedPotions.join(", ")}</span>
                          </div>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCombat(combat.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="pt-2">
                      <CombatHistory rounds={combat.rounds} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
