import type { WeaponTypeDefinition, WearableSlotDefinition } from "../types";

/**
 * Lone Wolf weapon types
 */
export const weaponTypes: WeaponTypeDefinition[] = [
  { id: "dagger", name: "Dagger" },
  { id: "spear", name: "Spear" },
  { id: "mace", name: "Mace" },
  { id: "short_sword", name: "Short Sword" },
  { id: "warhammer", name: "Warhammer" },
  { id: "sword", name: "Sword" },
  { id: "axe", name: "Axe" },
  { id: "quarterstaff", name: "Quarterstaff" },
  { id: "broadsword", name: "Broadsword" },
  { id: "bow", name: "Bow" },
];

/**
 * Lone Wolf wearable equipment slots
 */
export const wearableSlots: WearableSlotDefinition[] = [
  { id: "off_hand", name: "Off-Hand" },
  { id: "head", name: "Head" },
  { id: "chest", name: "Chest" },
  { id: "arms", name: "Arms" },
  { id: "back", name: "Back" },
];
