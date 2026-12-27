import { Button } from "@/components/common/Button";
import { cn } from "@/shared/utils/cn";

/** One button: its value and its text. */
export interface ChoiceButtonOption<TValue extends string> {
  value: TValue;
  label: string;
}

/** A controlled single choice. */
export interface ChoiceButtonGroupProps<TValue extends string> {
  options: readonly ChoiceButtonOption<TValue>[];
  value: TValue;
  onValueChange: (value: TValue) => void;
  className?: string;
  /** Names the group for screen readers. */
  "aria-label": string;
}

/**
 * Separate buttons of which one is chosen (each a `button` with `aria-pressed`). They wrap onto
 * more lines, so it fits more choices on a phone than `SegmentedControl`, which stays on one line.
 */
export const ChoiceButtonGroup = <TValue extends string>({
  options,
  value,
  onValueChange,
  className,
  "aria-label": ariaLabel,
}: ChoiceButtonGroupProps<TValue>) => (
  <div role="group" aria-label={ariaLabel} className={cn("flex flex-wrap gap-2", className)}>
    {options.map((option) => {
      const selected = option.value === value;
      return (
        <Button
          key={option.value}
          type="button"
          variant={selected ? "default" : "outline"}
          size="sm"
          aria-pressed={selected}
          onClick={() => onValueChange(option.value)}
          className={cn("min-h-11", selected && "border border-transparent")}
        >
          {option.label}
        </Button>
      );
    })}
  </div>
);
