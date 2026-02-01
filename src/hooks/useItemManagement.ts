import { useState, useCallback } from "react";
import type { Character, Item } from "@/char";
import {
  calculateEpChangeOnEquip,
  calculateEpChangeOnUnequip,
  calculateEffectiveMaxEp,
} from "@/lib/character-utils";

interface UseItemManagementProps {
  character: Character;
  onUpdate: (updates: Partial<Character>) => void;
}

export function useItemManagement({ character, onUpdate }: UseItemManagementProps) {
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [addingItemList, setAddingItemList] = useState<"weapons" | "backpack" | "special" | null>(null);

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
  }, [editingItem, addingItemList, character, onUpdate]);

  const deleteItem = useCallback((itemId: string) => {
    // Remove from inventory, keep item in items array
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
  }, [character, onUpdate]);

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
    if (!item || !item.modifiers) return;

    // Apply modifiers one-time
    let newAttributes = { ...character.attributes };

    item.modifiers.forEach(mod => {
      if (mod.attribute === "ep") {
        // Increase current EP, capped at effective max (base + equipment modifiers)
        const maxEp = calculateEffectiveMaxEp(character);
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
  }, [character, onUpdate]);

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
    deleteItem,
    equipItem,
    unequipItem,
    useItem,
    reorderItems,
    // Dialog control
    closeDialog,
  };
}
