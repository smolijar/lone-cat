import type { Character, CompletedCombat } from "@/char";
import { useI18n } from "@/i18n";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dice6, Settings, Skull, Swords, Backpack, Brain } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { D10 } from "@/components/D10";
import { AttributeBox } from "./AttributeBox";
import { AttributeEditDialog } from "./AttributeEditDialog";
import { CharacterEditDialog } from "./CharacterEditDialog";
import { CharacterSettings } from "./CharacterSettings";
import { DisciplinesEditor } from "./DisciplinesEditor";
import { ItemEditDialog } from "./ItemEditDialog";
import { ItemList } from "./ItemList";
import { SkillEditDialog } from "./SkillEditDialog";
import { CombatPanel, CombatLog } from "@/components/combat";
import { useCharacterModifiers, useItemCatalogue, useItemManagement, useUndoableAction } from "@/hooks";
import { getSystem } from "@/systems";
import { getDisciplineLimit, getMaxLevelForBook } from "@/systems/lone-wolf/progression";
import { loreCircles } from "@/systems/lone-wolf/lore-circles";

interface CharacterDetailProps {
  character: Character;
  allCharacters: Character[];
  onUpdate: (updates: Partial<Character>) => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

type EditingAttribute = "cs" | "ep" | null;

export function CharacterDetail({ character, allCharacters, onUpdate }: CharacterDetailProps) {
  const { t, bookName, locale } = useI18n();
  const [editingAttribute, setEditingAttribute] = useState<EditingAttribute>(null);
  const [editingCharacter, setEditingCharacter] = useState(false);
  const [inCombat, setInCombat] = useState(false);
  const [activeTab, setActiveTab] = useState<"inventory" | "disciplines" | "combat">("inventory");
  const [scrollToItemId, setScrollToItemId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [showDiceDialog, setShowDiceDialog] = useState(false);
  const [diceValue, setDiceValue] = useState<number | undefined>(undefined);
  const [diceHistory, setDiceHistory] = useState<number[]>([]);
  const [showDeathLogDialog, setShowDeathLogDialog] = useState(false);
  const [deathType, setDeathType] = useState<"combat" | "other">("combat");
  const [deathNote, setDeathNote] = useState("");
  const [deathPageRef, setDeathPageRef] = useState(character.pageRef);
  const autoDeathLoggedRef = useRef(false);
  const system = getSystem(character.system);
  const maxLevelForBook = getMaxLevelForBook(character.book.vol);
  const clampedLevel = Math.max(0, Math.min(maxLevelForBook, Math.floor(character.level ?? maxLevelForBook)));
  const availableSkills = system.availableSkills(character.book, clampedLevel, locale);
  const disciplineLimit = getDisciplineLimit(character.book.vol, clampedLevel, availableSkills.length);
  const availableSkillIds = new Set(availableSkills.map(skill => skill.id));
  const selectedUnavailableSkills = character.skills.filter(skillId => !availableSkillIds.has(skillId));
  const hasHealingDiscipline = character.skills.includes("healing");
  const hasCuringDiscipline = character.skills.includes("curing");
  const healingDetail = character.skillDetails.healing;
  const curingDetail = character.skillDetails.curing;
  const healingCapEnabled = healingDetail?.healingCapEnabled ?? false;
  const healingCharges = healingDetail?.healingCharges ?? { current: 3, max: 3 };
  const curingCapEnabled = curingDetail?.curingCapEnabled ?? false;
  const curingCharges = curingDetail?.curingCharges ?? { current: 3, max: 3 };
  const specialCapacity = character.specialCapacity ?? system.inventoryConfig.maxSpecialItems;
  const itemCatalogue = useItemCatalogue(allCharacters);
  const undo = useUndoableAction();

  // Use custom hooks
  const { csModifier, effectiveMaxEP, epPercentage, getModifiersFor } = useCharacterModifiers(character);
  const editingSkill = availableSkills.find(skill => skill.id === editingSkillId) ?? null;
  
  const itemManagement = useItemManagement({
    character,
    onUpdate,
    getCapacity: (listType) => {
      if (listType === "weapons") return system.inventoryConfig.maxWeapons;
      if (listType === "backpack") return system.inventoryConfig.backpackCapacity;
      if (listType === "special") return specialCapacity;
      return null;
    },
    onCatalogueAdd: (itemData) => itemCatalogue.addItem(character.system, itemData),
    onItemAdded: (itemId) => {
      setScrollToItemId(itemId);
      window.setTimeout(() => setScrollToItemId(null), 1000);
    },
    onUndoableAction: undo.runAction,
    undoMessages: {
      delete: t("itemDeleted"),
      use: t("itemUsed"),
      duplicate: t("itemDuplicated"),
    },
  });

  const handleSaveCs = (base: number) => {
    onUpdate({
      attributes: {
        ...character.attributes,
        cs: { base },
      },
    });
  };

  const handleSaveEp = (base: number, current?: number) => {
    onUpdate({
      attributes: {
        ...character.attributes,
        ep: { base, current: current ?? character.attributes.ep.current },
      },
    });
  };

  const handleSaveCharacter = (name: string, bookId: string, level: number) => {
    const books = system.getBooks("en");
    const selectedBook = books.find(book => book.id === bookId);
    if (!selectedBook) return;

    const maxLevel = getMaxLevelForBook(selectedBook.vol);
    const nextLevel = Math.max(0, Math.min(maxLevel, Math.floor(level)));
    const nextAvailableSkills = system.availableSkills(selectedBook, nextLevel, locale);
    const nextLimit = getDisciplineLimit(selectedBook.vol, nextLevel, nextAvailableSkills.length);
    const nextAvailableIds = new Set(nextAvailableSkills.map(skill => skill.id));
    const nextSkills = character.skills.filter(id => nextAvailableIds.has(id)).slice(0, nextLimit);

    const nextSkillDetails: Character["skillDetails"] = {};
    for (const id of nextSkills) {
      if (character.skillDetails[id]) {
        nextSkillDetails[id] = character.skillDetails[id];
      }
    }

    onUpdate({
      name,
      book: {
        id: selectedBook.id,
        name: selectedBook.name,
        vol: selectedBook.vol,
      },
      level: nextLevel,
      skills: nextSkills,
      skillDetails: nextSkillDetails,
    });
  };

  const handlePageRefChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value) || 1;
    onUpdate({ pageRef: Math.max(1, val) });
  };

