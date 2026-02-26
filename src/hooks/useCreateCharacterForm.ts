import { useState, useCallback, useMemo } from "react";
import type { Character, Book, SkillDetail } from "@/char";
import { validateManualCharacterValues } from "@/lib/combat-utils";
import { GameSystemId, getSystem } from "@/systems";
import { createLoneWolfCharacter } from "@/systems/lone-wolf/character";
import { getAutoAcquiredSkillIds } from "@/systems/lone-wolf";
import { getDisciplineLimit, getMaxLevelForBook } from "@/systems/lone-wolf/progression";
import { useI18n } from "@/i18n";

interface FormState {
  name: string;
  systemId: GameSystemId;
  bookId: string;
  rolls: { cs: number | null; ep: number | null };
  manualValues: { cs: string; ep: string };
  selectedSkillIds: string[];
  skillDetails: Record<string, SkillDetail>;
}

const DEFAULT_FORM_STATE: FormState = {
  name: "Lone Cat",
  systemId: GameSystemId.LoneWolf,
  bookId: "lw01",
  rolls: { cs: null, ep: null },
  manualValues: { cs: "15", ep: "25" },
  selectedSkillIds: [],
  skillDetails: {},
};

function getBook(systemId: GameSystemId, bookId: string, locale: "en" | "cs") {
  const system = getSystem(systemId);
  return system.getBooks(locale).find(book => book.id === bookId);
}

function getAvailableSkillIds(systemId: GameSystemId, bookId: string, locale: "en" | "cs", level: number): string[] {
  const system = getSystem(systemId);
  const book = getBook(systemId, bookId, locale);
  if (!book) return [];
  return system.availableSkills(book, level, locale).map(skill => skill.id);
}

function clampAndPruneSelection(
  selectedSkillIds: string[],
  skillDetails: Record<string, SkillDetail>,
  availableSkillIds: string[],
  disciplineLimit: number,
) {
  const availableSet = new Set(availableSkillIds);
  const clamped = selectedSkillIds.filter(id => availableSet.has(id)).slice(0, disciplineLimit);
  const details: Record<string, SkillDetail> = {};

  for (const id of clamped) {
    if (skillDetails[id]) {
      details[id] = skillDetails[id];
    }
  }

  return { selectedSkillIds: clamped, skillDetails: details };
}

function mergeWithAutoAcquiredSkills(
  systemId: GameSystemId,
  bookVol: number,
  selectedSkillIds: string[],
  skillDetails: Record<string, SkillDetail>,
  availableSkillIds: string[],
  disciplineLimit: number,
) {
  const availableSet = new Set(availableSkillIds);
  const autoSkillIds =
    systemId === GameSystemId.LoneWolf
      ? getAutoAcquiredSkillIds(bookVol).filter(id => availableSet.has(id))
      : [];
  const autoSet = new Set(autoSkillIds);
  const maxManualCount = Math.max(0, disciplineLimit - autoSkillIds.length);
  const manualSkillIds = selectedSkillIds
    .filter(id => availableSet.has(id) && !autoSet.has(id))
    .slice(0, maxManualCount);
  const nextSelected = [...autoSkillIds, ...manualSkillIds];

  const nextDetails: Record<string, SkillDetail> = {};
  for (const id of nextSelected) {
    if (skillDetails[id]) {
      nextDetails[id] = skillDetails[id];
    }
  }

  return {
    selectedSkillIds: nextSelected,
    skillDetails: nextDetails,
  };
}

