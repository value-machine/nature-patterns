import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import { PatternThumbnailButton } from "@/features/nature-patterns/components/PatternThumbnailButton";
import { usePatternSubjectFilter } from "@/features/nature-patterns/hooks/usePatternSubjectFilter";
import { ChoiceButtonGroup } from "@/components/common/ChoiceButtonGroup";

interface PatternThumbnailGridProps {
  patterns: readonly NaturePattern[];
  selectedId: string;
  onSelect: (id: string) => void;
}

/** The thumbnails, with a filter by subject: 3 across on a phone, 4 on a tablet, 6 on a wide screen. */
export const PatternThumbnailGrid = ({
  patterns,
  selectedId,
  onSelect,
}: PatternThumbnailGridProps) => {
  const { filters, filter, setFilter, isShown } = usePatternSubjectFilter();
  return (
    <div className="flex flex-col gap-4">
      <ChoiceButtonGroup
        aria-label="Show patterns of"
        options={filters}
        value={filter}
        onValueChange={setFilter}
      />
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
            hidden={!isShown(pattern)}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
};
