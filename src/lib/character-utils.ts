import type { Character, Item, Modifier } from "@/char";

export interface ItemModifier {
  itemName: string;
  value: number;
}

/**
 * Calculate total modifier value for a specific attribute from equipped items
 */
export function calculateAttributeModifier(
  character: Character,
  attribute: "cs" | "ep" | "rn"
): number {
  let totalMod = 0;

  // Check equipped weapon
  if (character.equippedWeapon) {
    const weapon = character.items.find(i => i.id === character.equippedWeapon);
    const mod = weapon?.modifiers?.find(m => m.attribute === attribute);
    if (mod) totalMod += mod.value;
  }

  // Check equipped wearables
  Object.values(character.equipped).forEach(itemId => {
    const wearable = character.items.find(i => i.id === itemId);
    const mod = wearable?.modifiers?.find(m => m.attribute === attribute);
    if (mod) totalMod += mod.value;
  });

  return totalMod;
}

/**
 * Get detailed list of modifiers for a specific attribute from equipped items
 */
export function getEquippedModifiers(
  character: Character,
  attribute: "cs" | "ep" | "rn"
): ItemModifier[] {
  const modifiers: ItemModifier[] = [];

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
}

/**
 * Calculate the EP change when equipping an item
 * Returns the EP change amount and whether the item was equipped successfully
 */
export function calculateEpChangeOnEquip(
  character: Character,
  itemId: string
): { epChange: number; newEp: number } {
  const item = character.items.find(i => i.id === itemId);
  if (!item) return { epChange: 0, newEp: character.attributes.ep.current };

  let currentlyEquippedItem: Item | undefined;

  if (item.type === "weapon") {
    // Find currently equipped weapon
    if (character.equippedWeapon) {
      currentlyEquippedItem = character.items.find(i => i.id === character.equippedWeapon);
    }
  } else if (item.type === "wearable" && item.wearableType) {
    // Find currently equipped item in this slot
    const currentEquippedId = character.equipped[item.wearableType];
    if (currentEquippedId) {
      currentlyEquippedItem = character.items.find(i => i.id === currentEquippedId);
    }
  }

  // Calculate EP modifier difference
  const currentEpMod = currentlyEquippedItem?.modifiers?.find(m => m.attribute === "ep");
  const newEpMod = item.modifiers?.find(m => m.attribute === "ep");

  const epChange = (newEpMod?.value || 0) - (currentEpMod?.value || 0);
  const newEp = character.attributes.ep.current + epChange;

  return { epChange, newEp };
}

/**
 * Calculate the EP change when unequipping an item
 */
export function calculateEpChangeOnUnequip(
  character: Character,
  itemId: string
): { epChange: number; newEp: number } {
  const item = character.items.find(i => i.id === itemId);
  if (!item) return { epChange: 0, newEp: character.attributes.ep.current };

  // Get EP modifier from item being unequipped
  const epMod = item.modifiers?.find(m => m.attribute === "ep");
  
  if (!epMod || epMod.value <= 0) {
    return { epChange: 0, newEp: character.attributes.ep.current };
  }

  const epChange = -epMod.value;
  const newEp = Math.max(0, character.attributes.ep.current + epChange);

  return { epChange, newEp };
}

/**
 * Calculate effective maximum EP (base + equipment modifiers)
 */
export function calculateEffectiveMaxEp(character: Character): number {
  const epModifier = calculateAttributeModifier(character, "ep");
  return character.attributes.ep.base + epModifier;
}

/**
 * Calculate effective CS (base + equipment modifiers)
 */
export function calculateEffectiveCs(character: Character): number {
  const csModifier = calculateAttributeModifier(character, "cs");
  return character.attributes.cs.base + csModifier;
}

/**
 * Calculate EP percentage (current / effective max)
 */
export function calculateEpPercentage(character: Character): number {
  const maxEp = calculateEffectiveMaxEp(character);
  if (maxEp === 0) return 0;
  return Math.round((character.attributes.ep.current / maxEp) * 100);
}

/**
 * Check if an item is currently equipped
 */
export function isItemEquipped(
  character: Character,
  itemId: string
): boolean {
  const item = character.items.find(i => i.id === itemId);
  if (!item) return false;

  if (item.type === "weapon") {
    return character.equippedWeapon === itemId;
  }
  
  if (item.type === "wearable" && item.wearableType) {
    return character.equipped[item.wearableType] === itemId;
  }

  return false;
}
