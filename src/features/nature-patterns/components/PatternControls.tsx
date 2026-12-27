import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { usePatternSliders } from "@/features/nature-patterns/hooks/usePatternSliders";
import { CopyButton } from "@/components/common/CopyButton";
import { Button } from "@/components/common/Button";
import { ChoiceButtonGroup } from "@/components/common/ChoiceButtonGroup";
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
  /** The address that opens this picture. */
  getLink: () => string;
}

/** Mode switch, presets, the two sliders, reset, pause for patterns that move, and copy link. */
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
  getLink,
}: PatternControlsProps) => {
  const sliders = usePatternSliders(pattern, values);
  return (
    <div className="flex flex-col gap-1">
      {modes.length > 0 && (
        <ChoiceButtonGroup
          aria-label="Mode"
          className="mb-2"
          options={modes.map((mode) => ({ value: mode.id, label: mode.modeLabel ?? mode.name }))}
          value={pattern.id}
          onValueChange={onSelectMode}
        />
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
        <CopyButton label="Copy link" getText={getLink} />
      </div>
    </div>
  );
};
