import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createTurnQueue,
  type TurnJob,
} from "@/features/nature-patterns/thumbnail-painting/services/turnQueue";

describe("createTurnQueue", () => {
  let log: string[];
  const job = (name: string, turns: number, slow = false): TurnJob => ({
    slow,
    turns: (function* () {
      for (let i = 1; i <= turns; i++) {
        log.push(`${name}${i}`);
        if (i < turns) yield;
      }
    })(),
  });

  beforeEach(() => {
    log = [];
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("should run one turn at a time and finish a job before the next when jobs wait", () => {
    const queue = createTurnQueue();
    queue.add(job("a", 2));
    queue.add(job("b", 1));
    expect(log).toEqual([]);
    vi.advanceTimersToNextTimer();
    expect(log).toEqual(["a1"]);
    vi.runAllTimers();
    expect(log).toEqual(["a1", "a2", "b1"]);
  });

  it("should let quick jobs go first when a slow job came earlier", () => {
    const queue = createTurnQueue();
    queue.add(job("slow", 2, true));
    queue.add(job("quick", 1));
    vi.runAllTimers();
    expect(log).toEqual(["quick1", "slow1", "slow2"]);
  });

  it("should let the others go first when a job is blocked", () => {
    const queue = createTurnQueue();
    const turns = (function* () {
      yield "blocked" as const;
      log.push("unblocked");
    })();
    queue.add({ slow: false, turns });
    queue.add(job("b", 1));
    vi.runAllTimers();
    expect(log).toEqual(["b1", "unblocked"]);
  });

  it("should skip a job when it is cancelled", () => {
    const queue = createTurnQueue();
    queue.add(job("a", 3))();
    queue.add(job("b", 1));
    vi.runAllTimers();
    expect(log).toEqual(["b1"]);
  });

  it("should report the error and go on when a job throws", () => {
    const report = vi.fn();
    vi.stubGlobal("reportError", report);
    const queue = createTurnQueue();
    const failure = new Error("broken shader");
    queue.add({
      slow: false,
      turns: {
        next: () => {
          throw failure;
        },
      },
    });
    queue.add(job("b", 1));
    vi.runAllTimers();
    expect(report).toHaveBeenCalledWith(failure);
    expect(log).toEqual(["b1"]);
  });
});
