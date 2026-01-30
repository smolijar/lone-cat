import { useI18n } from "@/i18n";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { BookSelect } from "./BookSelect";

interface CharacterEditDialogProps {
  open: boolean;
  onClose: () => void;
  name: string;
  bookVol: number;
  onSave: (name: string, bookVol: number) => void;
}

export function CharacterEditDialog({ open, onClose, name, bookVol, onSave }: CharacterEditDialogProps) {
  const { t } = useI18n();
  const [newName, setNewName] = useState(name);
  const [newBookVol, setNewBookVol] = useState(bookVol);

  useEffect(() => {
    if (open) {
      setNewName(name);
      setNewBookVol(bookVol);
    }
  }, [open, name, bookVol]);

  const handleSave = () => {
    if (newName.trim()) {
      onSave(newName.trim(), newBookVol);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[320px]">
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
            <BookSelect value={newBookVol} onChange={setNewBookVol} />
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
