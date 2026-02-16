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
import { getActiveLoreCircles, getLoreCircleBonuses } from "@/systems/lone-wolf/lore-circles";

const LORE_CIRCLE_MODIFIER_NAME: Record<string, string> = {
  fire: "Circle of Fire",
  light: "Circle of Light",
  solaris: "Circle of Solaris",
  spirit: "Circle of the Spirit",
};

/**
 * Hook to calculate and provide all character modifier information
 */
export function useCharacterModifiers(character: Character) {
  const loreBonuses = useMemo(() => getLoreCircleBonuses(character), [character.book.vol, character.skills]);
  const activeLoreCircles = useMemo(() => getActiveLoreCircles(character), [character.book.vol, character.skills]);
  const weaponmasteryBonus = character.skills.includes("weaponmastery") ? 3 : 0;

  const csModifier = useMemo(() => {
    return calculateAttributeModifier(character, "cs") + loreBonuses.cs + weaponmasteryBonus;
  }, [character.equippedWeapon, character.equipped, character.items, loreBonuses.cs, weaponmasteryBonus]);

  const epModifier = useMemo(() => {
    return calculateAttributeModifier(character, "ep") + loreBonuses.ep;
  }, [character.equippedWeapon, character.equipped, character.items, loreBonuses.ep]);

  const effectiveCS = useMemo(() => {
    return calculateEffectiveCs(character) + loreBonuses.cs + weaponmasteryBonus;
  }, [character.attributes.cs.base, csModifier, loreBonuses.cs, weaponmasteryBonus]);

  const effectiveMaxEP = useMemo(() => {
    return calculateEffectiveMaxEp(character) + loreBonuses.ep;
  }, [character.attributes.ep.base, epModifier, loreBonuses.ep]);

  const epPercentage = useMemo(
    () => calculateEpPercentage(character),
    [character.attributes.ep.current, effectiveMaxEP]
  );

  const getModifiersFor = useMemo(
    () => (attribute: "cs" | "ep" | "rn"): ItemModifier[] => {
      const modifiers = getEquippedModifiers(character, attribute);
      if (attribute === "cs") {
        activeLoreCircles
          .filter(circle => circle.csBonus > 0)
          .forEach(circle => modifiers.push({ itemName: LORE_CIRCLE_MODIFIER_NAME[circle.id] ?? circle.id, value: circle.csBonus }));
      }
      if (attribute === "cs" && weaponmasteryBonus > 0) {
        modifiers.push({ itemName: "Weaponmastery", value: weaponmasteryBonus });
      }
      if (attribute === "ep") {
        activeLoreCircles
          .filter(circle => circle.epBonus > 0)
          .forEach(circle => modifiers.push({ itemName: LORE_CIRCLE_MODIFIER_NAME[circle.id] ?? circle.id, value: circle.epBonus }));
      }
      return modifiers;
    },
    [character.equippedWeapon, character.equipped, character.items, activeLoreCircles, weaponmasteryBonus]
  );

  return {
    csModifier,
    epModifier,
    effectiveCS,
    effectiveMaxEP,
    epPercentage,
    getModifiersFor,
    activeLoreCircles,
    loreBonuses,
  };
}
