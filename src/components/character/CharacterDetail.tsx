import type { Character, Item, CompletedCombat } from "@/char";
import { WearableType } from "@/char";
import { useI18n } from "@/i18n";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowLeft, Swords, Backpack } from "lucide-react";
import { useState } from "react";
import { AttributeBox } from "./AttributeBox";
import { AttributeEditDialog } from "./AttributeEditDialog";
import { CharacterEditDialog } from "./CharacterEditDialog";
import { ItemEditDialog } from "./ItemEditDialog";
import { ItemList } from "./ItemList";
import { CombatPanel, CombatLog } from "@/components/combat";

interface CharacterDetailProps {
  character: Character;
  onBack: () => void;
  onUpdate: (updates: Partial<Character>) => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

type EditingAttribute = "cs" | "ep" | null;

export function CharacterDetail({ character, onBack, onUpdate }: CharacterDetailProps) {
  const { t, bookName } = useI18n();
  const [editingAttribute, setEditingAttribute] = useState<EditingAttribute>(null);
  const [editingCharacter, setEditingCharacter] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [addingItemList, setAddingItemList] = useState<"weapons" | "backpack" | "special" | null>(null);
  const [inCombat, setInCombat] = useState(false);
  const [activeTab, setActiveTab] = useState<"inventory" | "combat">("inventory");

  const handleSaveCs = (base: number) => {
    onUpdate({
      attributes: {
        ...character.attributes,
        cs: { base },
      },
    });
  };

  const handleSaveEp = (base: number, current?: number) => {
    onUpdate({
      attributes: {
        ...character.attributes,
        ep: { base, current: current ?? character.attributes.ep.current },
      },
    });
  };

  const handleSaveCharacter = (name: string, bookVol: number) => {
    onUpdate({
      name,
      book: { ...character.book, vol: bookVol },
    });
  };

  const handlePageRefChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value) || 1;
    onUpdate({ pageRef: Math.max(1, val) });
  };

  // Item management functions
  const handleAddItem = (listType: "weapons" | "backpack" | "special") => {
    setAddingItemList(listType);
    setEditingItem(null);
  };

  const handleEditItem = (item: Item) => {
    setEditingItem(item);
    setAddingItemList(null);
  };

  const handleSaveItem = (itemData: Omit<Item, "id">) => {
    if (editingItem) {
      // Update existing item
      const updatedItems = character.items.map(item =>
        item.id === editingItem.id ? { ...itemData, id: item.id } : item
      );
      onUpdate({ items: updatedItems });
    } else if (addingItemList) {
      // Add new item
      const newItem: Item = { ...itemData, id: crypto.randomUUID() };
      const updatedItems = [...character.items, newItem];
      const updatedInventory = {
        ...character.inventory,
        [addingItemList]: [...character.inventory[addingItemList], newItem.id],
      };
      onUpdate({ items: updatedItems, inventory: updatedInventory });
    }
    setEditingItem(null);
    setAddingItemList(null);
  };

  const handleDeleteItem = (itemId: string) => {
    // Only remove from inventory, keep item in items array
    const updatedInventory = {
      weapons: character.inventory.weapons.filter(id => id !== itemId),
      backpack: character.inventory.backpack.filter(id => id !== itemId),
      special: character.inventory.special.filter(id => id !== itemId),
    };
    
    // Unequip if equipped
    const item = character.items.find(i => i.id === itemId);
    const updates: Partial<Character> = { inventory: updatedInventory };
    
    if (item?.type === "weapon" && character.equippedWeapon === itemId) {
      updates.equippedWeapon = null;
    } else if (item?.type === "wearable" && item.wearableType) {
      const updatedEquipped = { ...character.equipped };
      delete updatedEquipped[item.wearableType];
      updates.equipped = updatedEquipped;
    }
    
    onUpdate(updates);
  };

  const handleEquipItem = (itemId: string) => {
    const item = character.items.find(i => i.id === itemId);
    if (!item) return;

    if (item.type === "weapon") {
      // Handle weapon replacement and EP modifiers
      const currentEquipped = character.equippedWeapon;
      const currentItem = currentEquipped ? character.items.find(i => i.id === currentEquipped) : null;
      
      const currentEpMod = currentItem?.modifiers?.find(m => m.attribute === "ep");
      const newEpMod = item.modifiers?.find(m => m.attribute === "ep");
      
      const epChange = (newEpMod?.value || 0) - (currentEpMod?.value || 0);
      
      if (epChange !== 0) {
        onUpdate({
          equippedWeapon: itemId,
          attributes: {
            ...character.attributes,
            ep: {
              ...character.attributes.ep,
              current: character.attributes.ep.current + epChange,
            },
          },
        });
      } else {
        onUpdate({ equippedWeapon: itemId });
      }
    } else if (item.type === "wearable" && item.wearableType) {
      // Handle slot replacement and EP modifiers
      const currentEquipped = character.equipped[item.wearableType];
      const currentItem = currentEquipped ? character.items.find(i => i.id === currentEquipped) : null;
      
      const currentEpMod = currentItem?.modifiers?.find(m => m.attribute === "ep");
      const newEpMod = item.modifiers?.find(m => m.attribute === "ep");
      
      const epChange = (newEpMod?.value || 0) - (currentEpMod?.value || 0);
      
      if (epChange !== 0) {
        onUpdate({
          equipped: { ...character.equipped, [item.wearableType]: itemId },
          attributes: {
            ...character.attributes,
            ep: {
              ...character.attributes.ep,
              current: character.attributes.ep.current + epChange,
            },
          },
        });
      } else {
        onUpdate({ equipped: { ...character.equipped, [item.wearableType]: itemId } });
      }
    }
  };

  const handleUnequipItem = (itemId: string) => {
    const item = character.items.find(i => i.id === itemId);
    if (!item) return;

    if (item.type === "weapon") {
      // Decrease current EP by modifier amount when unequipping
      const epMod = item.modifiers?.find(m => m.attribute === "ep");
      if (epMod && epMod.value > 0) {
        onUpdate({
          equippedWeapon: null,
          attributes: {
            ...character.attributes,
            ep: {
              ...character.attributes.ep,
              current: Math.max(0, character.attributes.ep.current - epMod.value),
            },
          },
        });
      } else {
        onUpdate({ equippedWeapon: null });
      }
    } else if (item.type === "wearable" && item.wearableType) {
      const updatedEquipped = { ...character.equipped };
      delete updatedEquipped[item.wearableType];
      
      // Decrease current EP by modifier amount
      const epMod = item.modifiers?.find(m => m.attribute === "ep");
      if (epMod && epMod.value > 0) {
        onUpdate({
          equipped: updatedEquipped,
          attributes: {
            ...character.attributes,
            ep: {
              ...character.attributes.ep,
              current: Math.max(0, character.attributes.ep.current - epMod.value),
            },
          },
        });
      } else {
        onUpdate({ equipped: updatedEquipped });
      }
    }
  };

  const handleUseItem = (itemId: string) => {
    const item = character.items.find(i => i.id === itemId);
    if (!item || !item.modifiers) return;

    // Apply modifiers one-time
    let newAttributes = { ...character.attributes };
    
    item.modifiers.forEach(mod => {
      if (mod.attribute === "ep") {
        // Increase current EP, capped at effective max (base + equipment modifiers)
        const epModifier = calculateEpModifier();
        const maxEp = newAttributes.ep.base + epModifier;
        newAttributes.ep = {
          ...newAttributes.ep,
          current: Math.min(newAttributes.ep.current + mod.value, maxEp),
        };
      }
      // CS and RN modifiers from consumables are ignored (one-time use doesn't make sense)
    });

    // Remove item from inventory only, keep in items array
    const updatedInventory = {
      weapons: character.inventory.weapons.filter(id => id !== itemId),
      backpack: character.inventory.backpack.filter(id => id !== itemId),
      special: character.inventory.special.filter(id => id !== itemId),
    };

    onUpdate({
      inventory: updatedInventory,
      attributes: newAttributes,
    });
  };

  // Reorder handlers
  const handleReorderWeapons = (itemIds: string[]) => {
    onUpdate({
      inventory: {
        ...character.inventory,
        weapons: itemIds,
      },
    });
  };

  const handleReorderBackpack = (itemIds: string[]) => {
    onUpdate({
      inventory: {
        ...character.inventory,
        backpack: itemIds,
      },
    });
  };

  const handleReorderSpecial = (itemIds: string[]) => {
    onUpdate({
      inventory: {
        ...character.inventory,
        special: itemIds,
      },
    });
  };

  // Get items by category, maintaining inventory order
  const weaponItems = character.inventory.weapons
    .map(id => character.items.find(item => item.id === id))
    .filter((item): item is Item => item !== undefined);
  const backpackItems = character.inventory.backpack
    .map(id => character.items.find(item => item.id === id))
    .filter((item): item is Item => item !== undefined);
  const specialItems = character.inventory.special
    .map(id => character.items.find(item => item.id === id))
    .filter((item): item is Item => item !== undefined);

  // Calculate CS modifiers from equipped items
  const calculateCsModifier = () => {
    let totalCsMod = 0;
    
    // Check equipped weapon
    if (character.equippedWeapon) {
      const weapon = character.items.find(i => i.id === character.equippedWeapon);
      const csMod = weapon?.modifiers?.find(m => m.attribute === "cs");
      if (csMod) totalCsMod += csMod.value;
    }
    
    // Check equipped wearables
    Object.values(character.equipped).forEach(itemId => {
      const wearable = character.items.find(i => i.id === itemId);
      const csMod = wearable?.modifiers?.find(m => m.attribute === "cs");
      if (csMod) totalCsMod += csMod.value;
    });
    
    return totalCsMod;
  };

  // Calculate EP modifiers from equipped items
  const calculateEpModifier = () => {
    let totalEpMod = 0;
    
    // Check equipped weapon
    if (character.equippedWeapon) {
      const weapon = character.items.find(i => i.id === character.equippedWeapon);
      const epMod = weapon?.modifiers?.find(m => m.attribute === "ep");
      if (epMod) totalEpMod += epMod.value;
    }
    
    // Check equipped wearables
    Object.values(character.equipped).forEach(itemId => {
      const wearable = character.items.find(i => i.id === itemId);
      const epMod = wearable?.modifiers?.find(m => m.attribute === "ep");
      if (epMod) totalEpMod += epMod.value;
    });
    
    return totalEpMod;
  };

  // Get item modifiers for display
  const getItemModifiers = (attribute: "cs" | "ep") => {
    const modifiers: Array<{ itemName: string; value: number }> = [];
    
    // Check equipped weapon
    if (character.equippedWeapon) {
      const weapon = character.items.find(i => i.id === character.equippedWeapon);
      const mod = weapon?.modifiers?.find(m => m.attribute === attribute);
      if (mod && weapon) {
        modifiers.push({ itemName: weapon.name, value: mod.value });
      }
    }
    
    // Check equipped wearables
    Object.values(character.equipped).forEach(itemId => {
      const wearable = character.items.find(i => i.id === itemId);
      const mod = wearable?.modifiers?.find(m => m.attribute === attribute);
      if (mod && wearable) {
        modifiers.push({ itemName: wearable.name, value: mod.value });
      }
    });
    
    return modifiers;
  };

  const csModifier = calculateCsModifier();
  const epModifier = calculateEpModifier();

  const epPercentage = Math.round((character.attributes.ep.current / (character.attributes.ep.base + epModifier)) * 100);

  // Combat handlers
  const handleStartCombat = () => {
    setInCombat(true);
    setActiveTab("combat");
  };

  const handleCombatComplete = (finalEp: number, consumedItemIds: string[], completedCombat: CompletedCombat) => {
    // Update character EP and add combat to log
    onUpdate({
      attributes: {
        ...character.attributes,
        ep: { ...character.attributes.ep, current: finalEp },
      },
      // Remove consumed potions/items
      items: character.items.filter(item => !consumedItemIds.includes(item.id)),
      // Add completed combat to log
      combatLog: [...(character.combatLog || []), completedCombat],
    });
    setInCombat(false);
  };

  const handleCombatCancel = () => {
    setInCombat(false);
  };

  const handleDeleteCombat = (combatId: string) => {
    onUpdate({
      combatLog: (character.combatLog || []).filter(c => c.id !== combatId),
    });
  };

  return (
    <div className="space-y-4">
      <Button variant="ghost" onClick={onBack} className="gap-2 -ml-2">
        <ArrowLeft className="w-4 h-4" />
        {t("back")}
      </Button>

      <Card>
        <CardContent className="p-4 space-y-4">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
              onClick={() => setEditingCharacter(true)}
            >
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {getInitials(character.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-black truncate">{character.name}</h1>
                <p className="text-xs text-muted-foreground truncate">
                  #{character.book.vol} {bookName(character.book.vol)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
              <span>{t("page")}</span>
              <Input
                type="number"
                min={1}
                value={character.pageRef}
                onChange={handlePageRefChange}
                className="w-14 h-7 text-xs text-center font-medium [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>
          </div>

          {/* Attributes */}
          <div className="grid grid-cols-2 gap-2">
            <AttributeBox
              label={t("combatSkillShort")}
              icon="ra-sword"
              value={character.attributes.cs.base}
              modifier={csModifier}
              onClick={() => setEditingAttribute("cs")}
            />
            <AttributeBox
              label={t("enduranceShort")}
              icon="ra-hearts"
              value={character.attributes.ep.current}
              maxValue={character.attributes.ep.base + epModifier}
              onClick={() => setEditingAttribute("ep")}
              colorBar={{ percentage: epPercentage }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "inventory" | "combat")}>
        <TabsList className="w-full grid grid-cols-2">
          <TabsTrigger value="inventory" className="gap-2">
            <Backpack className="w-4 h-4" />
            {t("inventory")}
          </TabsTrigger>
          <TabsTrigger value="combat" className="gap-2">
            <Swords className="w-4 h-4" />
            {t("combat")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4 mt-4">
          <ItemList
            title={t("weapons")}
            items={weaponItems}
            equipped={character.equippedWeapon}
            addButtonLabel={t("addWeapon")}
            onAddItem={() => handleAddItem("weapons")}
            onEditItem={handleEditItem}
            onEquipItem={handleEquipItem}
            onUnequipItem={handleUnequipItem}
            onReorder={handleReorderWeapons}
          />
          <ItemList
            title={t("backpack")}
            items={backpackItems}
            addButtonLabel={t("addBackpackItem")}
            onAddItem={() => handleAddItem("backpack")}
            onEditItem={handleEditItem}
            onUseItem={handleUseItem}
            onReorder={handleReorderBackpack}
          />
          <ItemList
            title={t("specialItems")}
            items={specialItems}
            equipped={character.equippedWeapon}
            equippedSlots={character.equipped}
            addButtonLabel={t("addSpecialItem")}
            onAddItem={() => handleAddItem("special")}
            onEditItem={handleEditItem}
            onEquipItem={handleEquipItem}
            onUnequipItem={handleUnequipItem}
            onUseItem={handleUseItem}
            onReorder={handleReorderSpecial}
          />
        </TabsContent>

        <TabsContent value="combat" className="mt-4 space-y-4">
          {inCombat ? (
            <CombatPanel
              character={character}
              onComplete={handleCombatComplete}
              onCancel={handleCombatCancel}
            />
          ) : (
            <>
              <Card>
                <CardContent className="p-4">
                  <Button 
                    onClick={handleStartCombat} 
                    className="w-full gap-2"
                    variant="outline"
                  >
                    <Swords className="w-4 h-4" />
                    {t("startCombat")}
                  </Button>
                </CardContent>
              </Card>
              
              <CombatLog 
                combatLog={character.combatLog || []} 
                onDeleteCombat={handleDeleteCombat}
              />
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Dialogs */}
      <ItemEditDialog
        open={editingItem !== null || addingItemList !== null}
        onClose={() => {
          setEditingItem(null);
          setAddingItemList(null);
        }}
        item={editingItem || undefined}
        lockedType={addingItemList === "weapons" ? "weapon" : null}
        onSave={handleSaveItem}
        onDelete={handleDeleteItem}
      />
      <CharacterEditDialog
        open={editingCharacter}
        onClose={() => setEditingCharacter(false)}
        name={character.name}
        bookVol={character.book.vol}
        onSave={handleSaveCharacter}
      />
      <AttributeEditDialog
        open={editingAttribute === "cs"}
        onClose={() => setEditingAttribute(null)}
        attribute="cs"
        base={character.attributes.cs.base}
        itemModifiers={getItemModifiers("cs")}
        onSave={handleSaveCs}
      />
      <AttributeEditDialog
        open={editingAttribute === "ep"}
        onClose={() => setEditingAttribute(null)}
        attribute="ep"
        base={character.attributes.ep.base}
        current={character.attributes.ep.current}
        itemModifiers={getItemModifiers("ep")}
        onSave={handleSaveEp}
      />
    </div>
  );
}
