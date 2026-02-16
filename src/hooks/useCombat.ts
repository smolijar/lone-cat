import { useState, useCallback, useMemo } from "react";
import type { Character, CompletedCombat } from "@/char";
import type { CombatState, CombatModifier, CombatRound, ConsumedPotion } from "@/types/combat";
import { getCombatResult } from "@/systems/lone-wolf/combat-table";
import {
  calculateCombatRatio,
  getInitialCombatModifiers,
  createDefaultEnemy,
  determineCombatStatus,
} from "@/lib/combat-utils";

function createInitialState(character: Character): CombatState {
  const modifiers = getInitialCombatModifiers(character);
  const enemy = createDefaultEnemy(character, modifiers);

  return {
    status: "setup",
    enemy,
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

export function useCombat(character: Character) {
  const [state, setState] = useState<CombatState>(() => createInitialState(character));

  const updateState = useCallback((updates: Partial<CombatState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  // Calculate combat ratio
  const combatRatioCalc = useMemo(() => {
    return calculateCombatRatio(
      character.attributes.cs.base,
      state.modifiers,
      state.enemy.cs,
      state.csOverride,
      state.ratioOverride
    );
  }, [
    character.attributes.cs.base,
    state.modifiers,
    state.enemy.cs,
    state.csOverride,
    state.ratioOverride,
  ]);

  // Calculate damage preview for current roll
  const calculateDamagePreview = useCallback((diceRoll: number) => {
    const result = getCombatResult(combatRatioCalc.finalRatio, diceRoll);
    const enemyDamage = state.currentPlayerDoubleDamage
      ? result.enemyDamage * 2
      : result.enemyDamage;
    const playerDamage = state.currentEnemyDoubleDamage
      ? result.playerDamage * 2
      : result.playerDamage;
    return { enemyDamage, playerDamage };
  }, [combatRatioCalc.finalRatio, state.currentPlayerDoubleDamage, state.currentEnemyDoubleDamage]);

  const beginCombat = useCallback(() => {
    updateState({ status: "active" });
  }, [updateState]);

  const consumePotion = useCallback((itemId: string) => {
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
  }, [character.items, state.modifiers, state.consumedPotions, updateState]);

  const handleRoll = useCallback((diceRoll: number) => {
    // Get combat result from table
    const result = getCombatResult(combatRatioCalc.finalRatio, diceRoll);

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
      combatRatio: combatRatioCalc.finalRatio,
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
    const newStatus = determineCombatStatus(newEnemyEp, newPlayerEp);

    updateState({
      rounds: [...state.rounds, round],
      enemy: { ...state.enemy, ep: newEnemyEp },
      playerCurrentEp: newPlayerEp,
      status: newStatus,
    });
  }, [
    combatRatioCalc.finalRatio,
    state.currentPlayerDoubleDamage,
    state.currentEnemyDoubleDamage,
    state.rounds,
    state.enemy,
    state.playerCurrentEp,
    updateState,
  ]);

  const handleFlee = useCallback(() => {
    updateState({ status: "fled" });
  }, [updateState]);

  const toggleModifier = useCallback((itemId: string) => {
    const updatedModifiers = state.modifiers.map(m =>
      m.itemId === itemId && m.source !== "potion" ? { ...m, enabled: !m.enabled } : m
    );
    updateState({ modifiers: updatedModifiers });
  }, [state.modifiers, updateState]);

  const setRatioOverride = useCallback((ratio: number | null) => {
    updateState({ ratioOverride: ratio });
  }, [updateState]);

  const clearRatioOverride = useCallback(() => {
    updateState({ ratioOverride: null });
  }, [updateState]);

  const toggleDoubleDamage = useCallback((
    type: "player" | "enemy",
    enabled: boolean
  ) => {
    if (type === "player") {
      updateState({ currentPlayerDoubleDamage: enabled });
    } else {
      updateState({ currentEnemyDoubleDamage: enabled });
    }
  }, [updateState]);

  const updateEnemy = useCallback((updates: Partial<CombatState["enemy"]>) => {
    updateState({ enemy: { ...state.enemy, ...updates } });
  }, [state.enemy, updateState]);

  const applyResults = useCallback((): CompletedCombat => {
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

    return completedCombat;
  }, [
    state.startPage,
    state.enemy,
    state.playerStartEp,
    state.playerCurrentEp,
    state.status,
    state.rounds,
    state.consumedPotions,
    character.items,
  ]);

  return {
    state,
    // Computed values
    combatRatio: combatRatioCalc,
    calculateDamagePreview,
    // Actions
    updateState,
    beginCombat,
    handleRoll,
    handleFlee,
    consumePotion,
    toggleModifier,
    setRatioOverride,
    clearRatioOverride,
    toggleDoubleDamage,
    updateEnemy,
    // Results
    applyResults,
  };
}