  const handleTogglePin = (itemId: string) => {
    const set = new Set(pinnedItems);
    if (set.has(itemId)) {
      set.delete(itemId);
    } else {
      set.add(itemId);
    }
    onUpdate({ pinnedItems: Array.from(set) });
  };

  const handleExportCatalogue = () => {
    const data = itemCatalogue.exportCatalogue(character.system);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lone-cat-${character.system}-catalogue.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCatalogue = async (file: File) => {
    const text = await file.text();
    itemCatalogue.importCatalogue(character.system, text);
  };

  // Get items by category, maintaining inventory order
  const weaponItems = (character.inventory.weapons || [])
    .map(id => character.items.find(item => item.id === id))
    .filter((item): item is typeof character.items[number] => item !== undefined);
  const backpackItems = (character.inventory.backpack || [])
    .map(id => character.items.find(item => item.id === id))
    .filter((item): item is typeof character.items[number] => item !== undefined);
  const specialItems = (character.inventory.special || [])
    .map(id => character.items.find(item => item.id === id))
    .filter((item): item is typeof character.items[number] => item !== undefined);

  const pinnedItems = character.pinnedItems || [];

  // Combat handlers
  const handleStartCombat = () => {
    setInCombat(true);
    setActiveTab("combat");
  };

  const handleAddSkill = (skillId: string) => {
    if (character.skills.includes(skillId)) return;
    if (character.skills.length >= disciplineLimit) return;
    if (!availableSkillIds.has(skillId)) return;

    onUpdate({ skills: [...character.skills, skillId] });
  };

  const handleRemoveSkill = (skillId: string) => {
    const nextSkills = character.skills.filter(id => id !== skillId);
    const { [skillId]: _removed, ...nextSkillDetails } = character.skillDetails;
    onUpdate({ skills: nextSkills, skillDetails: nextSkillDetails });
  };

  const handleSetSkillDetail = (skillId: string, detail: Character["skillDetails"][string]) => {
    onUpdate({
      skillDetails: {
        ...character.skillDetails,
        [skillId]: detail,
      },
    });
  };

  const handleHealingCapEnabledChange = (enabled: boolean) => {
    const detail = character.skillDetails.healing ?? {};
    const charges = detail.healingCharges ?? { current: 3, max: 3 };

    handleSetSkillDetail("healing", {
      ...detail,
      healingCapEnabled: enabled,
      healingCharges: enabled ? charges : undefined,
    });
  };

  const handleHealingMaxUsesChange = (max: number) => {
    const detail = character.skillDetails.healing ?? {};
    const current = detail.healingCharges?.current ?? max;

    handleSetSkillDetail("healing", {
      ...detail,
      healingCapEnabled: true,
      healingCharges: {
        max,
        current: Math.min(current, max),
      },
    });
  };

  const handleCuringCapEnabledChange = (enabled: boolean) => {
    const detail = character.skillDetails.curing ?? {};
    const charges = detail.curingCharges ?? { current: 3, max: 3 };

    handleSetSkillDetail("curing", {
      ...detail,
      curingCapEnabled: enabled,
      curingCharges: enabled ? charges : undefined,
    });
  };

  const handleCuringMaxUsesChange = (max: number) => {
    const detail = character.skillDetails.curing ?? {};
    const current = detail.curingCharges?.current ?? max;

    handleSetSkillDetail("curing", {
      ...detail,
      curingCapEnabled: true,
      curingCharges: {
        max,
        current: Math.min(current, max),
      },
    });
  };

  const handleUseHealing = () => {
    if (!character.skills.includes("healing")) return;

    const healing = character.skillDetails.healing;
    const capEnabled = healing?.healingCapEnabled ?? false;
    const charges = healing?.healingCharges;

    if (capEnabled && (!charges || charges.current <= 0)) {
      return;
    }

    const restored = Math.min(effectiveMaxEP, character.attributes.ep.current + 1);
    const nextSkillDetails: Character["skillDetails"] = { ...character.skillDetails };

    if (capEnabled && charges) {
      nextSkillDetails.healing = {
        ...healing,
        healingCharges: {
          ...charges,
          current: Math.max(0, charges.current - 1),
        },
      };
    }

    onUpdate({
      attributes: {
        ...character.attributes,
        ep: {
          ...character.attributes.ep,
          current: restored,
        },
      },
      skillDetails: nextSkillDetails,
    });
  };

  const handleUseCuring = () => {
    if (!character.skills.includes("curing")) return;

    const curing = character.skillDetails.curing;
    const capEnabled = curing?.curingCapEnabled ?? false;
    const charges = curing?.curingCharges;

    if (capEnabled && (!charges || charges.current <= 0)) {
      return;
    }

    const restored = Math.min(effectiveMaxEP, character.attributes.ep.current + 1);
    const nextSkillDetails: Character["skillDetails"] = { ...character.skillDetails };

    if (capEnabled && charges) {
      nextSkillDetails.curing = {
        ...curing,
        curingCharges: {
          ...charges,
          current: Math.max(0, charges.current - 1),
        },
      };
    }

    onUpdate({
      attributes: {
        ...character.attributes,
        ep: {
          ...character.attributes.ep,
          current: restored,
        },
      },
      skillDetails: nextSkillDetails,
    });
  };

  const getLoreCircleLabel = (circleId: string) => {
    const labels = {
      fire: t("loreCircleFire"),
      light: t("loreCircleLight"),
      solaris: t("loreCircleSolaris"),
      spirit: t("loreCircleSpirit"),
    } as const;
    return labels[circleId as keyof typeof labels] ?? circleId;
  };

  const handleSaveSnapshot = () => {
    const snapshots = character.snapshots ?? [];
    const nextName = `${t("snapshot")} ${snapshots.length + 1}`;
    const snapshot = {
      id: crypto.randomUUID(),
      name: nextName,
      createdAt: Date.now(),
      state: {
        attributes: character.attributes,
        book: character.book,
        level: character.level,
        pageRef: character.pageRef,
        skills: character.skills,
        skillDetails: character.skillDetails,
        items: character.items,
        inventory: character.inventory,
        equipped: character.equipped,
        equippedWeapon: character.equippedWeapon,
        combatLog: character.combatLog,
        specialCapacity: character.specialCapacity,
        pinnedItems: character.pinnedItems,
      },
    };
    onUpdate({ snapshots: [snapshot, ...snapshots].slice(0, 12) });
  };

  const handleRestoreSnapshot = (snapshotId: string) => {
    const snapshot = (character.snapshots ?? []).find(entry => entry.id === snapshotId);
    if (!snapshot) return;
    onUpdate({ ...snapshot.state });
  };

  const handleDeleteSnapshot = (snapshotId: string) => {
    onUpdate({ snapshots: (character.snapshots ?? []).filter(entry => entry.id !== snapshotId) });
  };

  const openDeathLogDialog = () => {
    setDeathType("combat");
    setDeathNote("");
    setDeathPageRef(character.pageRef);
    setShowDeathLogDialog(true);
  };

  const handleCreateDeathLog = () => {
    const deathEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      pageRef: Math.max(1, Math.floor(deathPageRef || character.pageRef)),
      note: deathNote.trim(),
      type: deathType,
    };
    onUpdate({ deathLog: [deathEntry, ...(character.deathLog ?? [])] });
    setShowDeathLogDialog(false);
  };

