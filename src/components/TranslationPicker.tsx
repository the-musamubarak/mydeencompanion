import { Languages } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { TRANSLATIONS, getTranslation } from '@/services/translations';

interface TranslationPickerProps {
  value?: string;
  onChange: (id: string) => void;
}

/** Choose the translation shown under each ayah. Used in the reader and in Settings. */
export function TranslationPicker({ value, onChange }: TranslationPickerProps) {
  const current = getTranslation(value);
  return (
    <Select value={current.id} onValueChange={onChange}>
      <SelectTrigger className="h-11 w-full" aria-label={`Translation: ${current.language}, ${current.translator}`}>
        <div className="flex min-w-0 items-center gap-2">
          <Languages className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate">
            {current.language} <span className="text-muted-foreground">by {current.translator}</span>
          </span>
        </div>
      </SelectTrigger>
      <SelectContent>
        {TRANSLATIONS.map((t) => (
          <SelectItem key={t.id} value={t.id}>
            <span className="flex flex-col text-left">
              <span>{t.native === t.language ? t.language : `${t.language} (${t.native})`}</span>
              <span className="text-xs text-muted-foreground">{t.translator}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
