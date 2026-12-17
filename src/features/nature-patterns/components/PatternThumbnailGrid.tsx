import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import { PatternThumbnailButton } from "@/features/nature-patterns/components/PatternThumbnailButton";

interface PatternThumbnailGridProps {
  patterns: readonly NaturePattern[];
  selectedId: string;
  onSelect: (id: string) => void;
}

/** Twelve thumbnails: 3 across on a phone, 4 on a tablet, 6 on a wide screen. */
export const PatternThumbnailGrid = ({
  patterns,
  selectedId,
  onSelect,
}: PatternThumbnailGridProps) => (
  <div
    className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6"
    aria-label="Patterns"
    role="group"
  >
    {patterns.map((pattern) => (
      <PatternThumbnailButton
        key={pattern.id}
        pattern={pattern}
        selected={pattern.id === selectedId}
        onSelect={onSelect}
      />
    ))}
  </div>
);
