import { useState } from "react";
import { ChevronUp, Dice6 } from "lucide-react";
import { D10 } from "@/components/D10";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useI18n } from "@/i18n";

interface DiceDrawerProps {
  className?: string;
}

export function DiceDrawer({ className }: DiceDrawerProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<number | undefined>(undefined);
  const [history, setHistory] = useState<number[]>([]);

  const handleRoll = () => {
    const result = Math.floor(Math.random() * 10);
    setValue(result);
    setHistory(prev => [result, ...prev].slice(0, 12));
  };

  return (
    <div className={`fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md px-2 pb-2 ${className ?? ""}`}>
      <Card className="border shadow-xl">
        <CardContent className="space-y-2 p-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Dice6 className="h-4 w-4" />
              {t("diceDrawer")}
            </div>
            <Button size="icon-sm" variant="ghost" onClick={() => setOpen(prev => !prev)}>
              <ChevronUp className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
            </Button>
          </div>

          {open && (
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <D10
                  value={value}
                  size="sm"
                  onRoll={(result) => {
                    setValue(result);
                    setHistory(prev => [result, ...prev].slice(0, 12));
                  }}
                  className="h-28 w-28"
                />
              </div>
              <Button variant="outline" className="w-full" onClick={handleRoll}>
                {t("roll")}
              </Button>
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">{t("rollHistory")}</div>
                <div className="flex flex-wrap gap-1">
                  {history.length === 0 ? (
                    <span className="text-xs text-muted-foreground">{t("none")}</span>
                  ) : (
                    history.map((roll, index) => (
                      <span key={`${roll}-${index}`} className="rounded bg-secondary px-2 py-1 text-xs font-medium">
                        {roll}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
