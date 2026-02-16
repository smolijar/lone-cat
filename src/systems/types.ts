/**
 * Game System Type Definitions
 * 
 * This module defines the core interfaces for supporting multiple game systems
 * (e.g., Lone Wolf, Fighting Fantasy, etc.)
 */

export enum GameSystemId {
  LoneWolf = "lw",
  FightingFantasy = "ff",
}

/**
 * Exhaustive check helper for switch statements
 * Ensures all enum cases are handled at compile time
 */
export function assertNever(x: never): never {
  throw new Error(`Unexpected system: ${x}`);
}

/**
 * Attribute definition for a game system
 */
export interface AttributeDefinition {
  id: string;                    // e.g., "cs", "ep", "rn"
  type: "static" | "dynamic";    // static = base only, dynamic = base + current
  baseRange: { min: number; max: number };  // For initial roll range
  rollFormula: (roll: number) => number;    // e.g., (r) => 10 + r
}

/**
 * Book definition
 */
export interface BookDefinition {
  id: string;                    // e.g., "lw01", "lw02"
  name: string;                  // Localized name
  vol: number;                   // Volume number (1, 2, ...)
}

/**
 * Skill/Discipline definition
 */
export interface SkillDefinition {
  id: string;                    // e.g., "camouflage", "hunting"
  name: string;                  // Localized name
  description: string;           // Localized description
}

/**
 * Inventory compartment configuration
 */
export interface CompartmentDefinition {
  id: string;                    // e.g., "backpack", "special", "weapons"
  name: string;                  // Localized display name
  capacity: number | null;       // null = unlimited
}

/**
 * Inventory configuration for a game system
 */
export interface InventoryConfig {
  compartments: CompartmentDefinition[];
  maxWeapons: number;
  maxSpecialItems: number;
  backpackCapacity: number | null;  // null = unlimited
}

/**
 * Weapon type definition
 */
export interface WeaponTypeDefinition {
  id: string;                    // e.g., "sword", "axe"
  name: string;                  // Localized name
}

/**
 * Wearable slot definition
 */
export interface WearableSlotDefinition {
  id: string;                    // e.g., "head", "chest"
  name: string;                  // Localized name
}

/**
 * Main GameSystem interface
 * Each game system (Lone Wolf, Fighting Fantasy, etc.) implements this
 */
export interface GameSystem {
  id: GameSystemId;
  name: string;                  // System display name
  
  // Localized data getters
  getBooks(locale: string): BookDefinition[];
  getSkills(locale: string): SkillDefinition[];
  
  // Returns available skills based on book progression and character level
  // For LW: handles Kai -> Magnakai -> Grand Master progression
  availableSkills(book: { id: string; vol: number }, characterLevel: number, locale: string): SkillDefinition[];
  
  // Attributes
  attributes: AttributeDefinition[];
  
  // Inventory
  inventoryConfig: InventoryConfig;
  
  // Items
  weaponTypes: WeaponTypeDefinition[];
  wearableSlots: WearableSlotDefinition[];
  
  // Feature flags (for conditional UI)
  features: {
    hasSkills: boolean;
    hasCombat: boolean;
    // Extensible for future features
  };
}
