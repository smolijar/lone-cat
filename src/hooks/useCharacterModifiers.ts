import { useMemo } from "react";
import type { Character } from "@/char";
import {
  calculateAttributeModifier,
  getEquippedModifiers,
  calculateEffectiveMaxEp,
  calculateEffectiveCs,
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
  const equippedWeaponType = useMemo(() => {
    if (!character.equippedWeapon) return null;
    return character.items.find(item => item.id === character.equippedWeapon)?.weaponType ?? null;
  }, [character.equippedWeapon, character.items]);

  const weaponskillBonus = useMemo(() => {
    if (!character.skills.includes("weaponskill") || !equippedWeaponType) return 0;
    const skillWeaponType = character.skillDetails.weaponskill?.weaponType;
    return skillWeaponType === equippedWeaponType ? 2 : 0;
  }, [character.skills, character.skillDetails.weaponskill, equippedWeaponType]);

  const weaponmasteryBonus = useMemo(() => {
    if (!character.skills.includes("weaponmastery") || !equippedWeaponType) return 0;
    const masteredWeaponTypes = character.skillDetails.weaponmastery?.weaponTypes ?? [];
    return masteredWeaponTypes.includes(equippedWeaponType) ? 3 : 0;
  }, [character.skills, character.skillDetails.weaponmastery, equippedWeaponType]);

  const csModifier = useMemo(() => {
    return calculateAttributeModifier(character, "cs") + loreBonuses.cs + weaponmasteryBonus + weaponskillBonus;
  }, [character.equippedWeapon, character.equipped, character.items, loreBonuses.cs, weaponmasteryBonus, weaponskillBonus]);

  const epModifier = useMemo(() => {
    return calculateAttributeModifier(character, "ep") + loreBonuses.ep;
  }, [character.equippedWeapon, character.equipped, character.items, loreBonuses.ep]);

  const effectiveCS = useMemo(() => {
    return calculateEffectiveCs(character) + loreBonuses.cs + weaponmasteryBonus + weaponskillBonus;
  }, [character.attributes.cs.base, csModifier, loreBonuses.cs, weaponmasteryBonus, weaponskillBonus]);

  const effectiveMaxEP = useMemo(() => {
    return calculateEffectiveMaxEp(character) + loreBonuses.ep;
  }, [character.attributes.ep.base, epModifier, loreBonuses.ep]);

  const epPercentage = useMemo(() => {
    if (effectiveMaxEP <= 0) return 0;
    return Math.round((character.attributes.ep.current / effectiveMaxEP) * 100);
  }, [character.attributes.ep.current, effectiveMaxEP]);

  const getModifiersFor = useMemo(
    () => (attribute: "cs" | "ep" | "rn"): ItemModifier[] => {
      const modifiers = getEquippedModifiers(character, attribute);
      if (attribute === "cs") {
        activeLoreCircles
          .filter(circle => circle.csBonus > 0)
          .forEach(circle => modifiers.push({ itemName: LORE_CIRCLE_MODIFIER_NAME[circle.id] ?? circle.id, value: circle.csBonus }));
      }
      if (attribute === "cs" && weaponskillBonus > 0) {
        modifiers.push({ itemName: "Weaponskill", value: weaponskillBonus });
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
    [character.equippedWeapon, character.equipped, character.items, activeLoreCircles, weaponmasteryBonus, weaponskillBonus]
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
