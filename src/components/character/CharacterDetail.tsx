import type { Character, CompletedCombat } from "@/char";
import { useI18n } from "@/i18n";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowLeft, Swords, Backpack } from "lucide-react";
import { useState } from "react";
import { AttributeBox } from "./AttributeBox";
import { AttributeEditDialog } from "./AttributeEditDialog";
import { CharacterEditDialog } from "./CharacterEditDialog";
import { ItemEditDialog } from "./ItemEditDialog";
import { ItemList } from "./ItemList";
import { CombatPanel, CombatLog } from "@/components/combat";
import { useCharacterModifiers, useItemManagement } from "@/hooks";

interface CharacterDetailProps {
  character: Character;
  onBack: () => void;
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

export function CharacterDetail({ character, onBack, onUpdate }: CharacterDetailProps) {
  const { t, bookName } = useI18n();
  const [editingAttribute, setEditingAttribute] = useState<EditingAttribute>(null);
  const [editingCharacter, setEditingCharacter] = useState(false);
  const [inCombat, setInCombat] = useState(false);
  const [activeTab, setActiveTab] = useState<"inventory" | "combat">("inventory");

  // Use custom hooks
  const { csModifier, epModifier, effectiveMaxEP, epPercentage, getModifiersFor } = useCharacterModifiers(character);
  
  const itemManagement = useItemManagement({ character, onUpdate });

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

  const handleSaveCharacter = (name: string, bookVol: number) => {
    onUpdate({
      name,
      book: { ...character.book, vol: bookVol },
    });
  };

  const handlePageRefChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value) || 1;
    onUpdate({ pageRef: Math.max(1, val) });
  };

  // Get items by category, maintaining inventory order
  const weaponItems = character.inventory.weapons
    .map(id => character.items.find(item => item.id === id))
    .filter((item): item is typeof character.items[number] => item !== undefined);
  const backpackItems = character.inventory.backpack
    .map(id => character.items.find(item => item.id === id))
    .filter((item): item is typeof character.items[number] => item !== undefined);
  const specialItems = character.inventory.special
    .map(id => character.items.find(item => item.id === id))
    .filter((item): item is typeof character.items[number] => item !== undefined);

  // Combat handlers
  const handleStartCombat = () => {
    setInCombat(true);
    setActiveTab("combat");
  };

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

  return (
    <div className="space-y-4">
      <Button variant="ghost" onClick={onBack} className="gap-2 -ml-2">
        <ArrowLeft className="w-4 h-4" />
        {t("back")}
      </Button>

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
              icon="ra-sword"
              value={character.attributes.cs.base}
              modifier={csModifier}
              onClick={() => setEditingAttribute("cs")}
            />
            <AttributeBox
              label={t("enduranceShort")}
              icon="ra-hearts"
              value={character.attributes.ep.current}
              maxValue={effectiveMaxEP}
              onClick={() => setEditingAttribute("ep")}
              colorBar={{ percentage: epPercentage }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "inventory" | "combat")}>
        <TabsList className="w-full grid grid-cols-2">
          <TabsTrigger value="inventory" className="gap-2">
            <Backpack className="w-4 h-4" />
            {t("inventory")}
          </TabsTrigger>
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
            addButtonLabel={t("addWeapon")}
            onAddItem={() => itemManagement.addItem("weapons")}
            onEditItem={itemManagement.editItem}
            onEquipItem={itemManagement.equipItem}
            onUnequipItem={itemManagement.unequipItem}
            onReorder={itemIds => itemManagement.reorderItems("weapons", itemIds)}
          />
          <ItemList
            title={t("backpack")}
            items={backpackItems}
            addButtonLabel={t("addBackpackItem")}
            onAddItem={() => itemManagement.addItem("backpack")}
            onEditItem={itemManagement.editItem}
            onUseItem={itemManagement.useItem}
            onReorder={itemIds => itemManagement.reorderItems("backpack", itemIds)}
          />
          <ItemList
            title={t("specialItems")}
            items={specialItems}
            equipped={character.equippedWeapon}
            equippedSlots={character.equipped}
            addButtonLabel={t("addSpecialItem")}
            onAddItem={() => itemManagement.addItem("special")}
            onEditItem={itemManagement.editItem}
            onEquipItem={itemManagement.equipItem}
            onUnequipItem={itemManagement.unequipItem}
            onUseItem={itemManagement.useItem}
            onReorder={itemIds => itemManagement.reorderItems("special", itemIds)}
          />
        </TabsContent>

        <TabsContent value="combat" className="mt-4 space-y-4">
          {inCombat ? (
            <CombatPanel
              character={character}
              onComplete={handleCombatComplete}
              onCancel={handleCombatCancel}
            />
          ) : (
            <>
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
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Dialogs */}
      <ItemEditDialog
        open={itemManagement.editingItem !== null || itemManagement.addingItemList !== null}
        onClose={itemManagement.closeDialog}
        item={itemManagement.editingItem || undefined}
        lockedType={itemManagement.addingItemList === "weapons" ? "weapon" : null}
        onSave={itemManagement.saveItem}
        onDelete={itemManagement.deleteItem}
      />
      <CharacterEditDialog
        open={editingCharacter}
        onClose={() => setEditingCharacter(false)}
        name={character.name}
        bookVol={character.book.vol}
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
    </div>
  );
}
