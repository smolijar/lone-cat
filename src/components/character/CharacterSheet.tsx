import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { useI18n } from "@/i18n";
import { RotateCcw } from "lucide-react";
import { AttributeBox } from "./AttributeBox";

interface CharacterSheetProps {
  name: string;
  cs: number;
  ep: number;
  epCap: number;
  onReset: () => void;
}

export function CharacterSheet({ name, cs, ep, epCap, onReset }: CharacterSheetProps) {
  const { t } = useI18n();

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <RpgIcon icon="ra-player-king" className="ra-2x text-primary" />
          <span className="text-2xl font-black">{name}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <AttributeBox label={t("combatSkill")} value={cs} icon="ra-sword" layout="vertical" />
          <AttributeBox label={t("endurance")} value={ep} maxValue={epCap} icon="ra-hearts" layout="vertical" />
        </div>

        <Button variant="outline" onClick={onReset} className="w-full gap-2">
          <RotateCcw className="w-4 h-4" />
          {t("newCharacterFull")}
        </Button>
      </CardContent>
    </Card>
  );
}
