import type { Character } from "@/char";
import { WeaponType, WearableType } from "@/char";
import { useI18n } from "@/i18n";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { ModifierForm } from "./ModifierForm";

type Item = Character["items"][number];
type Modifier = NonNullable<Item["modifiers"]>[number];

interface ItemEditDialogProps {
  open: boolean;
  onClose: () => void;
  item?: Item;
  lockedType?: "weapon" | "wearable" | null;
  onSave: (item: Omit<Item, "id">) => void;
  onDelete?: (itemId: string) => void;
}

const WEAPON_TYPES = Object.values(WeaponType);
const WEARABLE_TYPES = Object.values(WearableType);

export function ItemEditDialog({ open, onClose, item, lockedType, onSave, onDelete }: ItemEditDialogProps) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [type, setType] = useState<Item["type"]>("misc");
  const [weaponType, setWeaponType] = useState<WeaponType | undefined>();
  const [wearableType, setWearableType] = useState<WearableType | undefined>();
  const [note, setNote] = useState("");
  const [modifiers, setModifiers] = useState<Modifier[]>([]);

  const ITEM_TYPES = [
    { value: "food" as const, label: t("food") },
    { value: "wearable" as const, label: t("wearable") },
    { value: "weapon" as const, label: t("weapon") },
    { value: "potion" as const, label: t("potion") },
    { value: "key" as const, label: t("key") },
    { value: "map" as const, label: t("map") },
    { value: "gem" as const, label: t("gem") },
    { value: "misc" as const, label: t("misc") },
  ];

  useEffect(() => {
    if (open) {
      if (item) {
        setName(item.name);
        setType(item.type);
        setWeaponType(item.weaponType);
        setWearableType(item.wearableType);
        setNote(item.note || "");
        setModifiers(item.modifiers || []);
      } else {
        setName("");
        if (lockedType === "weapon") {
          setType("weapon");
          setWeaponType(WeaponType.Sword);
        } else if (lockedType === "wearable") {
          setType("wearable");
          setWearableType(WearableType.Chest);
        } else {
          setType("misc");
        }
        setWeaponType(lockedType === "weapon" ? WeaponType.Sword : undefined);
        setWearableType(lockedType === "wearable" ? WearableType.Chest : undefined);
        setNote("");
        setModifiers([]);
      }
    }
  }, [open, item, lockedType]);

  const handleSave = () => {
    const itemData: Omit<Item, "id"> = {
      name,
      type,
      note: note || undefined,
      modifiers: modifiers.length > 0 ? modifiers : undefined,
    };

    if (type === "weapon" && weaponType) {
      itemData.weaponType = weaponType;
    }
    if (type === "wearable" && wearableType) {
      itemData.wearableType = wearableType;
    }

    onSave(itemData);
    onClose();
  };

  const handleDelete = () => {
    if (item && onDelete) {
      onDelete(item.id);
      onClose();
    }
  };

  const handleTypeChange = (newType: Item["type"]) => {
    setType(newType);
    if (newType === "weapon" && !weaponType) {
      setWeaponType(WeaponType.Sword);
    } else if (newType === "wearable" && !wearableType) {
      setWearableType(WearableType.Chest);
    }
  };

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{item ? t("editItem") : t("addItem")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>{t("itemName")}</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder={t("itemName")} />
          </div>

          {!lockedType && (
            <div className="space-y-2">
              <Label>{t("itemType")}</Label>
              <Select value={type} onValueChange={handleTypeChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ITEM_TYPES.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {lockedType === "weapon" && (
            <div className="space-y-2">
              <Label>{t("itemType")}</Label>
              <div className="text-sm py-2 px-3 bg-secondary/50 rounded-md">{t("weapon")}</div>
            </div>
          )}

          {type === "weapon" && (
            <div className="space-y-2">
              <Label>{t("weaponType")}</Label>
              <Select
                value={weaponType}
                onValueChange={(val: WeaponType) => setWeaponType(val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={weaponType} />
                </SelectTrigger>
                <SelectContent>
                  {WEAPON_TYPES.map(wt => (
                    <SelectItem key={wt} value={wt}>
                      {wt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {type === "wearable" && (
            <div className="space-y-2">
              <Label>{t("wearableType")}</Label>
              <Select
                value={wearableType}
                onValueChange={(val: WearableType) => setWearableType(val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={wearableType} />
                </SelectTrigger>
                <SelectContent>
                  {WEARABLE_TYPES.map(wt => (
                    <SelectItem key={wt} value={wt}>
                      {wt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>{t("note")}</Label>
            <Textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={t("note")}
              rows={3}
            />
          </div>

          <ModifierForm modifiers={modifiers} onChange={setModifiers} />
        </div>

        <DialogFooter>
          {item && onDelete && (
            <Button variant="destructive" onClick={handleDelete} className="mr-auto">
              {t("delete")}
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button onClick={handleSave} disabled={!name.trim()}>
            {t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
