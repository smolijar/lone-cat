import { useI18n } from "@/i18n";
import { Button } from "@/components/ui/button";
import { NumberInput } from "@/components/ui/number-input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useMemo, useState } from "react";
import { BookSelect } from "./BookSelect";
import { GameSystemId, getSystem } from "@/systems";
import { getLevelName, getMaxLevelForBook } from "@/systems/lone-wolf/progression";

interface CharacterEditDialogProps {
  open: boolean;
  onClose: () => void;
  systemId: GameSystemId;
  name: string;
  bookId: string;
  level: number;
  onSave: (name: string, bookId: string, level: number) => void;
}

export function CharacterEditDialog({
  open,
  onClose,
  systemId,
  name,
  bookId,
  level,
  onSave,
}: CharacterEditDialogProps) {
  const { t, locale } = useI18n();
  const [newName, setNewName] = useState(name);
  const [newBookId, setNewBookId] = useState(bookId);
  const [newLevel, setNewLevel] = useState(level);

  const books = useMemo(() => getSystem(systemId).getBooks(locale), [systemId, locale]);
  const selectedBook = useMemo(() => books.find(book => book.id === newBookId), [books, newBookId]);
  const maxLevel = getMaxLevelForBook(selectedBook?.vol ?? 1);
  const levelName = getLevelName(selectedBook?.vol ?? 1, newLevel, locale);

  useEffect(() => {
    if (open) {
      setNewName(name);
      setNewBookId(bookId);
      setNewLevel(level);
    }
  }, [open, name, bookId, level]);

  useEffect(() => {
    setNewLevel(prev => Math.min(prev, maxLevel));
  }, [maxLevel]);

  const handleSave = () => {
    if (newName.trim()) {
      onSave(newName.trim(), newBookId, Math.max(0, Math.min(maxLevel, Math.floor(newLevel))));
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[360px]">
        <DialogHeader>
          <DialogTitle>{t("editCharacter")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>{t("name")}</Label>
            <Input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label>{t("book")}</Label>
            <BookSelect systemId={systemId} value={newBookId} onChange={setNewBookId} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>{t("playerLevel")}</Label>
              <span className="text-xs text-muted-foreground">{levelName} · {t("maxLevel")}: {maxLevel}</span>
            </div>
            <NumberInput value={newLevel} min={0} max={maxLevel} onChange={setNewLevel} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button onClick={handleSave} disabled={!newName.trim()}>
            {t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
