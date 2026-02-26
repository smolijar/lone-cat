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
import { DisciplinesEditor } from "./DisciplinesEditor";
import { SystemSelector } from "./SystemSelector";
import { GameSystemId } from "@/systems";
import type { SkillDefinition } from "@/systems";
import type { SkillDetail } from "@/char";
import { getSystem } from "@/systems";

interface CharacterFormProps {
  step: 1 | 2;
  name: string;
  onNameChange: (name: string) => void;
  systemId: GameSystemId;
  onSystemIdChange: (systemId: GameSystemId) => void;
  bookId: string;
  onBookIdChange: (bookId: string) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  csRoll: number | null;
  epRoll: number | null;
  onCsRoll: (value: number) => void;
  onEpRoll: (value: number) => void;
  chickenMode: boolean;
  onChickenModeToggle: () => void;
  csManual: string;
  epManual: string;
  onCsManualChange: (value: string) => void;
  onEpManualChange: (value: string) => void;
  availableSkills: SkillDefinition[];
  disciplineLimit: number;
  selectedSkillIds: string[];
  lockedSkillIds: string[];
  skillDetails: Record<string, SkillDetail>;
  onAddSkill: (skillId: string) => void;
  onRemoveSkill: (skillId: string) => void;
  onSetSkillDetail: (skillId: string, detail: SkillDetail) => void;
  step1Valid: boolean;
  step2Valid: boolean;
  onNext: () => void;
  onBack: () => void;
  onCreate: () => void;
}

export function CharacterForm({
  step,
  name,
  onNameChange,
  systemId,
  onSystemIdChange,
  bookId,
  onBookIdChange,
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
  availableSkills,
  disciplineLimit,
  selectedSkillIds,
  lockedSkillIds,
  skillDetails,
  onAddSkill,
  onRemoveSkill,
  onSetSkillDetail,
  step1Valid,
  step2Valid,
  onNext,
  onBack,
  onCreate,
}: CharacterFormProps) {
  const { t } = useI18n();
  void onSetSkillDetail;
  const csRolled = csRoll !== null;
  const epRolled = epRoll !== null;
  const system = getSystem(systemId);

  const renderSkillIndicator = (skillId: string) => {
    if (skillId !== "weaponskill") return null;
    const selectedType = skillDetails[skillId]?.weaponType;
    if (!selectedType) return t("selectWeaponType");
    return system.weaponTypes.find(type => type.id === selectedType)?.name ?? t("selectWeaponType");
  };

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        {step === 1 && (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="name">{t("name")}</Label>
              <Input 
                id="name" 
                value={name} 
                onChange={e => onNameChange(e.target.value)}
                placeholder={t("name")}
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t("gameSystem")}</Label>
              <SystemSelector value={systemId} onChange={onSystemIdChange} />
            </div>

            <Button className="w-full gap-2" disabled={!step1Valid} onClick={onNext}>
              {t("next")}
              <RpgIcon icon="ra-arrow-right" />
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="space-y-1.5">
              <Label>{t("book")}</Label>
              <BookSelect systemId={systemId} value={bookId} onChange={onBookIdChange} />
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
                    {t("chickenMode")} {chickenMode && `(${t("chickenModeOn")})`}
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

            <DisciplinesEditor
              availableSkills={availableSkills}
              selectedSkillIds={selectedSkillIds}
              lockedSkillIds={lockedSkillIds}
              disciplineLimit={disciplineLimit}
              onAddSkill={onAddSkill}
              onRemoveSkill={onRemoveSkill}
              renderSkillIndicator={renderSkillIndicator}
            />

            <div className="flex gap-2">
              <Button variant="outline" onClick={onBack} className="gap-2">
                <RpgIcon icon="ra-arrow-left" />
                {t("back")}
              </Button>
              <Button className="flex-1 gap-2" disabled={!step2Valid} onClick={onCreate}>
                <RpgIcon icon="ra-aware" />
                {t("create")}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