export function useCreateCharacterForm() {
  const { locale } = useI18n();
  const [step, setStep] = useState<1 | 2>(1);
  const [chickenMode, setChickenMode] = useState(false);
  const [activeTab, setActiveTab] = useState<"roll" | "manual">("roll");
  const [form, setForm] = useState<FormState>(DEFAULT_FORM_STATE);

  const book = useMemo(() => getBook(form.systemId, form.bookId, locale), [form.systemId, form.bookId, locale]);
  const level = useMemo(() => (book ? getMaxLevelForBook(book.vol) : 0), [book]);

  const availableSkills = useMemo(() => {
    const system = getSystem(form.systemId);
    if (!book) return [];
    return system.availableSkills(book, level, locale);
  }, [form.systemId, book, level, locale]);

  const disciplineLimit = useMemo(
    () => getDisciplineLimit(book?.vol ?? 1, level, availableSkills.length),
    [book?.vol, level, availableSkills.length],
  );

  const lockedSkillIds = useMemo(() => {
    if (!book || form.systemId !== GameSystemId.LoneWolf) return [];
    const availableIds = new Set(availableSkills.map(skill => skill.id));
    return getAutoAcquiredSkillIds(book.vol).filter(id => availableIds.has(id));
  }, [book, form.systemId, availableSkills]);

  const setName = useCallback((name: string) => {
    setForm(prev => ({ ...prev, name }));
  }, []);

  const setSystemId = useCallback((systemId: GameSystemId) => {
    setForm(prev => {
      const nextBook = getBook(systemId, prev.bookId, "en") ?? getSystem(systemId).getBooks("en")[0];
      if (!nextBook) return { ...prev, systemId };

      const nextLevel = getMaxLevelForBook(nextBook.vol);
      const availableIds = getAvailableSkillIds(systemId, nextBook.id, "en", nextLevel);
      const limit = getDisciplineLimit(nextBook.vol, nextLevel, availableIds.length);
      const pruned = clampAndPruneSelection(prev.selectedSkillIds, prev.skillDetails, availableIds, limit);
      const merged = mergeWithAutoAcquiredSkills(
        systemId,
        nextBook.vol,
        pruned.selectedSkillIds,
        pruned.skillDetails,
        availableIds,
        limit,
      );

      return {
        ...prev,
        systemId,
        bookId: nextBook.id,
        selectedSkillIds: merged.selectedSkillIds,
        skillDetails: merged.skillDetails,
      };
    });
  }, []);

  const setBookId = useCallback((bookId: string) => {
    setForm(prev => {
      const nextBook = getBook(prev.systemId, bookId, "en");
      if (!nextBook) return prev;

      const nextLevel = getMaxLevelForBook(nextBook.vol);
      const availableIds = getAvailableSkillIds(prev.systemId, bookId, "en", nextLevel);
      const limit = getDisciplineLimit(nextBook.vol, nextLevel, availableIds.length);
      const pruned = clampAndPruneSelection(prev.selectedSkillIds, prev.skillDetails, availableIds, limit);
      const merged = mergeWithAutoAcquiredSkills(
        prev.systemId,
        nextBook.vol,
        pruned.selectedSkillIds,
        pruned.skillDetails,
        availableIds,
        limit,
      );

      return {
        ...prev,
        bookId,
        selectedSkillIds: merged.selectedSkillIds,
        skillDetails: merged.skillDetails,
      };
    });
  }, []);

  const addSkill = useCallback((skillId: string) => {
    setForm(prev => {
      if (prev.selectedSkillIds.includes(skillId)) return prev;
      if (prev.selectedSkillIds.length >= disciplineLimit) return prev;

      return {
        ...prev,
        selectedSkillIds: [...prev.selectedSkillIds, skillId],
      };
    });
  }, [disciplineLimit]);

  const removeSkill = useCallback((skillId: string) => {
    setForm(prev => {
      const nextSelected = prev.selectedSkillIds.filter(id => id !== skillId);
      const { [skillId]: _drop, ...nextDetails } = prev.skillDetails;
      return {
        ...prev,
        selectedSkillIds: nextSelected,
        skillDetails: nextDetails,
      };
    });
  }, []);

  const setSkillDetail = useCallback((skillId: string, detail: SkillDetail) => {
    setForm(prev => ({
      ...prev,
      skillDetails: {
        ...prev.skillDetails,
        [skillId]: detail,
      },
    }));
  }, []);

  const nextStep = useCallback(() => {
    if (step === 1 && form.name.trim() !== "") {
      setStep(2);
    }
  }, [step, form.name]);

  const prevStep = useCallback(() => {
    if (step === 2) {
      setStep(1);
    }
  }, [step]);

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

  const bothRolled = form.rolls.cs !== null && form.rolls.ep !== null;
  const manualValidation = useMemo(
    () => validateManualCharacterValues(form.manualValues.cs, form.manualValues.ep),
    [form.manualValues.cs, form.manualValues.ep],
  );

  const step1Valid = useMemo(() => form.name.trim() !== "", [form.name]);

  const skillSelectionValid = useMemo(() => {
    const system = getSystem(form.systemId);
    if (!system.features.hasSkills) return true;
    if (disciplineLimit === 0) return true;
    return form.selectedSkillIds.length > 0 && form.selectedSkillIds.length <= disciplineLimit;
  }, [form.systemId, form.selectedSkillIds.length, disciplineLimit]);

  const step2Valid = useMemo(() => {
    if (!skillSelectionValid) return false;
    return activeTab === "roll" ? bothRolled : manualValidation.isValid;
  }, [activeTab, bothRolled, manualValidation.isValid, skillSelectionValid]);

  const isValid = useMemo(() => step1Valid && step2Valid, [step1Valid, step2Valid]);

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

    if (!skillSelectionValid) {
      errors.push("Select disciplines within the limit");
    }

    return errors;
  }, [form.name, activeTab, bothRolled, manualValidation.errors, form.rolls, skillSelectionValid]);

  const createNewCharacter = useCallback((): Character => {
    const system = getSystem(form.systemId);
    const books = system.getBooks("en");
    const bookDef = books.find(b => b.id === form.bookId);

    if (!bookDef) {
      throw new Error(`Book not found: ${form.bookId}`);
    }

    const bookForCharacter: Book = {
      id: bookDef.id,
      name: bookDef.name,
      vol: bookDef.vol,
    };

    const payload = {
      skills: form.selectedSkillIds,
      skillDetails: form.skillDetails,
      level,
    };

    if (activeTab === "roll") {
      return createLoneWolfCharacter(form.name, bookForCharacter, {
        rolls: { cs: form.rolls.cs!, ep: form.rolls.ep! },
        ...payload,
      });
    }

    return createLoneWolfCharacter(form.name, bookForCharacter, {
      values: {
        cs: parseInt(form.manualValues.cs, 10),
        ep: parseInt(form.manualValues.ep, 10),
      },
      ...payload,
    });
  }, [form, activeTab, level]);

  const reset = useCallback(() => {
    setForm(DEFAULT_FORM_STATE);
    setActiveTab("roll");
    setChickenMode(false);
    setStep(1);
  }, []);

  return {
    form,
    step,
    activeTab,
    chickenMode,
    level,
    disciplineLimit,
    setName,
    setSystemId,
    setBookId,
    setActiveTab,
    rollCS,
    rollEP,
    toggleChickenMode,
    setManualCS,
    setManualEP,
    addSkill,
    removeSkill,
    setSkillDetail,
    isValid,
    step1Valid,
    step2Valid,
    validationErrors,
    bothRolled,
    availableSkills,
    lockedSkillIds,
    nextStep,
    prevStep,
    createCharacter: createNewCharacter,
    reset,
  };
}
