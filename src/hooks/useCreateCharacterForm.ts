import { useState, useCallback, useMemo } from "react";
import { createCharacter } from "@/char";
import type { Character } from "@/char";
import { validateManualCharacterValues } from "@/lib/combat-utils";

interface FormState {
  name: string;
  bookVol: number;
  rolls: { cs: number | null; ep: number | null };
  manualValues: { cs: string; ep: string };
}

const DEFAULT_FORM_STATE: FormState = {
  name: "Lone Cat",
  bookVol: 1,
  rolls: { cs: null, ep: null },
  manualValues: { cs: "15", ep: "25" },
};

export function useCreateCharacterForm() {
  const [chickenMode, setChickenMode] = useState(false);
  const [activeTab, setActiveTab] = useState<"roll" | "manual">("roll");
  const [form, setForm] = useState<FormState>(DEFAULT_FORM_STATE);

  const setName = useCallback((name: string) => {
    setForm(prev => ({ ...prev, name }));
  }, []);

  const setBookVol = useCallback((bookVol: number) => {
    setForm(prev => ({ ...prev, bookVol }));
  }, []);

  const rollCS = useCallback((cs: number) => {
    setForm(prev => ({ ...prev, rolls: { ...prev.rolls, cs } }));
  }, []);

  const rollEP = useCallback((ep: number) => {
    setForm(prev => ({ ...prev, rolls: { ...prev.rolls, ep } }));
  }, []);

  const toggleChickenMode = useCallback(() => {
    setChickenMode(prev => !prev);
  }, []);

  const setManualCS = useCallback((cs: string) => {
    setForm(prev => ({ ...prev, manualValues: { ...prev.manualValues, cs } }));
  }, []);

  const setManualEP = useCallback((ep: string) => {
    setForm(prev => ({ ...prev, manualValues: { ...prev.manualValues, ep } }));
  }, []);

  // Validation
  const bothRolled = form.rolls.cs !== null && form.rolls.ep !== null;
  const manualValidation = useMemo(
    () => validateManualCharacterValues(form.manualValues.cs, form.manualValues.ep),
    [form.manualValues.cs, form.manualValues.ep]
  );

  const isValid = useMemo(() => {
    if (form.name.trim() === "") return false;
    if (activeTab === "roll") {
      return bothRolled;
    } else {
      return manualValidation.isValid;
    }
  }, [form.name, activeTab, bothRolled, manualValidation.isValid]);

  const validationErrors = useMemo(() => {
    const errors: string[] = [];
    
    if (form.name.trim() === "") {
      errors.push("Name is required");
    }
    
    if (activeTab === "manual") {
      errors.push(...manualValidation.errors);
    } else if (!bothRolled) {
      if (form.rolls.cs === null) errors.push("Roll Combat Skill");
      if (form.rolls.ep === null) errors.push("Roll Endurance");
    }
    
    return errors;
  }, [form.name, activeTab, bothRolled, manualValidation.errors, form.rolls]);

  const createNewCharacter = useCallback((): Character => {
    const book = { series: "lw" as const, vol: form.bookVol };
    
    if (activeTab === "roll") {
      return createCharacter(form.name, book, {
        rolls: { cs: form.rolls.cs!, ep: form.rolls.ep! },
      });
    } else {
      return createCharacter(form.name, book, {
        values: {
          cs: parseInt(form.manualValues.cs),
          ep: parseInt(form.manualValues.ep),
        },
      });
    }
  }, [form, activeTab]);

  const reset = useCallback(() => {
    setForm(DEFAULT_FORM_STATE);
    setActiveTab("roll");
    setChickenMode(false);
  }, []);

  return {
    // Form state
    form,
    activeTab,
    chickenMode,
    // Setters
    setName,
    setBookVol,
    setActiveTab,
    rollCS,
    rollEP,
    toggleChickenMode,
    setManualCS,
    setManualEP,
    // Validation
    isValid,
    validationErrors,
    bothRolled,
    // Actions
    createCharacter: createNewCharacter,
    reset,
  };
}
