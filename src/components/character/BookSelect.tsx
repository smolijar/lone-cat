import { useI18n } from "@/i18n";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BookSelectProps {
  value: number;
  onChange: (vol: number) => void;
}

export function BookSelect({ value, onChange }: BookSelectProps) {
  const { t, bookName, books } = useI18n();

  return (
    <Select value={String(value)} onValueChange={v => onChange(parseInt(v))}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={t("selectBook")} />
      </SelectTrigger>
      <SelectContent>
        {books.map(book => (
          <SelectItem key={book.vol} value={String(book.vol)}>
            <span className="text-muted-foreground mr-1">#{book.vol}</span>
            {bookName(book.vol)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
