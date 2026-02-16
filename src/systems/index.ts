/**
 * Game Systems Registry
 * 
 * Central registry for all supported game systems.
 * Use getSystem() to retrieve a system implementation.
 */

import type { GameSystem } from "./types";
import { GameSystemId, assertNever } from "./types";
import { loneWolfSystem } from "./lone-wolf";

/**
 * Get a game system by ID
 * Uses exhaustive checking to ensure all systems are handled
 */
export function getSystem(systemId: GameSystemId): GameSystem {
  switch (systemId) {
    case GameSystemId.LoneWolf:
      return loneWolfSystem;
    case GameSystemId.FightingFantasy:
      throw new Error("Fighting Fantasy system not yet implemented");
    default:
      assertNever(systemId);
  }
}

/**
 * Get all available game systems
 */
export function getAllSystems(): GameSystem[] {
  return [loneWolfSystem];
}

// Re-export types for convenience
export * from "./types";
export { loneWolfSystem };
