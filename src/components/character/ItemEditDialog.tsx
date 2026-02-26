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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState, useMemo } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { ModifierForm } from "./ModifierForm";
import { getSystem, GameSystemId } from "@/systems";
import type { CatalogueSuggestion } from "@/hooks/useItemCatalogue";
import { X } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { TranslationKey } from "@/i18n";

type Item = Character["items"][number];
type Modifier = NonNullable<Item["modifiers"]>[number];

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

interface ItemEditDialogProps {
  open: boolean;
  onClose: () => void;
  item?: Item;
  lockedType?: "weapon" | "wearable" | null;
  onSave: (item: Omit<Item, "id">) => void;
  onDelete?: (itemId: string) => void;
  systemId: GameSystemId;
  suggestions?: CatalogueSuggestion[];
  onRemoveSuggestion?: (key: string) => void;
  onDuplicate?: (itemId: string) => void;
  showCatalogueOnEmpty?: boolean;
}

export function ItemEditDialog({
  open,
  onClose,
  item,
  lockedType,
  onSave,
  onDelete,
  systemId,
  suggestions = [],
  onRemoveSuggestion,
  onDuplicate,
  showCatalogueOnEmpty = false,
}: ItemEditDialogProps) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [type, setType] = useState<Item["type"]>("misc");
  const [weaponType, setWeaponType] = useState<string | undefined>();
  const [wearableType, setWearableType] = useState<string | undefined>();
  const [note, setNote] = useState("");
  const [slots, setSlots] = useState(1);
  const [modifiers, setModifiers] = useState<Modifier[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const system = useMemo(() => getSystem(systemId), [systemId]);
  const weaponTypes = useMemo(() => system.weaponTypes.map(wt => wt.id), [system]);
  const wearableSlots = useMemo(() => system.wearableSlots.map(ws => ws.id), [system]);

  const ITEM_TYPES = [
    { value: "food" as const, label: t("food") },
    { value: "wearable" as const, label: t("wearable") },
    { value: "weapon" as const, label: t("weapon") },
    { value: "potion" as const, label: t("potion") },
    { value: "key" as const, label: t("key") },
    { value: "map" as const, label: t("map") },
    { value: "gem" as const, label: t("gem") },
    { value: "quest" as const, label: t("quest") },
    { value: "document" as const, label: t("document") },
    { value: "currency" as const, label: t("currency") },
    { value: "clothing" as const, label: t("clothing") },
    { value: "tool" as const, label: t("tool") },
    { value: "misc" as const, label: t("misc") },
  ];

  const TYPE_LABELS: Record<string, string> = {
    food: t("food"),
    wearable: t("wearable"),
    weapon: t("weapon"),
    potion: t("potion"),
    key: t("key"),
    map: t("map"),
    gem: t("gem"),
    quest: t("quest"),
    document: t("document"),
    currency: t("currency"),
    clothing: t("clothing"),
    tool: t("tool"),
    misc: t("misc"),
  };

  const filteredSuggestions = useMemo(() => {
    const query = name.trim().toLowerCase();
    const matches = suggestions.filter(suggestion => {
      if (lockedType && suggestion.item.type !== lockedType) return false;
      if (!query) return true;
      return suggestion.item.name.toLowerCase().includes(query);
    });
    if (!query && !showCatalogueOnEmpty) return [] as CatalogueSuggestion[];
    return matches.slice(0, 8);
  }, [name, suggestions, lockedType, showCatalogueOnEmpty]);

  useEffect(() => {
    if (filteredSuggestions.length === 0) {
      setHighlightedIndex(-1);
      return;
    }
    setHighlightedIndex(prev => Math.min(prev, filteredSuggestions.length - 1));
  }, [filteredSuggestions]);

  useEffect(() => {
    if (open) {
      if (item) {
        setName(item.name);
        setType(item.type);
        setWeaponType(item.weaponType);
        setWearableType(item.wearableType);
        setNote(item.note || "");
        setSlots(item.slots ?? 1);
        setModifiers(item.modifiers || []);
      } else {
        setName("");
        if (lockedType === "weapon") {
          setType("weapon");
          setWeaponType(weaponTypes[0]);
        } else if (lockedType === "wearable") {
          setType("wearable");
          setWearableType(wearableSlots[0]);
        } else {
          setType("misc");
        }
        setWeaponType(lockedType === "weapon" ? weaponTypes[0] : undefined);
        setWearableType(lockedType === "wearable" ? wearableSlots[0] : undefined);
        setNote("");
        setSlots(1);
        setModifiers([]);
      }
      setHighlightedIndex(-1);
    }
  }, [open, item, lockedType, weaponTypes, wearableSlots]);

  const handleSave = () => {
    const itemData: Omit<Item, "id"> = {
      name,
      type,
      note: note || undefined,
      slots,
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
      setWeaponType(weaponTypes[0]);
    } else if (newType === "wearable" && !wearableType) {
      setWearableType(wearableSlots[0]);
    }
  };

  const handleSelectSuggestion = (suggestion: CatalogueSuggestion) => {
    const selected = suggestion.item;
    setName(selected.name);
    setType(selected.type);
    setWeaponType(selected.weaponType ?? (selected.type === "weapon" ? weaponTypes[0] : undefined));
    setWearableType(selected.wearableType ?? (selected.type === "wearable" ? wearableSlots[0] : undefined));
    setNote(selected.note || "");
    setSlots(selected.slots ?? 1);
    setModifiers(selected.modifiers || []);
  };

  const handleSuggestionClick = (event: MouseEvent<HTMLButtonElement>, suggestion: CatalogueSuggestion) => {
    if (event.altKey && !item) {
      onSave(suggestion.item);
      onClose();
      return;
    }
    handleSelectSuggestion(suggestion);
  };

  const handleNameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (filteredSuggestions.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex(prev => Math.min(prev + 1, filteredSuggestions.length - 1));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex(prev => Math.max(prev - 1, 0));
      return;
    }
    if (event.key === "Enter" && highlightedIndex >= 0) {
      event.preventDefault();
      handleSelectSuggestion(filteredSuggestions[highlightedIndex]);
      return;
    }
    if (event.key === "Escape") {
      setHighlightedIndex(-1);
    }
  };

  const renderHighlightedName = (value: string) => {
    const query = name.trim();
    if (!query) return value;
    const index = value.toLowerCase().indexOf(query.toLowerCase());
    if (index < 0) return value;
    const before = value.slice(0, index);
    const match = value.slice(index, index + query.length);
    const after = value.slice(index + query.length);
    return (
      <>
        {before}
        <span className="text-foreground font-semibold">{match}</span>
        {after}
      </>
    );
  };

  const formatModifiers = (suggestion: CatalogueSuggestion) => {
    const mods = suggestion.item.modifiers;
    if (!mods || mods.length === 0) return "";
    return mods
      .map(mod => `${mod.attribute.toUpperCase()} ${mod.value > 0 ? "+" : ""}${mod.value}`)
      .join(", ");
  };

  const diffSummary = useMemo(() => {
    if (!item) return [] as string[];
    const changes: string[] = [];

    if (item.name !== name) changes.push(`${t("itemName")}: ${item.name} → ${name}`);
    if (item.type !== type) changes.push(`${t("itemType")}: ${item.type} → ${type}`);
    if (item.weaponType !== weaponType) {
      changes.push(`${t("weaponType")}: ${item.weaponType ?? "-"} → ${weaponType ?? "-"}`);
    }
    if (item.wearableType !== wearableType) {
      changes.push(`${t("wearableType")}: ${item.wearableType ?? "-"} → ${wearableType ?? "-"}`);
    }
    if ((item.note || "") !== note) {
      changes.push(`${t("note")}: ${(item.note || "-").slice(0, 24)} → ${(note || "-").slice(0, 24)}`);
    }
    if ((item.slots ?? 1) !== slots) {
      changes.push(`${t("slots")}: ${item.slots ?? 1} → ${slots}`);
    }

    const currentMods = JSON.stringify(modifiers ?? []);
    const originalMods = JSON.stringify(item.modifiers ?? []);
    if (currentMods !== originalMods) {
      changes.push(`${t("modifiers")}: ${t("updated")}`);
    }

    return changes;
  }, [item, name, type, weaponType, wearableType, note, slots, modifiers, t]);

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{item ? t("editItem") : t("addItem")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>{t("itemName")}</Label>
            <Input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={handleNameKeyDown}
              placeholder={t("itemName")}
              role="combobox"
              aria-expanded={name.trim().length > 0 || showCatalogueOnEmpty}
              aria-controls="item-catalogue-list"
            />
            {(name.trim().length > 0 || showCatalogueOnEmpty) && (
              <TooltipProvider>
                <div className="border rounded-md overflow-hidden bg-background" role="listbox" id="item-catalogue-list">
                  <div className="px-3 py-2 text-xs uppercase tracking-wide text-muted-foreground border-b">
                    {t("catalogue")}
                  </div>
                  {filteredSuggestions.length === 0 && (
                    <div className="px-3 py-2 text-sm text-muted-foreground">
                      {t("noSuggestions")}
                    </div>
                  )}
                  {filteredSuggestions.map((suggestion, index) => {
                    const typeLabel = TYPE_LABELS[suggestion.item.type] ?? suggestion.item.type;
                    const modifiersText = formatModifiers(suggestion);
                    const isActive = index === highlightedIndex;
                    return (
                      <div key={suggestion.key} className="flex items-center gap-2 border-t first:border-t-0">
                        <button
                          type="button"
                          onClick={(event) => handleSuggestionClick(event, suggestion)}
                          className={`flex-1 text-left px-3 py-2 ${isActive ? "bg-accent/60" : "hover:bg-accent/50"}`}
                          role="option"
                          aria-selected={isActive}
                        >
                          <div className="flex items-center gap-2">
                            <div className="text-sm font-medium truncate">{renderHighlightedName(suggestion.item.name)}</div>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                              {typeLabel}
                            </span>
                            {suggestion.inUse && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                                {t("inUse")}
                              </span>
                            )}
                          </div>
                          {modifiersText && (
                            <div className="text-xs text-muted-foreground truncate">
                              {modifiersText}
                            </div>
                          )}
                        </button>
                        {onRemoveSuggestion && suggestion.removable && (
                          suggestion.inUse ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="px-2 text-muted-foreground cursor-not-allowed">
                                  <X className="w-4 h-4" />
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{t("catalogueInUseHint")}</p>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveSuggestion(suggestion.key);
                              }}
                              className="px-2 text-muted-foreground hover:text-foreground"
                              aria-label={t("delete")}
                              title={t("delete")}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )
                        )}
                      </div>
                    );
                  })}
                  {filteredSuggestions.length > 0 && (
                    <div className="px-3 py-2 text-xs text-muted-foreground border-t">
                      {t("typeaheadHint")}
                    </div>
                  )}
                </div>
              </TooltipProvider>
            )}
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
                onValueChange={(val: string) => setWeaponType(val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={weaponType} />
                </SelectTrigger>
                <SelectContent>
                  {weaponTypes.map(wt => (
                    <SelectItem key={wt} value={wt}>
                      {t(WEAPON_TYPE_TRANSLATION_KEYS[wt] ?? "weaponType")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>{t("slots")}</Label>
            <Input
              type="number"
              min={1}
              value={slots}
              onChange={e => setSlots(Math.max(1, Number.parseInt(e.target.value || "1", 10) || 1))}
              className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>

          {type === "wearable" && (
            <div className="space-y-2">
              <Label>{t("wearableType")}</Label>
              <Select
                value={wearableType}
                onValueChange={(val: string) => setWearableType(val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={wearableType} />
                </SelectTrigger>
                <SelectContent>
                  {wearableSlots.map(wt => (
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
          {diffSummary.length > 0 && (
            <div className="text-xs text-muted-foreground border rounded-md p-2">
              <div className="font-medium text-foreground/80 mb-1">{t("changes")}</div>
              <ul className="space-y-1">
                {diffSummary.map(change => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <DialogFooter>
          {item && onDelete && (
            <Button variant="destructive" onClick={handleDelete} className="mr-auto">
              {t("delete")}
            </Button>
          )}
          {item && onDuplicate && (
            <Button variant="outline" onClick={() => onDuplicate(item.id)}>
              {t("duplicate")}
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
