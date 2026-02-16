import * as z from "zod";
import { GameSystemId } from "./systems";

export const AttributeValueSchema = z.object({
  base: z.number(),
  current: z.number().optional(),
});

export const BookSchema = z.object({
  id: z.string(),
  name: z.string(),
  vol: z.number().min(1),
});

export const ModifierSchema = z.object({
  attribute: z.string(),
  value: z.number(),
  note: z.string().optional(),
});

export const ChargesSchema = z.object({
  current: z.number(),
  max: z.number(),
});

export const SkillDetailSchema = z.object({
  weaponType: z.string().optional(),
  weaponTypes: z.array(z.string()).optional(),
  healingCapEnabled: z.boolean().optional(),
  healingCharges: ChargesSchema.optional(),
  curingCapEnabled: z.boolean().optional(),
  curingCharges: ChargesSchema.optional(),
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
  weaponType: z.string().optional(),
  wearableType: z.string().optional(),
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

export const CharacterSnapshotStateSchema = z.object({
  attributes: z.record(z.string(), AttributeValueSchema),
  book: BookSchema,
  level: z.number().min(0).default(0),
  pageRef: z.number().min(1),
  skills: z.array(z.string()).default([]),
  skillDetails: z.record(z.string(), SkillDetailSchema).default({}),
  items: z.array(ItemSchema).default([]),
  inventory: z.record(z.string(), z.array(z.string())).default({}),
  equipped: z.record(z.string(), z.string()).default({}),
  equippedWeapon: z.string().nullable().default(null),
  combatLog: z.array(CompletedCombatSchema).default([]),
  specialCapacity: z.number().optional(),
  pinnedItems: z.array(z.string()).default([]),
});

export const CharacterSnapshotSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  createdAt: z.number(),
  state: CharacterSnapshotStateSchema,
});

export const DeathLogEntrySchema = z.object({
  id: z.string(),
  timestamp: z.number(),
  pageRef: z.number().min(1),
  note: z.string().default(""),
  type: z.enum(["combat", "other"]),
});

export const CharacterSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  system: z.nativeEnum(GameSystemId),
  attributes: z.record(z.string(), AttributeValueSchema),
  book: BookSchema,
  level: z.number().min(0).default(0),
  pageRef: z.number().min(1),
  createdAt: z.number(),
  skills: z.array(z.string()).default([]),
  skillDetails: z.record(z.string(), SkillDetailSchema).default({}),
  items: z.array(ItemSchema).default([]),
  inventory: z.record(z.string(), z.array(z.string())).default({}),
  equipped: z.record(z.string(), z.string()).default({}),
  equippedWeapon: z.string().nullable().default(null),
  combatLog: z.array(CompletedCombatSchema).default([]),
  specialCapacity: z.number().optional(),
  pinnedItems: z.array(z.string()).default([]),
  snapshots: z.array(CharacterSnapshotSchema).default([]),
  deathLog: z.array(DeathLogEntrySchema).default([]),
});

export type AttributeValue = z.infer<typeof AttributeValueSchema>;
export type Book = z.infer<typeof BookSchema>;
export type Modifier = z.infer<typeof ModifierSchema>;
export type SkillDetail = z.infer<typeof SkillDetailSchema>;
export type Item = z.infer<typeof ItemSchema>;
export type CompletedCombat = z.infer<typeof CompletedCombatSchema>;
export type CharacterSnapshot = z.infer<typeof CharacterSnapshotSchema>;
export type CharacterSnapshotState = z.infer<typeof CharacterSnapshotStateSchema>;
export type DeathLogEntry = z.infer<typeof DeathLogEntrySchema>;
export type Character = z.infer<typeof CharacterSchema>;
