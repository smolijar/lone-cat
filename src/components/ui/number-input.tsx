import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";

interface NumberInputProps {
  value: number | string;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
  disabled?: boolean;
}

export function NumberInput({
  value,
  onChange,
  min = 0,
  max = Infinity,
  step = 1,
  className,
  disabled,
}: NumberInputProps) {
  const numValue = typeof value === "string" ? parseInt(value) || 0 : value;

  const clamp = (v: number) => Math.max(min, Math.min(max, v));

  const handleIncrement = () => {
    onChange(clamp(numValue + step));
  };

  const handleDecrement = () => {
    onChange(clamp(numValue - step));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow empty string while typing
    if (raw === "") {
      onChange(min);
      return;
    }
    // Only allow non-negative integers
    if (!/^\d+$/.test(raw)) return;
    const parsed = parseInt(raw, 10);
    if (!isNaN(parsed)) {
      onChange(clamp(parsed));
    }
  };

  const canDecrement = numValue > min;
  const canIncrement = numValue < max;

  return (
    <div className={cn("flex items-center", className)}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-9 w-9 rounded-r-none border-r-0 cursor-pointer"
        onClick={handleDecrement}
        disabled={disabled || !canDecrement}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <Input
        type="text"
        inputMode="numeric"
        value={numValue}
        onChange={handleInputChange}
        disabled={disabled}
        className={cn(
          "h-9 w-16 rounded-none text-center font-bold",
          "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
        )}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-9 w-9 rounded-l-none border-l-0 cursor-pointer"
        onClick={handleIncrement}
        disabled={disabled || !canIncrement}
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
