import type { Character } from "@/char";
import type { SkillDefinition, WeaponTypeDefinition } from "@/systems";
import { useI18n } from "@/i18n";
import type { TranslationKey } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SkillEditDialogProps {
  open: boolean;
  skill: SkillDefinition | null;
  detail: Character["skillDetails"][string] | undefined;
  weaponTypes: WeaponTypeDefinition[];
  effectiveMaxEP: number;
  currentEP: number;
  onClose: () => void;
  onChangeDetail: (detail: Character["skillDetails"][string]) => void;
  onRemove: () => void;
}

const WEAPON_TYPE_TRANSLATION_KEYS: Record<string, TranslationKey> = {
  dagger: "weaponTypeDagger",
  spear: "weaponTypeSpear",
  mace: "weaponTypeMace",
  short_sword: "weaponTypeShortSword",
  warhammer: "weaponTypeWarhammer",
  sword: "weaponTypeSword",
  axe: "weaponTypeAxe",
  quarterstaff: "weaponTypeQuarterstaff",
  broadsword: "weaponTypeBroadsword",
  bow: "weaponTypeBow",
};

export function SkillEditDialog({
  open,
  skill,
  detail,
  weaponTypes,
  effectiveMaxEP,
  currentEP,
  onClose,
  onChangeDetail,
  onRemove,
}: SkillEditDialogProps) {
  const { t } = useI18n();
  if (!skill) return null;

  const healingCharges = detail?.healingCharges ?? { current: 3, max: 3 };
  const curingCharges = detail?.curingCharges ?? { current: 3, max: 3 };
  const showCapHint = currentEP >= effectiveMaxEP;

  return (
    <Dialog open={open} onOpenChange={next => !next && onClose()}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>{skill.name}</DialogTitle>
          <DialogDescription>{skill.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {skill.id === "weaponskill" && (
            <div className="space-y-1">
              <Label className="text-xs">{t("weaponType")}</Label>
              <Select
                value={detail?.weaponType}
                onValueChange={(weaponType) => onChangeDetail({ ...detail, weaponType })}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("selectWeaponType")} />
                </SelectTrigger>
                <SelectContent>
                  {weaponTypes.map(type => (
                    <SelectItem key={type.id} value={type.id}>
                      {t(WEAPON_TYPE_TRANSLATION_KEYS[type.id] ?? "weaponType")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {skill.id === "weaponmastery" && (
            <div className="space-y-2">
              <Label className="text-xs">{t("weaponmasteryTypes")}</Label>
              <div className="grid grid-cols-2 gap-2">
                {weaponTypes.map(type => {
                  const selected = detail?.weaponTypes?.includes(type.id) ?? false;
                  return (
                    <label key={type.id} className="flex items-center gap-2 rounded border px-2 py-1 text-xs">
                      <Checkbox
                        checked={selected}
                        onCheckedChange={(checked) => {
                          const set = new Set(detail?.weaponTypes ?? []);
                          if (checked === true) set.add(type.id);
                          else set.delete(type.id);
                          onChangeDetail({ ...detail, weaponTypes: Array.from(set) });
                        }}
                      />
                      {t(WEAPON_TYPE_TRANSLATION_KEYS[type.id] ?? "weaponType")}
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {skill.id === "healing" && (
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                <Checkbox
                  checked={detail?.healingCapEnabled === true}
                  onCheckedChange={(checked) =>
                    onChangeDetail({
                      ...detail,
                      healingCapEnabled: checked === true,
                      healingCharges: checked === true ? healingCharges : undefined,
                    })
                  }
                />
                {t("healingCap")}
              </label>
              {detail?.healingCapEnabled && (
                <div className="space-y-2 rounded-md border p-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-xs">{t("healingMaxUses")}</Label>
                    <NumberInput
                      value={healingCharges.max}
                      min={1}
                      max={99}
                      onChange={(max) =>
                        onChangeDetail({
                          ...detail,
                          healingCapEnabled: true,
                          healingCharges: {
                            max,
                            current: Math.min(healingCharges.current, max),
                          },
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-xs">{t("currentCharges")}</Label>
                    <NumberInput
                      value={Math.min(healingCharges.current, healingCharges.max)}
                      min={0}
                      max={healingCharges.max}
                      onChange={(current) =>
                        onChangeDetail({
                          ...detail,
                          healingCapEnabled: true,
                          healingCharges: {
                            ...healingCharges,
                            current,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              )}
              {showCapHint && <p className="text-xs text-muted-foreground">{t("alreadyAtMaxEndurance")}</p>}
            </div>
          )}

          {skill.id === "curing" && (
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                <Checkbox
                  checked={detail?.curingCapEnabled === true}
                  onCheckedChange={(checked) =>
                    onChangeDetail({
                      ...detail,
                      curingCapEnabled: checked === true,
                      curingCharges: checked === true ? curingCharges : undefined,
                    })
                  }
                />
                {t("curingCap")}
              </label>
              {detail?.curingCapEnabled && (
                <div className="space-y-2 rounded-md border p-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-xs">{t("curingMaxUses")}</Label>
                    <NumberInput
                      value={curingCharges.max}
                      min={1}
                      max={99}
                      onChange={(max) =>
                        onChangeDetail({
                          ...detail,
                          curingCapEnabled: true,
                          curingCharges: {
                            max,
                            current: Math.min(curingCharges.current, max),
                          },
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-xs">{t("currentCharges")}</Label>
                    <NumberInput
                      value={Math.min(curingCharges.current, curingCharges.max)}
                      min={0}
                      max={curingCharges.max}
                      onChange={(current) =>
                        onChangeDetail({
                          ...detail,
                          curingCapEnabled: true,
                          curingCharges: {
                            ...curingCharges,
                            current,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              )}
              {showCapHint && <p className="text-xs text-muted-foreground">{t("alreadyAtMaxEndurance")}</p>}
            </div>
          )}

          <div className="flex justify-between gap-2 border-t pt-3">
            <Button variant="outline" onClick={onClose}>{t("cancel")}</Button>
            <Button variant="destructive" onClick={onRemove}>{t("delete")}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
