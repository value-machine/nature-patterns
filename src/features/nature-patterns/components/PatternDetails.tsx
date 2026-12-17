import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";

interface PatternDetailsProps {
  pattern: NaturePattern;
  cost: string;
}

/** Why the pattern looks natural, what it costs, and what it is good for in a game. */
export const PatternDetails = ({ pattern, cost }: PatternDetailsProps) => (
  <dl className="my-3.5 grid grid-cols-[7.4em_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
    <dt className="text-muted-foreground">Why it works</dt>
    <dd>{pattern.text.why}</dd>
    <dt className="text-muted-foreground">What it costs</dt>
    <dd>{cost}</dd>
    <dt className="text-muted-foreground">Good for</dt>
    <dd>{pattern.text.goodFor}</dd>
  </dl>
);
