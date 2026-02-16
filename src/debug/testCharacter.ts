import type { Character, Item } from "@/char";
import { WeaponType, WearableType } from "@/systems/lone-wolf";
import { GameSystemId } from "@/systems";

/**
 * Create a test character with various items for debugging purposes
 */
export function createTestCharacter(): Partial<Character> {
  const items: Item[] = [];
  const weaponIds: string[] = [];
  const backpackIds: string[] = [];
  const specialIds: string[] = [];

  // Weapon with CS modifier
  const sword: Item = {
    id: crypto.randomUUID(),
    name: "Magic Sword",
    note: "A legendary blade",
    type: "weapon",
    weaponType: WeaponType.Sword,
    modifiers: [{ attribute: "cs", value: 3 }],
  };
  items.push(sword);
  weaponIds.push(sword.id);

  // Weapon with EP modifier (unusual but possible)
  const warhammer: Item = {
    id: crypto.randomUUID(),
    name: "Vitality Warhammer",
    note: "Grants extra endurance",
    type: "weapon",
    weaponType: WeaponType.Warhammer,
    modifiers: [
      { attribute: "cs", value: 1 },
      { attribute: "ep", value: 5 },
    ],
  };
  items.push(warhammer);
  weaponIds.push(warhammer.id);

  // Basic weapon no modifiers
  const dagger: Item = {
    id: crypto.randomUUID(),
    name: "Rusty Dagger",
    type: "weapon",
    weaponType: WeaponType.Dagger,
  };
  items.push(dagger);
  weaponIds.push(dagger.id);

  // Wearable - Helmet with CS
  const helmet: Item = {
    id: crypto.randomUUID(),
    name: "Steel Helmet",
    note: "Protects the head",
    type: "wearable",
    wearableType: WearableType.Head,
    modifiers: [{ attribute: "cs", value: 1 }],
  };
  items.push(helmet);
  specialIds.push(helmet.id);

  // Wearable - Chest armor with EP
  const chainmail: Item = {
    id: crypto.randomUUID(),
    name: "Chainmail Armor",
    note: "Heavy but protective",
    type: "wearable",
    wearableType: WearableType.Chest,
    modifiers: [{ attribute: "ep", value: 8 }],
  };
  items.push(chainmail);
  specialIds.push(chainmail.id);

  // Wearable - Shield with CS + EP
  const shield: Item = {
    id: crypto.randomUUID(),
    name: "Tower Shield",
    note: "Excellent defense",
    type: "wearable",
    wearableType: WearableType.OffHand,
    modifiers: [
      { attribute: "cs", value: 2 },
      { attribute: "ep", value: 3 },
    ],
  };
  items.push(shield);
  specialIds.push(shield.id);

  // Consumable - Food with EP
  const meal: Item = {
    id: crypto.randomUUID(),
    name: "Hearty Meal",
    note: "Restores 4 EP",
    type: "food",
    modifiers: [{ attribute: "ep", value: 4 }],
  };
  items.push(meal);
  backpackIds.push(meal.id);

  // Consumable - Potion with EP
  const potion: Item = {
    id: crypto.randomUUID(),
    name: "Health Potion",
    note: "Restores 10 EP",
    type: "potion",
    modifiers: [{ attribute: "ep", value: 10 }],
  };
  items.push(potion);
  backpackIds.push(potion.id);

  // Consumable - Food without modifier (shouldn't show Use button)
  const bread: Item = {
    id: crypto.randomUUID(),
    name: "Stale Bread",
    note: "Not very appetizing",
    type: "food",
  };
  items.push(bread);
  backpackIds.push(bread.id);

  // Non-equippable items
  const key: Item = {
    id: crypto.randomUUID(),
    name: "Iron Key",
    note: "Opens something important",
    type: "key",
  };
  items.push(key);
  specialIds.push(key.id);

  const map: Item = {
    id: crypto.randomUUID(),
    name: "Ancient Map",
    note: "Shows hidden paths",
    type: "map",
  };
  items.push(map);
  specialIds.push(map.id);

  const gem: Item = {
    id: crypto.randomUUID(),
    name: "Ruby",
    note: "Worth 50 gold coins",
    type: "gem",
  };
  items.push(gem);
  backpackIds.push(gem.id);

  const misc: Item = {
    id: crypto.randomUUID(),
    name: "Rope",
    note: "50 feet of sturdy rope",
    type: "misc",
  };
  items.push(misc);
  backpackIds.push(misc.id);

  return {
    name: "Debug Hero",
    system: GameSystemId.LoneWolf,
    attributes: {
      cs: { base: 15 },
      ep: { base: 25, current: 25 },
      rn: { base: 0 },
    },
    book: { id: "lw01", name: "Flight from the Dark", vol: 1 },
    level: 0,
    pageRef: 1,
    skills: [],
    skillDetails: {},
    items,
    inventory: {
      weapons: weaponIds,
      special: specialIds,
      backpack: backpackIds,
    },
    equipped: {},
    equippedWeapon: null,
    combatLog: [],
    pinnedItems: [],
    snapshots: [],
    deathLog: [],
  };
}
