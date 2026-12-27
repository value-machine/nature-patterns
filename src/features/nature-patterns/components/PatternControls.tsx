import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { usePatternSliders } from "@/features/nature-patterns/hooks/usePatternSliders";
import { Button } from "@/components/common/Button";
import { RangeSlider } from "@/components/common/RangeSlider";

interface PatternControlsProps {
  pattern: NaturePattern;
  /** The mode switch: the thumbnail pattern and its modes (empty without modes). */
  modes: readonly NaturePattern[];
  values: PatternValues;
  paused: boolean;
  /** Whether the pattern moves, so there is something to pause. */
  canPause: boolean;
  onSelectMode: (id: string) => void;
  onValuesChange: (values: PatternValues) => void;
  onPreset: (values: PatternValues) => void;
  onReset: () => void;
  onTogglePause: () => void;
}

/** Mode switch, presets, the two sliders, reset, and pause for patterns that move. */
export const PatternControls = ({
  pattern,
  modes,
  values,
  paused,
  canPause,
  onSelectMode,
  onValuesChange,
  onPreset,
  onReset,
  onTogglePause,
}: PatternControlsProps) => {
  const sliders = usePatternSliders(pattern, values);
  return (
    <div className="flex flex-col gap-1">
      {modes.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Mode">
          {modes.map((mode) => (
            <Button
              key={mode.id}
              type="button"
              variant={mode.id === pattern.id ? "default" : "outline"}
              size="sm"
              className="min-h-11"
              aria-pressed={mode.id === pattern.id}
              onClick={() => onSelectMode(mode.id)}
            >
              {mode.modeLabel ?? mode.name}
            </Button>
          ))}
        </div>
      )}
      {pattern.presets && (
        <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Presets">
          {pattern.presets.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onPreset({ a: preset.a, b: preset.b })}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      )}
      {sliders.map(({ key, ...slider }) => (
        <RangeSlider
          key={key}
          {...slider}
          onValueChange={(value) => onValuesChange({ ...values, [key]: value })}
        />
      ))}
      <div className="mt-2 flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" className="min-h-11" onClick={onReset}>
          Reset sliders
        </Button>
        {canPause && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11"
            onClick={onTogglePause}
          >
            {paused ? "Play" : "Pause"}
          </Button>
        )}
      </div>
    </div>
  );
};
