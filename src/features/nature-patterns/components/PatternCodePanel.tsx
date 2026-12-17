import { useRef, useState } from "react";
import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { usePatternExport } from "@/features/nature-patterns/hooks/usePatternExport";
import { Button } from "@/components/common/Button";
import { SegmentedControl } from "@/components/common/SegmentedControl";

type CopyState = "idle" | "copied" | "blocked";

const COPY_LABEL: Record<CopyState, string> = {
  idle: "Copy the maths",
  copied: "Copied",
  blocked: "Copying is blocked here",
};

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
  const [copy, setCopy] = useState<CopyState>("idle");
  const timer = useRef(0);

  const handleCopy = (): void => {
    const settle = (state: CopyState): void => {
      setCopy(state);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopy("idle"), 1600);
    };
    // The clipboard API only exists on https and localhost.
    if (!navigator.clipboard) {
      settle("blocked");
      return;
    }
    navigator.clipboard.writeText(code).then(
      () => settle("copied"),
      () => settle("blocked")
    );
  };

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
      <Button type="button" variant="outline" size="sm" className="min-h-11" onClick={handleCopy}>
        {COPY_LABEL[copy]}
      </Button>
    </details>
  );
};
