import { useId } from "react";
import { cn } from "@/shared/utils/cn";

export interface RangeSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** Text shown after the slider, e.g. the value with its unit. */
  valueText: string;
  onValueChange: (value: number) => void;
  className?: string;
}

/** A labelled native range input with its current value; large enough to drag on a phone. */
export const RangeSlider = ({
  label,
  value,
  min,
  max,
  step,
  valueText,
  onValueChange,
  className,
}: RangeSliderProps) => {
  const id = useId();
  return (
    <div
      className={cn(
        "grid min-h-11 grid-cols-[7.5em_minmax(0,1fr)_3.8em] items-center gap-3 sm:grid-cols-[9.5em_minmax(0,1fr)_4.2em]",
        className
      )}
    >
      <label htmlFor={id} className="text-sm text-foreground">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={(event) => onValueChange(Number(event.target.value))}
        className="h-11 w-full cursor-pointer accent-primary focus-visible:outline-[3px] focus-visible:outline-ring"
      />
      <output htmlFor={id} className="text-right text-sm tabular-nums text-muted-foreground">
        {valueText}
      </output>
    </div>
  );
};
