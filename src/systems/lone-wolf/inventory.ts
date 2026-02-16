import type { InventoryConfig } from "../types";

/**
 * Lone Wolf inventory configuration
 * 
 * - Weapons: Up to 2 weapons can be carried
 * - Special Items: Up to 12 special items
 * - Backpack: Up to 8 items (excluding weapons and special items)
 */
export const inventoryConfig: InventoryConfig = {
  compartments: [
    {
      id: "weapons",
      name: "Weapons",
      capacity: 2,
    },
    {
      id: "special",
      name: "Special Items",
      capacity: 12,
    },
    {
      id: "backpack",
      name: "Backpack",
      capacity: 8,
    },
  ],
  maxWeapons: 2,
  maxSpecialItems: 12,
  backpackCapacity: 8,
};
