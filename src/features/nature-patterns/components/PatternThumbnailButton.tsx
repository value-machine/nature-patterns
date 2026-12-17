import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import { usePatternThumbnail } from "@/features/nature-patterns/hooks/usePatternThumbnail";
import { cn } from "@/shared/utils/cn";

interface PatternThumbnailButtonProps {
  pattern: NaturePattern;
  selected: boolean;
  onSelect: (id: string) => void;
}

/** A still picture of one pattern with its name; pressing it puts the pattern on the stage. */
export const PatternThumbnailButton = ({
  pattern,
  selected,
  onSelect,
}: PatternThumbnailButtonProps) => {
  const canvasRef = usePatternThumbnail(pattern);
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(pattern.id)}
      className={cn(
        "flex cursor-pointer flex-col justify-start rounded-md text-left text-sm leading-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
        selected ? "font-bold text-primary" : "text-foreground"
      )}
    >
      <canvas
        ref={canvasRef}
        width={240}
        height={160}
        aria-hidden="true"
        className={cn(
          "mb-1.5 block aspect-[3/2] w-full rounded-md bg-muted",
          selected && "ring-4 ring-primary ring-offset-2 ring-offset-background"
        )}
      />
      {pattern.name}
    </button>
  );
};
