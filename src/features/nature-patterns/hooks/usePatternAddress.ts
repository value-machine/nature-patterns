import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import type { PatternValues } from "@/features/nature-patterns/types/naturePattern.types";
import {
  buildPatternLink,
  readPatternLink,
  type LinkedPattern,
} from "@/features/nature-patterns/pattern-link/api/patternLink";

/** Safari refuses more than 100 history writes in 30 seconds, so a drag is written once it rests. */
const WRITE_DELAY_MS = 400;

export interface PatternAddress extends LinkedPattern {
  /** Changes when the visitor arrives by link, reload, Back or Forward; null after a choice here. */
  arrival: string | null;
  /** Shows a pattern as a new history entry, so Back returns to the one before. */
  open: (next: LinkedPattern) => void;
  /** Changes the values at once; the address follows, without a new history entry. */
  setValues: (values: PatternValues) => void;
}

/** Marks a history entry as rewritten by the sliders, not by a link to the same address. */
const SLIDER_WRITE = "slider-write";

/** Whether the browser still stands on the entry React shows; a move is shown a moment later. */
function isBrowserOnEntry(key: string): boolean {
  const state = window.history.state as { key?: string } | null;
  // The router calls an entry it did not make itself "default".
  return (state?.key ?? "default") === key;
}

/**
 * Runs only the last of a burst of calls, once the burst has rested or on `flush`.
 * `useAppTasksBacklog` has the same timer for its autosave; a third use should share one hook.
 */
function useRestedCall(): {
  schedule: (call: () => void) => void;
  flush: () => void;
  cancel: () => void;
} {
  const timer = useRef<number | undefined>(undefined);
  const waiting = useRef<(() => void) | null>(null);
  const cancel = useCallback(() => {
    window.clearTimeout(timer.current);
    waiting.current = null;
  }, []);
  const flush = useCallback(() => {
    const call = waiting.current;
    cancel();
    call?.();
  }, [cancel]);
  const schedule = useCallback(
    (call: () => void): void => {
      cancel();
      waiting.current = call;
      timer.current = window.setTimeout(flush, WRITE_DELAY_MS);
    },
    [cancel, flush]
  );
  useEffect(() => cancel, [cancel]);
  return { schedule, flush, cancel };
}

/** Values changed here that run ahead of the address; any move but our own write drops them. */
function useValuesAhead(
  key: string,
  ownWrite: boolean
): [PatternValues | null, (values: PatternValues) => void] {
  const [ahead, setAhead] = useState<PatternValues | null>(null);
  const [seenKey, setSeenKey] = useState(key);
  if (seenKey !== key) {
    setSeenKey(key);
    if (!ownWrite) setAhead(null);
  }
  return [ahead, setAhead];
}

/**
 * The chosen pattern and its slider values, kept in the page address so a link shows the same
 * picture. The address is the truth; values changed here run ahead of it until they are written.
 */
export function usePatternAddress(): PatternAddress {
  const { key, search, state } = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  const linked = useMemo(() => readPatternLink(search), [search]);
  const ownWrite = navigationType === "REPLACE" && state === SLIDER_WRITE;
  const [ahead, setAhead] = useValuesAhead(key, ownWrite);
  const { schedule, flush, cancel } = useRestedCall();
  const shownKey = useRef(key);
  useLayoutEffect(() => {
    shownKey.current = key;
    if (!ownWrite) cancel();
  }, [key, ownWrite, cancel]);

  const { id } = linked;
  const { a, b } = ahead ?? linked.values;
  // The same object while the numbers stay equal: writing the address must not redraw the stage.
  const values = useMemo(() => ({ a, b }), [a, b]);

  const setValues = useCallback(
    (next: PatternValues): void => {
      setAhead(next);
      schedule(() => {
        // Someone already on the way to another page must not be pulled back.
        if (!isBrowserOnEntry(shownKey.current)) return;
        const link = { search: buildPatternLink({ id, values: next }) };
        void navigate(link, { replace: true, state: SLIDER_WRITE });
      });
    },
    [id, navigate, schedule, setAhead]
  );

  const open = useCallback(
    (next: LinkedPattern): void => {
      // Leave the entry we go away from with its latest values, so Back shows them.
      flush();
      void navigate({ search: buildPatternLink(next) });
    },
    [flush, navigate]
  );

  return { id, values, arrival: navigationType === "POP" ? key : null, open, setValues };
}
