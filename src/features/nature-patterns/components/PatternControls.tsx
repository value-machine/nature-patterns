import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { usePatternSliders } from "@/features/nature-patterns/hooks/usePatternSliders";
import { Button } from "@/components/common/Button";
import { RangeSlider } from "@/components/common/RangeSlider";

interface PatternControlsProps {
  pattern: NaturePattern;
  values: PatternValues;
  paused: boolean;
  onValuesChange: (values: PatternValues) => void;
  onPreset: (values: PatternValues) => void;
  onReset: () => void;
  onTogglePause: () => void;
}

/** Presets, the two sliders, reset, and pause for patterns that move. */
export const PatternControls = ({
  pattern,
  values,
  paused,
  onValuesChange,
  onPreset,
  onReset,
  onTogglePause,
}: PatternControlsProps) => {
  const canPause = pattern.kind === "gpu" && pattern.animated;
  const sliders = usePatternSliders(pattern, values);
  return (
    <div className="flex flex-col gap-1">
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