  useEffect(() => {
    if (character.attributes.ep.current <= 0 && !autoDeathLoggedRef.current) {
      setDeathType("combat");
      setDeathNote("");
      setDeathPageRef(character.pageRef);
      setShowDeathLogDialog(true);
      autoDeathLoggedRef.current = true;
    }
    if (character.attributes.ep.current > 0) {
      autoDeathLoggedRef.current = false;
    }
  }, [character.attributes.ep.current, character.pageRef]);

  const handleCombatComplete = (finalEp: number, consumedItemIds: string[], completedCombat: CompletedCombat) => {
    // Update character EP and add combat to log
    onUpdate({
      attributes: {
        ...character.attributes,
        ep: { ...character.attributes.ep, current: finalEp },
      },
      // Remove consumed potions/items
      items: character.items.filter(item => !consumedItemIds.includes(item.id)),
      // Add completed combat to log
      combatLog: [...(character.combatLog || []), completedCombat],
    });
    setInCombat(false);
  };

  const handleCombatCancel = () => {
    setInCombat(false);
  };

  const handleDeleteCombat = (combatId: string) => {
    onUpdate({
      combatLog: (character.combatLog || []).filter(c => c.id !== combatId),
    });
  };

  const renderSkillIndicator = (skillId: string) => {
    const detail = character.skillDetails[skillId] ?? {};

    if (skillId === "weaponskill") {
      const weaponName = system.weaponTypes.find(type => type.id === detail.weaponType)?.name;
      return weaponName ?? t("selectWeaponType");
    }

    if (skillId === "weaponmastery") {
      const selected = detail.weaponTypes ?? [];
      if (selected.length === 0) return t("weaponmasteryNone");
      return t("weaponmasteryCount").replace("{count}", String(selected.length));
    }

    if (skillId === "healing") {
      if (!healingCapEnabled) return t("ready");
      return `${t("healingUsesLeft")}: ${healingCharges.current}/${healingCharges.max}`;
    }

    if (skillId === "curing") {
      if (!curingCapEnabled) return t("ready");
      return `${t("curingUsesLeft")}: ${curingCharges.current}/${curingCharges.max}`;
    }

    return null;
  };

