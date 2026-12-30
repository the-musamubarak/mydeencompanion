import { Palette } from 'lucide-react';
import { cn } from '@/lib/utils';

export type LayerKey = 'arabic' | 'translit' | 'translation';

interface DisplayChipsProps {
  arabic: boolean;
  translit: boolean;
  translation: boolean;
  /** Language of the chosen translation, shown on its chip. */
  translationLabel: string;
  colors: boolean;
  /** Mushaf layout shows Arabic only, so the text-layer chips are hidden. */
  colorsOnly?: boolean;
  onToggleLayer: (key: LayerKey) => void;
  onToggleColors: () => void;
}

const LAYERS: { key: LayerKey; label: string }[] = [
  { key: 'arabic', label: 'Arabic' },
  { key: 'translit', label: 'Transliteration' },
  { key: 'translation', label: 'Translation' },
];

const chip =
  'inline-flex h-11 shrink-0 items-center justify-center rounded-full border text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background motion-reduce:transition-none';
const chipOn = 'border-transparent bg-lapis-soft text-lapis';
const chipOff = 'border-border bg-card text-muted-foreground hover:bg-muted';

export function DisplayChips({
  arabic,
  translit,
  translation,
  translationLabel,
  colors,
  colorsOnly,
  onToggleLayer,
  onToggleColors,
}: DisplayChipsProps) {
  const state = { arabic, translit, translation };
  return (
    <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
      {!colorsOnly && (
        <div role="group" aria-label="Text to show" className="flex items-center gap-2">
          {LAYERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={state[key]}
              onClick={() => onToggleLayer(key)}
              className={cn(chip, 'px-3', state[key] ? chipOn : chipOff)}
            >
              {key === 'translation' ? translationLabel : label}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        aria-pressed={colors}
        aria-label="Colour-coded tajweed"
        title="Colour-coded tajweed"
        onClick={onToggleColors}
        className={cn(chip, 'ml-auto w-11', colors ? chipOn : chipOff)}
      >
        <Palette className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
