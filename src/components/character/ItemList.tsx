import type { Character } from "@/char";
import { WeaponType, WearableType } from "@/char";
import { useI18n } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FileText, Plus, GripVertical } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type Item = Character["items"][number];

interface ItemListProps {
  title: string;
  items: Item[];
  equipped?: string | null;
  equippedSlots?: Record<string, string>;
  addButtonLabel: string;
  onAddItem: () => void;
  onEditItem: (item: Item) => void;
  onEquipItem?: (itemId: string) => void;
  onUnequipItem?: (itemId: string) => void;
  onUseItem?: (itemId: string) => void;
  onReorder?: (itemIds: string[]) => void;
}

const ITEM_TYPE_ICONS: Record<string, string> = {
  food: "ra-apple-core",
  wearable: "ra-vest",
  weapon: "ra-sword",
  potion: "ra-potion",
  key: "ra-key",
  map: "ra-scroll-unfurled",
  gem: "ra-gem",
  quest: "ra-crystal-ball",
  document: "ra-scroll",
  currency: "ra-gold-bar",
  clothing: "ra-hood",
  tool: "ra-hammer",
  misc: "ra-satchel",
};

const WEAPON_TYPE_ICONS: Partial<Record<WeaponType, string>> = {
  [WeaponType.Dagger]: "ra-knife",
  [WeaponType.Spear]: "ra-trident",
  [WeaponType.Mace]: "ra-mace",
  [WeaponType.ShortSword]: "ra-sword",
  [WeaponType.Warhammer]: "ra-hammer",
  [WeaponType.Sword]: "ra-sword",
  [WeaponType.Axe]: "ra-axe",
  [WeaponType.Quarterstaff]: "ra-wooden-staff",
  [WeaponType.Broadsword]: "ra-broadsword",
  [WeaponType.Bow]: "ra-bow",
};

const WEARABLE_TYPE_ICONS: Partial<Record<WearableType, string>> = {
  [WearableType.OffHand]: "ra-shield",
  [WearableType.Head]: "ra-helmet",
  [WearableType.Chest]: "ra-vest",
  [WearableType.Arms]: "ra-bracer",
  [WearableType.Back]: "ra-cape",
};

function getItemIcon(item: Item): string {
  if (item.type === "weapon" && item.weaponType) {
    const icon = WEAPON_TYPE_ICONS[item.weaponType];
    return (icon ?? ITEM_TYPE_ICONS.weapon) as string;
  }
  if (item.type === "wearable" && item.wearableType) {
    const icon = WEARABLE_TYPE_ICONS[item.wearableType];
    return (icon ?? ITEM_TYPE_ICONS.wearable) as string;
  }
  const icon = ITEM_TYPE_ICONS[item.type];
  return (icon ?? ITEM_TYPE_ICONS.misc) as string;
}

function formatModifiers(item: Item): string {
  if (!item.modifiers || item.modifiers.length === 0) return "";
  return item.modifiers
    .map(mod => `${mod.attribute.toUpperCase()} ${mod.value > 0 ? "+" : ""}${mod.value}`)
    .join(", ");
}

function isItemEquippable(item: Item): boolean {
  return item.type === "weapon" || item.type === "wearable";
}

function isItemConsumable(item: Item): boolean {
  return item.type === "potion" || item.type === "food";
}

function isItemEquipped(item: Item, equipped?: string | null, equippedSlots?: Record<string, string>): boolean {
  if (item.type === "weapon") {
    return equipped === item.id;
  }
  if (item.type === "wearable" && item.wearableType && equippedSlots) {
    return equippedSlots[item.wearableType] === item.id;
  }
  return false;
}

interface SortableItemProps {
  item: Item;
  itemEquipped: boolean;
  modifiersText: string;
  onEditItem: (item: Item) => void;
  onEquipItem?: (itemId: string) => void;
  onUnequipItem?: (itemId: string) => void;
  onUseItem?: (itemId: string) => void;
}

function SortableItem({
  item,
  itemEquipped,
  modifiersText,
  onEditItem,
  onEquipItem,
  onUnequipItem,
  onUseItem,
}: SortableItemProps) {
  const { t } = useI18n();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 p-2 rounded-md border bg-card hover:bg-accent/50 transition-colors"
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing touch-none"
      >
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </div>
      <RpgIcon icon={getItemIcon(item)} className="text-muted-foreground flex-shrink-0" />
      <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onEditItem(item)}>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">{item.name}</span>
          {item.note && (
            <Tooltip>
              <TooltipTrigger asChild>
                <FileText className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs whitespace-pre-wrap">{item.note}</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
        {modifiersText && <p className="text-xs text-muted-foreground">{modifiersText}</p>}
      </div>
      {isItemEquippable(item) && onEquipItem && onUnequipItem && (
        <Button
          size="icon-sm"
          variant={itemEquipped ? "default" : "outline"}
          onClick={() => (itemEquipped ? onUnequipItem(item.id) : onEquipItem(item.id))}
        >
          <RpgIcon icon="ra-shield" className={`text-sm ${itemEquipped ? "text-primary-foreground" : ""}`} />
        </Button>
      )}
      {isItemConsumable(item) && item.modifiers?.some(m => m.attribute === "ep") && onUseItem && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => onUseItem(item.id)}
        >
          {t("use")}
        </Button>
      )}
    </div>
  );
}

export function ItemList({
  title,
  items,
  equipped,
  equippedSlots,
  addButtonLabel,
  onAddItem,
  onEditItem,
  onEquipItem,
  onUnequipItem,
  onUseItem,
  onReorder,
}: ItemListProps) {
  const { t } = useI18n();
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id && onReorder) {
      const oldIndex = items.findIndex(item => item.id === active.id);
      const newIndex = items.findIndex(item => item.id === over.id);
      
      const newItems = arrayMove(items, oldIndex, newIndex);
      onReorder(newItems.map(item => item.id));
    }
  };
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <TooltipProvider>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map(item => item.id)}
              strategy={verticalListSortingStrategy}
            >
              {items.map(item => {
                const itemEquipped = isItemEquipped(item, equipped, equippedSlots);
                const modifiersText = formatModifiers(item);

                return (
                  <SortableItem
                    key={item.id}
                    item={item}
                    itemEquipped={itemEquipped}
                    modifiersText={modifiersText}
                    onEditItem={onEditItem}
                    onEquipItem={onEquipItem}
                    onUnequipItem={onUnequipItem}
                    onUseItem={onUseItem}
                  />
                );
              })}
            </SortableContext>
          </DndContext>
        </TooltipProvider>
        <Button
          variant="ghost"
          className="w-full gap-2 text-muted-foreground hover:text-foreground"
          onClick={onAddItem}
        >
          <Plus className="w-4 h-4" />
          {addButtonLabel}
        </Button>
      </CardContent>
    </Card>
  );
}
