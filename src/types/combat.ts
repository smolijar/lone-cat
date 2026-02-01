export interface CombatEnemy {
  name: string;
  cs: number;
  ep: number;
  maxEp: number;
}

export interface CombatRound {
  roundNumber: number;
  diceRoll: number;
  combatRatio: number;
  enemyDamage: number;
  playerDamage: number;
  enemyEpAfter: number;
  playerEpAfter: number;
  playerDoubleDamage: boolean;
  enemyDoubleDamage: boolean;
}

export interface CombatModifier {
  itemId: string;
  name: string;
  attribute: "cs" | "ep";
  value: number;
  enabled: boolean;
  source: "equipment" | "potion";
}

export interface ConsumedPotion {
  itemId: string;
  originalCharges?: { current: number; max: number };
}

export type CombatStatus = "setup" | "active" | "victory" | "defeat" | "fled";

export interface CombatState {
  status: CombatStatus;
  enemy: CombatEnemy;
  playerStartEp: number;
  playerCurrentEp: number;
  modifiers: CombatModifier[];
  csOverride: number | null;
  ratioOverride: number | null;
  consumedPotions: ConsumedPotion[];
  rounds: CombatRound[];
  currentPlayerDoubleDamage: boolean;
  currentEnemyDoubleDamage: boolean;
  startPage: number;
}

export interface CompletedCombat {
  id: string;
  timestamp: number;
  startPage: number;
  enemyName: string;
  enemyCs: number;
  enemyMaxEp: number;
  playerStartEp: number;
  playerEndEp: number;
  status: "victory" | "defeat" | "fled";
  rounds: CombatRound[];
  consumedPotions: string[];
}
