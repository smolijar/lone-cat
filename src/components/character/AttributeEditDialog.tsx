import type { Character } from "@/char";
import { useI18n } from "@/i18n";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { useEffect, useState } from "react";

type Item = Character["items"][number];

interface ItemModifier {
  itemName: string;
  value: number;
}

interface AttributeEditDialogProps {
  open: boolean;
  onClose: () => void;
  attribute: "cs" | "ep";
  base: number;
  current?: number;
  itemModifiers?: ItemModifier[];
  onSave: (base: number, current?: number) => void;
}

const ATTRIBUTE_CONFIG = {
  cs: { icon: "ra-sword", min: 10, max: 19 },
  ep: { icon: "ra-hearts", min: 20, max: 29 },
};

export function AttributeEditDialog({ open, onClose, attribute, base, current, itemModifiers = [], onSave }: AttributeEditDialogProps) {
  const { t } = useI18n();
  const config = ATTRIBUTE_CONFIG[attribute];
  const [newBase, setNewBase] = useState(base);
  const [newCurrent, setNewCurrent] = useState(current ?? base);

  const label = attribute === "cs" ? t("combatSkill") : t("endurance");
  const totalModifier = itemModifiers.reduce((sum, mod) => sum + mod.value, 0);
  const effectiveMax = base + totalModifier;

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setNewBase(base);
      setNewCurrent(current ?? base);
    }
  }, [open, base, current]);

  const handleSave = () => {
    if (attribute === "ep") {
      onSave(newBase, Math.min(newCurrent, effectiveMax));
    } else {
      onSave(newBase);
    }
    onClose();
  };

  const handleBaseChange = (val: number) => {
    setNewBase(val);
    const newMax = val + totalModifier;
    if (newCurrent > newMax) setNewCurrent(newMax);
  };

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[280px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RpgIcon icon={config.icon} />
            {label}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {attribute === "ep" ? (
            <>
              <div className="space-y-2">
                <Label>{t("current")}</Label>
                <NumberInput value={newCurrent} onChange={setNewCurrent} min={0} max={effectiveMax} className="justify-center" />
              </div>
              <div className="space-y-2">
                <Label>{t("base")}</Label>
                <NumberInput
                  value={newBase}
                  onChange={handleBaseChange}
                  min={config.min}
                  max={config.max}
                  className="justify-center"
                />
                {totalModifier !== 0 && (
                  <p className="text-xs text-muted-foreground">
                    {t("capacity")}: {newBase} + {totalModifier} = {effectiveMax}
                  </p>
                )}
              </div>
              {itemModifiers.length > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs">{t("fromItems")}:</Label>
                  <div className="space-y-1">
                    {itemModifiers.map((mod, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs bg-secondary/50 rounded px-2 py-1">
                        <span className="truncate">{mod.itemName}</span>
                        <span className="font-mono font-medium ml-2">
                          {mod.value > 0 ? "+" : ""}{mod.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label>{t("base")}</Label>
                <NumberInput
                  value={newBase}
                  onChange={setNewBase}
                  min={config.min}
                  max={config.max}
                  className="justify-center"
                />
                {totalModifier !== 0 && (
                  <p className="text-xs text-muted-foreground">
                    {t("effective")}: {newBase} + {totalModifier} = {newBase + totalModifier}
                  </p>
                )}
              </div>
              {itemModifiers.length > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs">{t("fromItems")}:</Label>
                  <div className="space-y-1">
                    {itemModifiers.map((mod, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs bg-secondary/50 rounded px-2 py-1">
                        <span className="truncate">{mod.itemName}</span>
                        <span className="font-mono font-medium ml-2">
                          {mod.value > 0 ? "+" : ""}{mod.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button onClick={handleSave}>{t("save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
