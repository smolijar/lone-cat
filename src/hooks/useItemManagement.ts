import { useState, useCallback } from "react";
import type { Character, Item } from "@/char";
import {
  calculateEpChangeOnEquip,
  calculateEpChangeOnUnequip,
  calculateEffectiveMaxEp,
} from "@/lib/character-utils";
import { getLoreCircleBonuses } from "@/systems/lone-wolf/lore-circles";

interface UseItemManagementProps {
  character: Character;
  onUpdate: (updates: Partial<Character>) => void;
  getCapacity?: (listType: "weapons" | "backpack" | "special") => number | null;
  onCatalogueAdd?: (item: Omit<Item, "id">) => void;
  onUndoableAction?: (action: { message: string; apply: () => void; undo: () => void }) => void;
  undoMessages?: { delete: string; use: string; duplicate: string };
  onRecentItem?: (item: Omit<Item, "id">) => void;
  onItemAdded?: (itemId: string) => void;
}

export function useItemManagement({
  character,
  onUpdate,
  getCapacity,
  onCatalogueAdd,
  onUndoableAction,
  undoMessages,
  onRecentItem,
  onItemAdded,
}: UseItemManagementProps) {
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [addingItemList, setAddingItemList] = useState<"weapons" | "backpack" | "special" | null>(null);

  const getInventoryLoad = useCallback((listType: "weapons" | "backpack" | "special") => {
    const itemIds = character.inventory[listType] || [];
    return itemIds.reduce((total, id) => {
      const item = character.items.find(entry => entry.id === id);
      return total + (item?.slots ?? 1);
    }, 0);
  }, [character.inventory, character.items]);

  const addItem = useCallback((listType: "weapons" | "backpack" | "special") => {
    setAddingItemList(listType);
    setEditingItem(null);
  }, []);

  const editItem = useCallback((item: Item) => {
    setEditingItem(item);
    setAddingItemList(null);
  }, []);

  const saveItem = useCallback((itemData: Omit<Item, "id">) => {
    if (editingItem) {
      onCatalogueAdd?.(itemData);
      onRecentItem?.(itemData);
      // Update existing item
      const updatedItems = character.items.map(item =>
        item.id === editingItem.id ? { ...itemData, id: item.id } : item
      );
      onUpdate({ items: updatedItems });
    } else if (addingItemList) {
      const capacity = getCapacity?.(addingItemList) ?? null;
      const currentLoad = getInventoryLoad(addingItemList);
      if (capacity !== null && currentLoad + (itemData.slots ?? 1) > capacity) {
        return;
      }

      onCatalogueAdd?.(itemData);
      onRecentItem?.(itemData);
      // Add new item
      const newItem: Item = { ...itemData, id: crypto.randomUUID() };
      const updatedItems = [...character.items, newItem];
      const currentIds = character.inventory[addingItemList] || [];
      const updatedInventory = {
        ...character.inventory,
        [addingItemList]: [...currentIds, newItem.id],
      };
      onUpdate({ items: updatedItems, inventory: updatedInventory });
      onItemAdded?.(newItem.id);
    }
    setEditingItem(null);
    setAddingItemList(null);
  }, [editingItem, addingItemList, character, onUpdate, getCapacity, onCatalogueAdd, onRecentItem, onItemAdded, getInventoryLoad]);

  const addItemFromTemplate = useCallback((listType: "weapons" | "backpack" | "special", itemData: Omit<Item, "id">) => {
    const capacity = getCapacity?.(listType) ?? null;
    const currentLoad = getInventoryLoad(listType);
    if (capacity !== null && currentLoad + (itemData.slots ?? 1) > capacity) return;

    onCatalogueAdd?.(itemData);
    onRecentItem?.(itemData);

    const newItem: Item = { ...itemData, id: crypto.randomUUID() };
    const updatedItems = [...character.items, newItem];
    const currentIds = character.inventory[listType] || [];
    const updatedInventory = {
      ...character.inventory,
      [listType]: [...currentIds, newItem.id],
    };
    onUpdate({ items: updatedItems, inventory: updatedInventory });
    onItemAdded?.(newItem.id);
  }, [character, getCapacity, onCatalogueAdd, onRecentItem, onUpdate, onItemAdded, getInventoryLoad]);

  const deleteItem = useCallback((itemId: string) => {
    // Remove from inventory and items array
    const updatedInventory = {
      weapons: (character.inventory.weapons || []).filter(id => id !== itemId),
      backpack: (character.inventory.backpack || []).filter(id => id !== itemId),
      special: (character.inventory.special || []).filter(id => id !== itemId),
    };

    // Unequip if equipped
    const item = character.items.find(i => i.id === itemId);
    const updates: Partial<Character> = { inventory: updatedInventory };

    if (item) {
      const { id: _id, ...catalogueItem } = item;
      onCatalogueAdd?.(catalogueItem);
      onRecentItem?.(catalogueItem);
    }

    updates.items = character.items.filter(i => i.id !== itemId);
    updates.pinnedItems = (character.pinnedItems || []).filter(id => id !== itemId);

    if (item?.type === "weapon" && character.equippedWeapon === itemId) {
      updates.equippedWeapon = null;
    } else if (item?.type === "wearable" && item.wearableType) {
      const updatedEquipped = { ...character.equipped };
      delete updatedEquipped[item.wearableType];
      updates.equipped = updatedEquipped;
    }

    const apply = () => onUpdate(updates);
    const undo = () => onUpdate(character);

    if (onUndoableAction && undoMessages) {
      onUndoableAction({ message: undoMessages.delete, apply, undo });
      return;
    }

    apply();
  }, [character, onUpdate, onCatalogueAdd, onUndoableAction, undoMessages, onRecentItem]);

  const equipItem = useCallback((itemId: string) => {
    const item = character.items.find(i => i.id === itemId);
    if (!item) return;

    const { epChange, newEp } = calculateEpChangeOnEquip(character, itemId);

    if (item.type === "weapon") {
      const updates: Partial<Character> = { equippedWeapon: itemId };
      
      if (epChange !== 0) {
        updates.attributes = {
          ...character.attributes,
          ep: {
            ...character.attributes.ep,
            current: newEp,
          },
        };
      }
      
      onUpdate(updates);
    } else if (item.type === "wearable" && item.wearableType) {
      const updates: Partial<Character> = {
        equipped: { ...character.equipped, [item.wearableType]: itemId },
      };
      
      if (epChange !== 0) {
        updates.attributes = {
          ...character.attributes,
          ep: {
            ...character.attributes.ep,
            current: newEp,
          },
        };
      }
      
      onUpdate(updates);
    }
  }, [character, onUpdate]);

  const unequipItem = useCallback((itemId: string) => {
    const item = character.items.find(i => i.id === itemId);
    if (!item) return;

    const { epChange, newEp } = calculateEpChangeOnUnequip(character, itemId);

    if (item.type === "weapon") {
      const updates: Partial<Character> = { equippedWeapon: null };
      
      if (epChange !== 0) {
        updates.attributes = {
          ...character.attributes,
          ep: {
            ...character.attributes.ep,
            current: newEp,
          },
        };
      }
      
      onUpdate(updates);
    } else if (item.type === "wearable" && item.wearableType) {
      const updatedEquipped = { ...character.equipped };
      delete updatedEquipped[item.wearableType];
      
      const updates: Partial<Character> = { equipped: updatedEquipped };
      
      if (epChange !== 0) {
        updates.attributes = {
          ...character.attributes,
          ep: {
            ...character.attributes.ep,
            current: newEp,
          },
        };
      }
      
      onUpdate(updates);
    }
  }, [character, onUpdate]);

  const useItem = useCallback((itemId: string) => {
    const item = character.items.find(i => i.id === itemId);
    if (!item) return;

    const { id: _id, ...catalogueItem } = item;
    onCatalogueAdd?.(catalogueItem);
    onRecentItem?.(catalogueItem);

    // Apply modifiers one-time
    let newAttributes = { ...character.attributes };

    (item.modifiers ?? []).forEach(mod => {
      if (mod.attribute === "ep") {
        // Increase current EP, capped at effective max (base + equipment modifiers)
        const maxEp = calculateEffectiveMaxEp(character) + getLoreCircleBonuses(character).ep;
        newAttributes.ep = {
          ...newAttributes.ep,
          current: Math.min(newAttributes.ep.current + mod.value, maxEp),
        };
      }
      // CS and RN modifiers from consumables are ignored (one-time use doesn't make sense)
    });

    // Remove item from inventory only, keep in items array
    const updatedInventory = {
      weapons: (character.inventory.weapons || []).filter(id => id !== itemId),
      backpack: (character.inventory.backpack || []).filter(id => id !== itemId),
      special: (character.inventory.special || []).filter(id => id !== itemId),
    };

    const updates: Partial<Character> = {
      inventory: updatedInventory,
      attributes: newAttributes,
      items: character.items.filter(i => i.id !== itemId),
      pinnedItems: (character.pinnedItems || []).filter(id => id !== itemId),
    };

    const apply = () => onUpdate(updates);
    const undo = () => onUpdate(character);

    if (onUndoableAction && undoMessages) {
      onUndoableAction({ message: undoMessages.use, apply, undo });
      return;
    }

    apply();
  }, [character, onUpdate, onCatalogueAdd, onUndoableAction, undoMessages, onRecentItem]);

  const duplicateItem = useCallback((itemId: string) => {
    const item = character.items.find(i => i.id === itemId);
    if (!item) return;

    const listType = character.inventory.weapons?.includes(itemId)
      ? "weapons"
      : character.inventory.backpack?.includes(itemId)
      ? "backpack"
      : character.inventory.special?.includes(itemId)
      ? "special"
      : null;

    if (!listType) return;

    const capacity = getCapacity?.(listType) ?? null;
    const currentLoad = getInventoryLoad(listType);
    if (capacity !== null && currentLoad + (item.slots ?? 1) > capacity) return;

    const { id: _id, ...catalogueItem } = item;
    onCatalogueAdd?.(catalogueItem);
    onRecentItem?.(catalogueItem);

    const newItem: Item = { ...catalogueItem, id: crypto.randomUUID() };
    const updatedInventory = {
      ...character.inventory,
      [listType]: [...(character.inventory[listType] || []), newItem.id],
    };

    const updates: Partial<Character> = {
      items: [...character.items, newItem],
      inventory: updatedInventory,
    };

    const apply = () => onUpdate(updates);
    const undo = () => onUpdate(character);

    if (onUndoableAction && undoMessages) {
      onUndoableAction({ message: undoMessages.duplicate, apply, undo });
      return;
    }

    apply();
    onItemAdded?.(newItem.id);
  }, [character, getCapacity, onCatalogueAdd, onUndoableAction, onUpdate, undoMessages, onRecentItem, onItemAdded, getInventoryLoad]);

  const reorderItems = useCallback((listType: "weapons" | "backpack" | "special", itemIds: string[]) => {
    onUpdate({
      inventory: {
        ...character.inventory,
        [listType]: itemIds,
      },
    });
  }, [character.inventory, onUpdate]);

  const closeDialog = useCallback(() => {
    setEditingItem(null);
    setAddingItemList(null);
  }, []);

  return {
    // State
    editingItem,
    addingItemList,
    // Actions
    addItem,
    editItem,
    saveItem,
    addItemFromTemplate,
    deleteItem,
    equipItem,
    unequipItem,
    useItem,
    reorderItems,
    duplicateItem,
    // Dialog control
    closeDialog,
  };
}
