/** Work cut into turns: each `next()` is one turn, after which the page can do something else. */
export interface TurnJob {
  /** A turn that ends with "blocked" (nothing can be done yet) sends the job to the back. */
  turns: Iterator<"blocked" | void>;
  /** A job that needs many turns waits until the quick ones are finished. */
  slow: boolean;
}

/** Room after every turn, in milliseconds: about one frame, for input, scrolling and painting. */
const ROOM_BETWEEN_TURNS = 16;

export interface TurnQueue {
  /** Puts a job in line: quick jobs in the order they came, then slow ones. Returns a cancel function. */
  add: (job: TurnJob) => () => void;
}

/**
 * Runs jobs one at a time and turn by turn, with room between turns, so heavy work never holds
 * the page for longer than one turn. A job that throws is reported and the next one goes on.
 */
export function createTurnQueue(): TurnQueue {
  const jobs: TurnJob[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  const scheduleTurn = (): void => {
    if (timer === undefined && jobs.length) timer = setTimeout(runTurn, ROOM_BETWEEN_TURNS);
  };
  const remove = (job: TurnJob): void => {
    const index = jobs.indexOf(job);
    if (index >= 0) jobs.splice(index, 1);
  };
  const runTurn = (): void => {
    timer = undefined;
    const job = jobs.find((j) => !j.slow) ?? jobs[0];
    if (!job) return;
    try {
      const { done, value } = job.turns.next();
      if (done || value === "blocked") remove(job);
      if (!done && value === "blocked") jobs.push(job);
    } catch (error) {
      remove(job);
      reportError(error);
    }
    scheduleTurn();
  };

  return {
    add: (job) => {
      jobs.push(job);
      scheduleTurn();
      return () => remove(job);
    },
  };
}
