import type { Character } from "@/char";
import { useI18n } from "@/i18n";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { AttributeBox } from "./AttributeBox";
import { AttributeEditDialog } from "./AttributeEditDialog";
import { CharacterEditDialog } from "./CharacterEditDialog";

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

  const epPercentage = Math.round((character.attributes.ep.current / character.attributes.ep.base) * 100);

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
              onClick={() => setEditingAttribute("cs")}
            />
            <AttributeBox
              label={t("enduranceShort")}
              icon="ra-hearts"
              value={character.attributes.ep.current}
              maxValue={character.attributes.ep.base}
              onClick={() => setEditingAttribute("ep")}
              colorBar={{ percentage: epPercentage }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialogs */}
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
        onSave={handleSaveCs}
      />
      <AttributeEditDialog
        open={editingAttribute === "ep"}
        onClose={() => setEditingAttribute(null)}
        attribute="ep"
        base={character.attributes.ep.base}
        current={character.attributes.ep.current}
        onSave={handleSaveEp}
      />
    </div>
  );
}
