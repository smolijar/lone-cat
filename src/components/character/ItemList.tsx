import type { Character } from "@/char";
import { useI18n } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FileText, GripVertical, Plus } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { CSSProperties, HTMLAttributes } from "react";

type Item = Character["items"][number];

interface ItemListProps {
  compartment: "weapons" | "backpack" | "special";
  items: Item[];
  equipped?: string | null;
  equippedSlots?: Record<string, string>;
  capacity?: number | null;
  emptyStateTitle?: string;
  emptyStateHint?: string;
  addButtonLabel: string;
  onAddItem: () => void;
  onEditItem: (item: Item) => void;
  onEquipItem?: (itemId: string) => void;
  onUnequipItem?: (itemId: string) => void;
  onUseItem?: (itemId: string) => void;
  onReorder?: (itemIds: string[]) => void;
  scrollToItemId?: string | null;
}

const COMPARTMENT_ICONS: Record<ItemListProps["compartment"], string> = {
  weapons: "ra-sword",
  backpack: "ra-knapsack",
  special: "ra-trophy",
};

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

function isItemEquippable(item: Item): boolean {
  return item.type === "weapon" || item.type === "wearable";
}

function isItemConsumable(item: Item): boolean {
  return item.type === "potion" || item.type === "food";
}

function isItemEquipped(item: Item, equipped?: string | null, equippedSlots?: Record<string, string>): boolean {
  if (item.type === "weapon") return equipped === item.id;
  if (item.type === "wearable" && item.wearableType && equippedSlots) {
    return equippedSlots[item.wearableType] === item.id;
  }
  return false;
}

interface ItemRowProps {
  item: Item;
  itemEquipped: boolean;
  onEditItem: (item: Item) => void;
  onEquipItem?: (itemId: string) => void;
  onUnequipItem?: (itemId: string) => void;
  onUseItem?: (itemId: string) => void;
  dragAttributes?: HTMLAttributes<HTMLDivElement>;
  dragListeners?: Record<string, unknown>;
  containerRef?: (node: HTMLDivElement | null) => void;
  style?: CSSProperties;
}

function ItemRow({
  item,
  itemEquipped,
  onEditItem,
  onEquipItem,
  onUnequipItem,
  onUseItem,
  dragAttributes,
  dragListeners,
  containerRef,
  style,
}: ItemRowProps) {
  const { t } = useI18n();

  return (
    <div
      ref={containerRef}
      style={style}
      className="group flex items-center gap-1.5 rounded-md border px-1.5 py-0.5"
    >
      <div {...dragAttributes} {...dragListeners} className="cursor-grab active:cursor-grabbing touch-none text-muted-foreground">
        <GripVertical className="h-3.5 w-3.5" />
      </div>
      <RpgIcon icon={ITEM_TYPE_ICONS[item.type] ?? ITEM_TYPE_ICONS.misc} className="text-muted-foreground" />
      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onEditItem(item)}>
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">{item.name}</span>
          {itemEquipped && <span className="rounded bg-secondary px-1 py-0 text-[10px]">{t("equipped")}</span>}
          {item.note && (
            <Tooltip>
              <TooltipTrigger asChild>
                <FileText className="h-3 w-3 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs whitespace-pre-wrap">{item.note}</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </button>
      <div className="flex items-center gap-1">
        {isItemEquippable(item) && onEquipItem && onUnequipItem && (
          <Button
            size="sm"
            variant={itemEquipped ? "default" : "outline"}
            onClick={() => (itemEquipped ? onUnequipItem(item.id) : onEquipItem(item.id))}
          >
            {itemEquipped ? t("equipped") : t("use")}
          </Button>
        )}
        {isItemConsumable(item) && onUseItem && (
          <Button size="sm" className="h-7 px-2" variant="outline" onClick={() => onUseItem(item.id)}>
            {item.type === "food" ? t("eat") : t("use")}
          </Button>
        )}
      </div>
    </div>
  );
}

function SortableItem(props: ItemRowProps & { dragId: string }) {
  const { dragId, ...rowProps } = props;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: dragId });

  return (
    <ItemRow
      {...rowProps}
      dragAttributes={attributes}
      dragListeners={listeners}
      containerRef={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
    />
  );
}

export function ItemList({
  compartment,
  items,
  equipped,
  equippedSlots,
  capacity = null,
  addButtonLabel,
  onAddItem,
  onEditItem,
  onEquipItem,
  onUnequipItem,
  onUseItem,
  onReorder,
  scrollToItemId,
}: ItemListProps) {
  const usedSlots = items.reduce((sum, item) => sum + (item.slots ?? 1), 0);
  const isFull = capacity !== null && usedSlots >= capacity;

  const sortedItems = [...items];

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !onReorder) return;
    const oldIndex = sortedItems.findIndex(item => item.id === active.id);
    const newIndex = sortedItems.findIndex(item => item.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onReorder(arrayMove(sortedItems, oldIndex, newIndex).map(item => item.id));
  };

  return (
    <Card className="relative overflow-hidden">
      <RpgIcon
        icon={COMPARTMENT_ICONS[compartment]}
        className="pointer-events-none absolute right-2 top-1 text-[56px] opacity-10"
      />
      <CardHeader className="pb-0 pt-2">
        <div className="flex justify-end">
          {capacity !== null && (
            <span className="rounded-full border bg-background/90 px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {usedSlots}/{capacity}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-1 pt-1 pb-1.5">

        <TooltipProvider>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sortedItems.map(item => item.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-0.5">
                {sortedItems.map(item => (
                  <div key={item.id} data-item-id={item.id} className={scrollToItemId === item.id ? "animate-slide-in" : ""}>
                    <SortableItem
                      dragId={item.id}
                      item={item}
                      itemEquipped={isItemEquipped(item, equipped, equippedSlots)}
                      onEditItem={onEditItem}
                      onEquipItem={onEquipItem}
                      onUnequipItem={onUnequipItem}
                      onUseItem={onUseItem}
                    />
                  </div>
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </TooltipProvider>

        {!isFull && (
          <Button variant="ghost" className="h-8 w-full gap-1.5 text-muted-foreground hover:text-foreground" onClick={onAddItem}>
            <Plus className="h-4 w-4" />
            {addButtonLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
