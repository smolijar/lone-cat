import { useMemo } from "react";
import type { Character } from "@/char";
import {
  calculateAttributeModifier,
  getEquippedModifiers,
  calculateEffectiveMaxEp,
  calculateEffectiveCs,
  calculateEpPercentage,
  type ItemModifier,
} from "@/lib/character-utils";

/**
 * Hook to calculate and provide all character modifier information
 */
export function useCharacterModifiers(character: Character) {
  const csModifier = useMemo(
    () => calculateAttributeModifier(character, "cs"),
    [character.equippedWeapon, character.equipped, character.items]
  );

  const epModifier = useMemo(
    () => calculateAttributeModifier(character, "ep"),
    [character.equippedWeapon, character.equipped, character.items]
  );

  const effectiveCS = useMemo(
    () => calculateEffectiveCs(character),
    [character.attributes.cs.base, csModifier]
  );

  const effectiveMaxEP = useMemo(
    () => calculateEffectiveMaxEp(character),
    [character.attributes.ep.base, epModifier]
  );

  const epPercentage = useMemo(
    () => calculateEpPercentage(character),
    [character.attributes.ep.current, effectiveMaxEP]
  );

  const getModifiersFor = useMemo(
    () => (attribute: "cs" | "ep" | "rn"): ItemModifier[] => {
      return getEquippedModifiers(character, attribute);
    },
    [character.equippedWeapon, character.equipped, character.items]
  );

  return {
    csModifier,
    epModifier,
    effectiveCS,
    effectiveMaxEP,
    epPercentage,
    getModifiersFor,
  };
}
