import { useI18n } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AttributeInput } from "./AttributeInput";
import { AttributeRoller } from "./AttributeRoller";
import { BookSelect } from "./BookSelect";

interface CharacterFormProps {
  name: string;
  onNameChange: (name: string) => void;
  bookVol: number;
  onBookVolChange: (vol: number) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  // Roll mode
  csRoll: number | null;
  epRoll: number | null;
  onCsRoll: (value: number) => void;
  onEpRoll: (value: number) => void;
  chickenMode: boolean;
  onChickenModeToggle: () => void;
  // Manual mode
  csManual: string;
  epManual: string;
  onCsManualChange: (value: string) => void;
  onEpManualChange: (value: string) => void;
  // Submit
  canCreate: boolean;
  onCreate: () => void;
}

export function CharacterForm({
  name,
  onNameChange,
  bookVol,
  onBookVolChange,
  activeTab,
  onTabChange,
  csRoll,
  epRoll,
  onCsRoll,
  onEpRoll,
  chickenMode,
  onChickenModeToggle,
  csManual,
  epManual,
  onCsManualChange,
  onEpManualChange,
  canCreate,
  onCreate,
}: CharacterFormProps) {
  const { t } = useI18n();
  const csRolled = csRoll !== null;
  const epRolled = epRoll !== null;

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">{t("name")}</Label>
          <Input id="name" value={name} onChange={e => onNameChange(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label>{t("book")}</Label>
          <BookSelect value={bookVol} onChange={onBookVolChange} />
        </div>

        <Tabs value={activeTab} onValueChange={onTabChange}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="roll" className="gap-2">
              <RpgIcon icon="ra-perspective-dice-random" />
              {t("newTab")}
            </TabsTrigger>
            <TabsTrigger value="manual" className="gap-2">
              <RpgIcon icon="ra-quill-ink" />
              {t("existingTab")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="roll" className="space-y-3 mt-3">
            <div className="grid grid-cols-2 gap-3">
              <AttributeRoller
                label={t("combatSkillShort")}
                icon="ra-sword"
                baseValue={10}
                rollValue={csRoll}
                onRoll={onCsRoll}
                disabled={csRolled && !chickenMode}
              />
              <AttributeRoller
                label={t("enduranceShort")}
                icon="ra-hearts"
                baseValue={20}
                rollValue={epRoll}
                onRoll={onEpRoll}
                disabled={epRolled && !chickenMode}
              />
            </div>

            <div className="flex justify-center">
              <Button
                variant={chickenMode ? "default" : "ghost"}
                size="sm"
                onClick={onChickenModeToggle}
                className="gap-1.5 text-xs"
              >
                <span>🐣</span>
                {t("chickenMode")} {chickenMode && "(ON)"}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="manual" className="mt-3">
            <div className="grid grid-cols-2 gap-3">
              <AttributeInput
                label={t("combatSkillShort")}
                icon="ra-sword"
                minValue={10}
                maxValue={19}
                value={csManual}
                onChange={onCsManualChange}
              />
              <AttributeInput
                label={t("enduranceShort")}
                icon="ra-hearts"
                minValue={20}
                maxValue={29}
                value={epManual}
                onChange={onEpManualChange}
              />
            </div>
          </TabsContent>
        </Tabs>

        <Button className="w-full gap-2" disabled={!canCreate} onClick={onCreate}>
          <RpgIcon icon="ra-aware" />
          {t("create")}
        </Button>
      </CardContent>
    </Card>
  );
}
