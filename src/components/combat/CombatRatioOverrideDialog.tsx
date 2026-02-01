import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n";
import { Edit2 } from "lucide-react";

interface CombatRatioOverrideDialogProps {
  calculatedRatio: number;
  currentOverride: number | null;
  onSetOverride: (ratio: number) => void;
  onClearOverride: () => void;
  trigger?: React.ReactNode;
}

export function CombatRatioOverrideDialog({
  calculatedRatio,
  currentOverride,
  onSetOverride,
  onClearOverride,
  trigger,
}: CombatRatioOverrideDialogProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");

  const handleOpen = () => {
    setInput(currentOverride?.toString() ?? "");
    setOpen(true);
  };

  const handleSetOverride = () => {
    const value = parseInt(input);
    if (!isNaN(value)) {
      onSetOverride(value);
    }
    setOpen(false);
  };

  const handleClearOverride = () => {
    onClearOverride();
    setOpen(false);
  };

  const defaultTrigger = (
    <Button
      size="icon"
      variant={currentOverride !== null ? "default" : "ghost"}
      className="h-6 w-6"
      onClick={handleOpen}
    >
      <Edit2 className="h-3 w-3" />
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("overrideRatio")}</DialogTitle>
          <DialogDescription>
            {t("combatRatio")}: {calculatedRatio > 0 ? "+" : ""}{calculatedRatio}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Input
            type="number"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("override")}
            className="text-center text-lg"
            min={-11}
            max={11}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t("cancel")}
          </Button>
          {currentOverride !== null && (
            <Button variant="destructive" onClick={handleClearOverride}>
              {t("clearOverride")}
            </Button>
          )}
          <Button onClick={handleSetOverride}>
            {t("setOverride")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