  return (
    <div className="space-y-4 pb-8">
      <Card>
        <CardContent className="p-4 space-y-4">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
              onClick={() => setEditingCharacter(true)}
            >
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {getInitials(character.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-black truncate">{character.name}</h1>
                <p className="text-xs text-muted-foreground truncate">
                  #{character.book.vol} {bookName(character.book.vol)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
              <LanguageToggle />
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowDiceDialog(true)}>
                <Dice6 className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowSettings(true)}>
                <Settings className="w-4 h-4" />
              </Button>
              <span>{t("page")}</span>
              <Input
                type="number"
                min={1}
                value={character.pageRef}
                onChange={handlePageRefChange}
                className="w-14 h-7 text-xs text-center font-medium [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>
          </div>

          {/* Attributes */}
          <div className="grid grid-cols-2 gap-2">
            <AttributeBox
              label={t("combatSkillShort")}
              labelTooltip={t("combatSkill")}
              icon="ra-sword"
              value={character.attributes.cs.base}
              modifier={csModifier}
              onClick={() => setEditingAttribute("cs")}
            />
            <AttributeBox
              label={t("enduranceShort")}
              labelTooltip={t("endurance")}
              icon="ra-hearts"
              value={character.attributes.ep.current}
              maxValue={effectiveMaxEP}
              onClick={() => setEditingAttribute("ep")}
              colorBar={{ percentage: epPercentage }}
            />
          </div>
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={openDeathLogDialog}>
              <Skull className="h-3.5 w-3.5" />
              {t("logDeath")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "inventory" | "disciplines" | "combat")}>
        <TabsList className={`w-full grid ${system.features.hasSkills ? "grid-cols-3" : "grid-cols-2"}`}>
          <TabsTrigger value="inventory" className="gap-2">
            <Backpack className="w-4 h-4" />
            {t("inventory")}
          </TabsTrigger>
          {system.features.hasSkills && (
            <TabsTrigger value="disciplines" className="gap-2">
              <Brain className="w-4 h-4" />
              {t("disciplines")}
            </TabsTrigger>
          )}
          <TabsTrigger value="combat" className="gap-2">
            <Swords className="w-4 h-4" />
            {t("combat")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4 mt-4">
          <ItemList
            title={t("weapons")}
            items={weaponItems}
            equipped={character.equippedWeapon}
            capacity={system.inventoryConfig.maxWeapons}
            emptyStateTitle={t("emptyWeapons")}
            emptyStateHint={t("emptyHint")}
            addButtonLabel={t("addWeapon")}
            onAddItem={() => itemManagement.addItem("weapons")}
            onEditItem={itemManagement.editItem}
            onEquipItem={itemManagement.equipItem}
            onUnequipItem={itemManagement.unequipItem}
            onDeleteItem={itemManagement.deleteItem}
            onReorder={itemIds => itemManagement.reorderItems("weapons", itemIds)}
            pinnedItems={pinnedItems}
            onTogglePin={handleTogglePin}
            scrollToItemId={scrollToItemId}
          />
          <ItemList
            title={t("backpack")}
            items={backpackItems}
            capacity={system.inventoryConfig.backpackCapacity}
            emptyStateTitle={t("emptyBackpack")}
            emptyStateHint={t("emptyHint")}
            addButtonLabel={t("addBackpackItem")}
            onAddItem={() => itemManagement.addItem("backpack")}
            onEditItem={itemManagement.editItem}
            onUseItem={itemManagement.useItem}
            onDeleteItem={itemManagement.deleteItem}
            onReorder={itemIds => itemManagement.reorderItems("backpack", itemIds)}
            pinnedItems={pinnedItems}
            onTogglePin={handleTogglePin}
            scrollToItemId={scrollToItemId}
          />
          <ItemList
            title={t("specialItems")}
            items={specialItems}
            equipped={character.equippedWeapon}
            equippedSlots={character.equipped}
            capacity={specialCapacity}
            emptyStateTitle={t("emptySpecial")}
            emptyStateHint={t("emptyHint")}
            addButtonLabel={t("addSpecialItem")}
            onAddItem={() => itemManagement.addItem("special")}
            onEditItem={itemManagement.editItem}
            onEquipItem={itemManagement.equipItem}
            onUnequipItem={itemManagement.unequipItem}
            onUseItem={itemManagement.useItem}
            onDeleteItem={itemManagement.deleteItem}
            onReorder={itemIds => itemManagement.reorderItems("special", itemIds)}
            pinnedItems={pinnedItems}
            onTogglePin={handleTogglePin}
            scrollToItemId={scrollToItemId}
          />
        </TabsContent>

        {system.features.hasSkills && (
          <TabsContent value="disciplines" className="space-y-4 mt-4">
            {character.book.vol >= 6 && character.book.vol <= 12 && (
              <Card>
                <CardContent className="space-y-2 p-3">
                  <div className="text-sm font-medium">{t("loreCircles")}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {loreCircles.map(circle => {
                      const selected = circle.skillIds.filter(skillId => character.skills.includes(skillId)).length;
                      const total = circle.skillIds.length;
                      const progress = Math.round((selected / total) * 100);
                      const active = selected === total;
                      return (
                        <div key={circle.id} className="flex items-center gap-2 rounded-md border px-2 py-1.5">
                          <div
                            className="relative h-9 w-9 rounded-full"
                            style={{
                              background: `conic-gradient(hsl(var(--primary)) ${progress * 3.6}deg, hsl(var(--muted)) 0deg)`,
                            }}
                          >
                            <div className="absolute inset-[4px] rounded-full bg-card text-[10px] font-semibold flex items-center justify-center">
                              {selected}/{total}
                            </div>
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium">{getLoreCircleLabel(circle.id)}</div>
                            <div className="text-[10px] text-muted-foreground">
                              CS +{circle.csBonus} · EP +{circle.epBonus} {active ? `· ${t("active")}` : ""}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            <DisciplinesEditor
              availableSkills={availableSkills}
              selectedSkillIds={character.skills.filter(id => availableSkillIds.has(id))}
              disciplineLimit={disciplineLimit}
              onAddSkill={handleAddSkill}
              onRemoveSkill={handleRemoveSkill}
              onEditSkill={setEditingSkillId}
              renderSkillIndicator={renderSkillIndicator}
              renderSkillAction={(skillId) => {
                if (skillId === "healing") {
                  const blocked = character.attributes.ep.current >= effectiveMaxEP || (healingCapEnabled && healingCharges.current <= 0);
                  return (
                    <Button size="sm" className="h-7 px-2" variant="outline" onClick={handleUseHealing} disabled={blocked}>
                      {t("useHealing")}
                    </Button>
                  );
                }
                if (skillId === "curing") {
                  const blocked = character.attributes.ep.current >= effectiveMaxEP || (curingCapEnabled && curingCharges.current <= 0);
                  return (
                    <Button size="sm" className="h-7 px-2" variant="outline" onClick={handleUseCuring} disabled={blocked}>
                      {t("useCuring")}
                    </Button>
                  );
                }
                return null;
              }}
            />

            {character.skills.filter(id => availableSkillIds.has(id)).length > disciplineLimit && (
              <Card>
                <CardContent className="p-3 text-xs text-muted-foreground">
                  {t("disciplineLimitReached")}
                </CardContent>
              </Card>
            )}

            {selectedUnavailableSkills.length > 0 && (
              <Card>
                <CardContent className="p-3 text-xs text-muted-foreground">
                  {t("unavailableDisciplines")}: {selectedUnavailableSkills.join(", ")}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        )}

        <TabsContent value="combat" className="mt-4 space-y-4">
          {inCombat ? (
            <>
              <div className="px-3 py-2 rounded-md border bg-secondary text-xs font-medium">
                {t("combatBanner")}
              </div>
              <CombatPanel
                character={character}
                onComplete={handleCombatComplete}
                onCancel={handleCombatCancel}
              />
            </>
          ) : (
            <>
              <div className="text-xs text-muted-foreground">{t("combatTip")}</div>
              <Card>
                <CardContent className="p-4">
                  <Button 
                    onClick={handleStartCombat} 
                    className="w-full gap-2"
                    variant="outline"
                  >
                    <Swords className="w-4 h-4" />
                    {t("startCombat")}
                  </Button>
                </CardContent>
              </Card>
              
              <CombatLog 
                combatLog={character.combatLog || []} 
                onDeleteCombat={handleDeleteCombat}
              />

              {(character.deathLog ?? []).length > 0 && (
                <Card>
                  <CardContent className="space-y-2 p-3">
                    <div className="text-sm font-medium">{t("deathLog")}</div>
                    <div className="space-y-1">
                      {(character.deathLog ?? []).slice(0, 8).map(entry => (
                        <div key={entry.id} className="rounded-md border px-2 py-1 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium">{entry.type === "combat" ? t("deathTypeCombat") : t("deathTypeOther")}</span>
                            <span className="text-muted-foreground">§{entry.pageRef}</span>
                          </div>
                          {entry.note && <div className="text-muted-foreground">{entry.note}</div>}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>{t("settings")}</DialogTitle>
          </DialogHeader>
          <CharacterSettings
            specialCapacity={character.specialCapacity}
            defaultSpecialCapacity={system.inventoryConfig.maxSpecialItems}
            onSpecialCapacityChange={(value) => onUpdate({ specialCapacity: value })}
            onSpecialCapacityReset={() => onUpdate({ specialCapacity: undefined })}
            onExportCatalogue={handleExportCatalogue}
            onImportCatalogue={handleImportCatalogue}
            hasHealingDiscipline={hasHealingDiscipline}
            healingCapEnabled={healingCapEnabled}
            healingCharges={healingCharges}
            onHealingCapEnabledChange={handleHealingCapEnabledChange}
            onHealingMaxUsesChange={handleHealingMaxUsesChange}
            hasCuringDiscipline={hasCuringDiscipline}
            curingCapEnabled={curingCapEnabled}
            curingCharges={curingCharges}
            onCuringCapEnabledChange={handleCuringCapEnabledChange}
            onCuringMaxUsesChange={handleCuringMaxUsesChange}
            snapshots={(character.snapshots ?? []).map(snapshot => ({
              id: snapshot.id,
              name: snapshot.name,
              createdAt: snapshot.createdAt,
            }))}
            onSaveSnapshot={handleSaveSnapshot}
            onRestoreSnapshot={handleRestoreSnapshot}
            onDeleteSnapshot={handleDeleteSnapshot}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialogs */}
      <ItemEditDialog
        open={itemManagement.editingItem !== null || itemManagement.addingItemList !== null}
        onClose={itemManagement.closeDialog}
        item={itemManagement.editingItem || undefined}
        lockedType={itemManagement.addingItemList === "weapons" ? "weapon" : null}
        onSave={itemManagement.saveItem}
        onDelete={itemManagement.deleteItem}
        systemId={character.system}
        suggestions={itemCatalogue.getSuggestions(character.system)}
        onRemoveSuggestion={(key) => itemCatalogue.removeItem(character.system, key)}
        onDuplicate={itemManagement.duplicateItem}
      />
      <SkillEditDialog
        open={editingSkill !== null}
        skill={editingSkill}
        detail={editingSkill ? character.skillDetails[editingSkill.id] : undefined}
        weaponTypes={system.weaponTypes}
        effectiveMaxEP={effectiveMaxEP}
        currentEP={character.attributes.ep.current}
        onClose={() => setEditingSkillId(null)}
        onChangeDetail={(nextDetail) => {
          if (!editingSkill) return;
          handleSetSkillDetail(editingSkill.id, nextDetail);
        }}
        onRemove={() => {
          if (!editingSkill) return;
          handleRemoveSkill(editingSkill.id);
          setEditingSkillId(null);
        }}
      />
      <CharacterEditDialog
        open={editingCharacter}
        onClose={() => setEditingCharacter(false)}
        systemId={character.system}
        name={character.name}
        bookId={character.book.id}
        level={clampedLevel}
        onSave={handleSaveCharacter}
      />
      <AttributeEditDialog
        open={editingAttribute === "cs"}
        onClose={() => setEditingAttribute(null)}
        attribute="cs"
        base={character.attributes.cs.base}
        itemModifiers={getModifiersFor("cs")}
        onSave={handleSaveCs}
      />
      <AttributeEditDialog
        open={editingAttribute === "ep"}
        onClose={() => setEditingAttribute(null)}
        attribute="ep"
        base={character.attributes.ep.base}
        current={character.attributes.ep.current}
        itemModifiers={getModifiersFor("ep")}
        onSave={handleSaveEp}
      />
      {undo.toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-3 px-4 py-2 rounded-md border bg-card shadow-lg">
            <span className="text-sm">{undo.toast.message}</span>
            <Button size="sm" variant="outline" onClick={undo.toast.onUndo}>
              {t("undo")}
            </Button>
          </div>
        </div>
      )}

      <Dialog open={showDiceDialog} onOpenChange={setShowDiceDialog}>
        <DialogContent className="sm:max-w-[360px]">
          <DialogHeader>
            <DialogTitle>{t("diceDrawer")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex items-center justify-center">
              <D10
                value={diceValue}
                size="sm"
                onRoll={(result) => {
                  setDiceValue(result);
                  setDiceHistory(prev => [result, ...prev].slice(0, 12));
                }}
                className="h-28 w-28"
              />
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                const result = Math.floor(Math.random() * 10);
                setDiceValue(result);
                setDiceHistory(prev => [result, ...prev].slice(0, 12));
              }}
            >
              {t("roll")}
            </Button>
            <div className="space-y-1">
              <div className="text-xs text-muted-foreground">{t("rollHistory")}</div>
              <div className="flex flex-wrap gap-1">
                {diceHistory.length === 0
                  ? <span className="text-xs text-muted-foreground">{t("none")}</span>
                  : diceHistory.map((roll, index) => (
                      <span key={`${roll}-${index}`} className="rounded bg-secondary px-2 py-1 text-xs font-medium">
                        {roll}
                      </span>
                    ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showDeathLogDialog} onOpenChange={setShowDeathLogDialog}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>{t("logDeath")}</DialogTitle>
            <DialogDescription>{t("deathLogHint")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={deathType === "combat" ? "default" : "outline"}
                onClick={() => setDeathType("combat")}
              >
                {t("deathTypeCombat")}
              </Button>
              <Button
                type="button"
                variant={deathType === "other" ? "default" : "outline"}
                onClick={() => setDeathType("other")}
              >
                {t("deathTypeOther")}
              </Button>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">{t("pageRef")}</label>
              <Input
                type="number"
                min={1}
                value={deathPageRef}
                onChange={(e) => setDeathPageRef(Math.max(1, parseInt(e.target.value || "1", 10)))}
                className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">{t("note")}</label>
              <Textarea value={deathNote} onChange={(e) => setDeathNote(e.target.value)} rows={3} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDeathLogDialog(false)}>{t("cancel")}</Button>
              <Button variant="destructive" onClick={handleCreateDeathLog}>{t("save")}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
