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

interface AttributeEditDialogProps {
  open: boolean;
  onClose: () => void;
  attribute: "cs" | "ep";
  base: number;
  current?: number;
  onSave: (base: number, current?: number) => void;
}

const ATTRIBUTE_CONFIG = {
  cs: { icon: "ra-sword", min: 10, max: 19 },
  ep: { icon: "ra-hearts", min: 20, max: 29 },
};

export function AttributeEditDialog({ open, onClose, attribute, base, current, onSave }: AttributeEditDialogProps) {
  const { t } = useI18n();
  const config = ATTRIBUTE_CONFIG[attribute];
  const [newBase, setNewBase] = useState(base);
  const [newCurrent, setNewCurrent] = useState(current ?? base);

  const label = attribute === "cs" ? t("combatSkill") : t("endurance");

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setNewBase(base);
      setNewCurrent(current ?? base);
    }
  }, [open, base, current]);

  const handleSave = () => {
    if (attribute === "ep") {
      onSave(newBase, Math.min(newCurrent, newBase));
    } else {
      onSave(newBase);
    }
    onClose();
  };

  const handleBaseChange = (val: number) => {
    setNewBase(val);
    if (newCurrent > val) setNewCurrent(val);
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
                <NumberInput value={newCurrent} onChange={setNewCurrent} min={0} max={newBase} className="justify-center" />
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
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <Label>{t("base")}</Label>
              <NumberInput
                value={newBase}
                onChange={setNewBase}
                min={config.min}
                max={config.max}
                className="justify-center"
              />
            </div>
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
