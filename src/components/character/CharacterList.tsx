import type { Character } from "@/char";
import { useI18n } from "@/i18n";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RpgIcon } from "@/components/ui/rpg-icon";
import { Plus, Trash2, Bug, Copy } from "lucide-react";

interface CharacterListProps {
  characters: Character[];
  onSelect: (id: string) => void;
  onCreate: () => void;
  onCreateTest: () => void;
  onDelete: (id: string) => void;
  onClone: (id: string) => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function CharacterList({ characters, onSelect, onCreate, onCreateTest, onDelete, onClone }: CharacterListProps) {
  const { t, bookName } = useI18n();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{t("characters")}</h2>
        <div className="flex gap-2">
          <Button onClick={onCreateTest} size="sm" variant="outline" className="gap-2">
            <Bug className="w-4 h-4" />
            {t("addTestingCharacter")}
          </Button>
          <Button onClick={onCreate} size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            {t("newCharacter")}
          </Button>
        </div>
      </div>

      {characters.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <RpgIcon icon="ra-player" className="ra-3x mb-4 opacity-50" />
            <p>{t("noCharacters")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-2">
          {characters.map(char => (
            <Card
              key={char.id}
              className="cursor-pointer hover:bg-accent/50 transition-colors"
              onClick={() => onSelect(char.id)}
            >
              <CardContent className="p-3 flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                    {getInitials(char.name)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate text-sm">{char.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    #{char.book.vol} {bookName(char.book.vol)}
                  </p>
                </div>

                <div className="text-xs text-muted-foreground text-right shrink-0">
                  <div>{t("combatSkillShort")} {char.attributes.cs.base}</div>
                  <div>{t("enduranceShort")} {char.attributes.ep.current}/{char.attributes.ep.base}</div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={e => {
                    e.stopPropagation();
                    onClone(char.id);
                  }}
                  className="text-muted-foreground shrink-0"
                >
                  <Copy className="w-4 h-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={e => {
                    e.stopPropagation();
                    onDelete(char.id);
                  }}
                  className="text-muted-foreground hover:text-destructive shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
