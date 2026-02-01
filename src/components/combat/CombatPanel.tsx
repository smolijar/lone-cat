import { useState, useCallback } from "react";
import type { Character, Item, CompletedCombat } from "@/char";
import type { CombatState, CombatModifier, CombatRound, ConsumedPotion } from "@/types/combat";
import { getCombatResult } from "@/data/combatTable";
import { CombatSetup } from "./CombatSetup";
import { CombatActive } from "./CombatActive";
import { CombatResult } from "./CombatResult";

interface CombatPanelProps {
  character: Character;
  onComplete: (finalEp: number, consumedItemIds: string[], completedCombat: CompletedCombat) => void;
  onCancel: () => void;
}

export function CombatPanel({ character, onComplete, onCancel }: CombatPanelProps) {
  // Initialize combat state
  const [state, setState] = useState<CombatState>(() => createInitialState(character));

  const updateState = useCallback((updates: Partial<CombatState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleBeginCombat = () => {
    updateState({ status: "active" });
  };

  const handleConsumePotion = (itemId: string) => {
    const item = character.items.find(i => i.id === itemId);
    if (!item) return;

    const csModifier = item.modifiers?.find(m => m.attribute === "cs");
    if (!csModifier) return;

    // Add as enabled modifier
    const newModifier: CombatModifier = {
      itemId: item.id,
      name: item.name,
      attribute: "cs",
      value: csModifier.value,
      enabled: true,
      source: "potion",
    };

    // Track consumed potion
    const consumed: ConsumedPotion = {
      itemId: item.id,
      originalCharges: item.charges ? { ...item.charges } : undefined,
    };

    updateState({
      modifiers: [...state.modifiers, newModifier],
      consumedPotions: [...state.consumedPotions, consumed],
    });
  };

  const handleRoll = (diceRoll: number) => {
    // Calculate effective CS
    const baseCS = character.attributes.cs.base;
    const modifierCS = state.modifiers
      .filter(m => m.enabled && m.attribute === "cs")
      .reduce((sum, m) => sum + m.value, 0);
    const effectiveCS = state.csOverride ?? (baseCS + modifierCS);
    
    // Calculate ratio (clamped to -11/11)
    const calculatedRatio = effectiveCS - state.enemy.cs;
    const clampedRatio = Math.max(-11, Math.min(11, calculatedRatio));
    const ratio = state.ratioOverride ?? clampedRatio;

    // Get combat result from table
    const result = getCombatResult(ratio, diceRoll);

    // Apply damage multipliers
    const enemyDamage = state.currentPlayerDoubleDamage 
      ? result.enemyDamage * 2 
      : result.enemyDamage;
    const playerDamage = state.currentEnemyDoubleDamage 
      ? result.playerDamage * 2 
      : result.playerDamage;

    // Create round record
    const round: CombatRound = {
      roundNumber: state.rounds.length + 1,
      diceRoll,
      combatRatio: ratio,
      enemyDamage,
      playerDamage,
      enemyEpAfter: Math.max(0, state.enemy.ep - enemyDamage),
      playerEpAfter: Math.max(0, state.playerCurrentEp - playerDamage),
      playerDoubleDamage: state.currentPlayerDoubleDamage,
      enemyDoubleDamage: state.currentEnemyDoubleDamage,
    };

    // Update state
    const newEnemyEp = round.enemyEpAfter;
    const newPlayerEp = round.playerEpAfter;

    // Determine if combat is over
    let newStatus: CombatState["status"] = "active";
    if (newEnemyEp <= 0 && newPlayerEp <= 0) {
      newStatus = "defeat"; // Both die, player loses
    } else if (newEnemyEp <= 0) {
      newStatus = "victory";
    } else if (newPlayerEp <= 0) {
      newStatus = "defeat";
    }

    updateState({
      rounds: [...state.rounds, round],
      enemy: { ...state.enemy, ep: newEnemyEp },
      playerCurrentEp: newPlayerEp,
      status: newStatus,
      // Keep damage multipliers between rounds (don't reset)
    });
  };

  const handleFlee = () => {
    // Take current round's damage and end combat
    updateState({ status: "fled" });
  };

  const handleExit = () => {
    // Discard combat, no changes to character
    onCancel();
  };

  const handleApplyResults = () => {
    // Create completed combat record
    const completedCombat: CompletedCombat = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      startPage: state.startPage,
      enemyName: state.enemy.name,
      enemyCs: state.enemy.cs,
      enemyMaxEp: state.enemy.maxEp,
      playerStartEp: state.playerStartEp,
      playerEndEp: state.playerCurrentEp,
      status: state.status === "victory" ? "victory" : state.status === "defeat" ? "defeat" : "fled",
      rounds: state.rounds,
      consumedPotions: state.consumedPotions.map(cp => {
        const item = character.items.find(i => i.id === cp.itemId);
        return item?.name ?? "Unknown";
      }),
    };

    // Apply EP changes and consumed potions
    const consumedItemIds = state.consumedPotions.map(cp => cp.itemId);
    onComplete(state.playerCurrentEp, consumedItemIds, completedCombat);
  };

  const handleDiscardResults = () => {
    // Cancel combat, no changes
    onCancel();
  };

  if (state.status === "setup") {
    return (
      <CombatSetup
        character={character}
        state={state}
        onUpdateState={updateState}
        onBeginCombat={handleBeginCombat}
        onCancel={onCancel}
        onConsumePotion={handleConsumePotion}
      />
    );
  }

  if (state.status === "active") {
    return (
      <CombatActive
        character={character}
        state={state}
        onUpdateState={updateState}
        onRoll={handleRoll}
        onFlee={handleFlee}
        onExit={handleExit}
      />
    );
  }

  return (
    <CombatResult
      state={state}
      onApply={handleApplyResults}
      onDiscard={handleDiscardResults}
    />
  );
}

// Helper to create initial combat state
function createInitialState(character: Character): CombatState {
  // Gather all CS modifiers from equipped items
  const modifiers: CombatModifier[] = [];

  // Get equipped weapons
  const equippedWeaponId = character.equippedWeapon;
  if (equippedWeaponId) {
    const weapon = character.items.find(i => i.id === equippedWeaponId);
    if (weapon && weapon.modifiers) {
      weapon.modifiers.filter(m => m.attribute === "cs").forEach(m => {
        modifiers.push({
          itemId: weapon.id,
          name: weapon.name,
          attribute: "cs",
          value: m.value,
          enabled: true,
          source: "equipment",
        });
      });
    }
  }

  // Get equipped wearables
  Object.values(character.equipped || {}).forEach(itemId => {
    const item = character.items.find(i => i.id === itemId);
    if (item && item.modifiers) {
      item.modifiers.filter(m => m.attribute === "cs").forEach(m => {
        modifiers.push({
          itemId: item.id,
          name: item.name,
          attribute: "cs",
          value: m.value,
          enabled: true,
          source: "equipment",
        });
      });
    }
  });

  // Calculate player's effective CS for default enemy values
  const baseCS = character.attributes.cs.base;
  const modifierCS = modifiers
    .filter(m => m.enabled && m.attribute === "cs")
    .reduce((sum, m) => sum + m.value, 0);
  const effectiveCS = baseCS + modifierCS;
  const playerEP = character.attributes.ep.current;

  return {
    status: "setup",
    enemy: {
      name: `Enemy at §${character.pageRef}`,
      cs: effectiveCS,
      ep: playerEP,
      maxEp: playerEP,
    },
    playerStartEp: character.attributes.ep.current,
    playerCurrentEp: character.attributes.ep.current,
    modifiers,
    csOverride: null,
    ratioOverride: null,
    consumedPotions: [],
    rounds: [],
    currentPlayerDoubleDamage: false,
    currentEnemyDoubleDamage: false,
    startPage: character.pageRef,
  };
}
