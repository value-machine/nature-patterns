import { useRef, useState } from "react";
import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import { usePatternSourceCode } from "@/features/nature-patterns/hooks/usePatternSourceCode";
import { Button } from "@/components/common/Button";

type CopyState = "idle" | "copied" | "blocked";

const COPY_LABEL: Record<CopyState, string> = {
  idle: "Copy code",
  copied: "Copied",
  blocked: "Copying is blocked here",
};

/** The pattern's real source, ready to paste into a game, with a copy button. */
export const PatternCodePanel = ({ pattern }: { pattern: NaturePattern }) => {
  const { language, code } = usePatternSourceCode(pattern);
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
        Show the real code ({language})
      </summary>
      <pre
        tabIndex={0}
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
