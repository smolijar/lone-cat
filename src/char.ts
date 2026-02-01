import * as z from "zod";

export const StaticAttributeSchema = z.object({
  base: z.number(),
});

export const DynamicAttributeSchema = z.object({
  base: z.number(),
  current: z.number(),
});

export const AttributeSetSchema = z.object({
  cs: StaticAttributeSchema,
  ep: DynamicAttributeSchema,
  rn: StaticAttributeSchema,
});

export const BookSchema = z.object({
  series: z.enum(["lw"]),
  vol: z.number().min(1),
});

export const ModifierSchema = z.object({
  attribute: z.enum(["cs", "ep", "rn"]),
  value: z.number(),
  note: z.string().optional(),
});

export enum WeaponType {
  Dagger = "Dagger",
  Spear = "Spear",
  Mace = "Mace",
  ShortSword = "Short Sword",
  Warhammer = "Warhammer",
  Sword = "Sword",
  Axe = "Axe",
  Quarterstaff = "Quarterstaff",
  Broadsword = "Broadsword",
  Bow = "Bow",
}

export enum WearableType {
  OffHand = "OffHand",
  Head = "Head",
  Chest = "Chest",
  Arms = "Arms",
  Back = "Back",
}

export const ChargesSchema = z.object({
  current: z.number(),
  max: z.number(),
});

export const ItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  note: z.string().optional(),
  type: z.enum([
    "food",
    "wearable",
    "weapon",
    "potion",
    "key",
    "map",
    "gem",
    "quest",
    "document",
    "currency",
    "clothing",
    "tool",
    "misc",
  ]),
  weaponType: z.nativeEnum(WeaponType).optional(),
  wearableType: z.nativeEnum(WearableType).optional(),
  modifiers: z.array(ModifierSchema).optional(),
  specialItem: z.boolean().optional(),
  slots: z.number().optional(),
  charges: ChargesSchema.optional(),
});

export const CompletedCombatSchema = z.object({
  id: z.string(),
  timestamp: z.number(),
  startPage: z.number(),
  enemyName: z.string(),
  enemyCs: z.number(),
  enemyMaxEp: z.number(),
  playerStartEp: z.number(),
  playerEndEp: z.number(),
  status: z.enum(["victory", "defeat", "fled"]),
  rounds: z.array(z.any()),
  consumedPotions: z.array(z.string()),
});

export const CharacterSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  attributes: AttributeSetSchema,
  book: BookSchema,
  pageRef: z.number().min(1),
  createdAt: z.number(),
  items: z.array(ItemSchema).default([]),
  inventory: z
    .object({
      backpack: z.array(z.string()).default([]),
      special: z.array(z.string()).default([]),
      weapons: z.array(z.string()).default([]),
    })
    .default({ backpack: [], special: [], weapons: [] }),
  equipped: z.record(z.string(), z.string()).default({}),
  equippedWeapon: z.string().nullable().default(null),
  combatLog: z.array(CompletedCombatSchema).default([]),
});

export type StaticAttribute = z.infer<typeof StaticAttributeSchema>;
export type DynamicAttribute = z.infer<typeof DynamicAttributeSchema>;
export type AttributeSet = z.infer<typeof AttributeSetSchema>;
export type Book = z.infer<typeof BookSchema>;
export type Modifier = z.infer<typeof ModifierSchema>;
export type Item = z.infer<typeof ItemSchema>;
export type CompletedCombat = z.infer<typeof CompletedCombatSchema>;
export type Character = z.infer<typeof CharacterSchema>;

export const SERIES_NAMES: Record<Book["series"], string> = {
  lw: "Lone Wolf",
};

export const createAttributeSet = (
  params:
    | { rolls: { cs: number; ep: number } }
    | { values: { cs: number; ep: number } },
): AttributeSet => {
  const cs = "values" in params ? params.values.cs : 10 + params.rolls.cs;
  const ep = "values" in params ? params.values.ep : 20 + params.rolls.ep;

  return {
    cs: { base: cs },
    ep: { base: ep, current: ep },
    rn: { base: 0 },
  };
};

export const createCharacter = (
  name: string,
  book: Book,
  params:
    | { rolls: { cs: number; ep: number } }
    | { values: { cs: number; ep: number } },
): Character => ({
  id: crypto.randomUUID(),
  name,
  book,
  pageRef: 1,
  attributes: createAttributeSet(params),
  createdAt: Date.now(),
  items: [],
  inventory: { backpack: [], special: [], weapons: [] },
  equipped: {},
  equippedWeapon: null,
  combatLog: [],
});
