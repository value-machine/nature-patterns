import { useCallback, useEffect, useRef, useState } from "react";

/** `blocked`: the browser refused, or the page is not on https or localhost. */
export type ClipboardCopyState = "idle" | "copied" | "blocked";

/** How long the result stays readable before the button offers copying again. */
const RESULT_MS = 1600;

/** Copies text and reports for a moment whether it worked. */
export function useClipboardCopy(): {
  state: ClipboardCopyState;
  copy: (text: string) => void;
} {
  const [state, setState] = useState<ClipboardCopyState>("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback((text: string): void => {
    const settle = (result: ClipboardCopyState): void => {
      setState(result);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setState("idle"), RESULT_MS);
    };
    // The clipboard API only exists on https and localhost.
    if (!navigator.clipboard) {
      settle("blocked");
      return;
    }
    navigator.clipboard.writeText(text).then(
      () => settle("copied"),
      () => settle("blocked")
    );
  }, []);

  return { state, copy };
}
