import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { usePatternExport } from "@/features/nature-patterns/hooks/usePatternExport";
import { CopyButton } from "@/components/common/CopyButton";
import { SegmentedControl } from "@/components/common/SegmentedControl";

interface PatternCodePanelProps {
  pattern: NaturePattern;
  values: PatternValues;
}

/**
 * The pattern's maths as self-contained code for another project, at the current slider values,
 * in a format the reader picks, with a copy button.
 */
export const PatternCodePanel = ({ pattern, values }: PatternCodePanelProps) => {
  const { formats, format, setFormat, code } = usePatternExport(pattern, values);

  return (
    <details className="mt-2 border-t border-border">
      <summary className="min-h-11 cursor-pointer py-2.5 outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
        Copy the maths for your own project
      </summary>
      <p className="mb-2 text-sm text-muted-foreground">
        Everything it needs is inside, with the sliders as you set them.
      </p>
      {formats.length > 1 && (
        <SegmentedControl
          aria-label="Code format"
          className="mb-2.5"
          options={formats}
          value={format}
          onValueChange={setFormat}
        />
      )}
      <pre
        tabIndex={0}
        aria-label={`Code, ${formats.find((f) => f.value === format)?.label ?? ""}`}
        className="mb-2.5 max-h-72 overflow-auto rounded-md bg-muted p-3 font-mono text-xs leading-relaxed text-foreground"
      >
        {code}
      </pre>
      <CopyButton label="Copy the maths" getText={() => code} />
    </details>
  );
};
