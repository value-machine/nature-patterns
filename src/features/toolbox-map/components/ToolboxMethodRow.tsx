import type { ToolboxMethod } from "@/features/toolbox-map/types/toolboxMethod.types";
import { cn } from "@/shared/utils/cn";

interface ToolboxMethodRowProps {
  method: ToolboxMethod;
  whereText: string;
  weightText: string;
}

const WEIGHT_CLASS = { 1: "text-success", 2: "text-warning", 3: "text-destructive" } as const;

/** One method: name, what it makes, where it runs and how heavy it is. */
export const ToolboxMethodRow = ({ method, whereText, weightText }: ToolboxMethodRowProps) => (
  <li className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 border-b border-border py-2.5 md:grid-cols-[minmax(0,13em)_minmax(0,1fr)_10.5em_5em]">
    <span>
      <b className={cn("font-bold", method.live && "text-primary")}>{method.name}</b>
      {method.live && (
        <small className="block text-xs text-muted-foreground">live in this app</small>
      )}
    </span>
    <span className="col-span-full row-start-2 md:col-span-1 md:row-start-auto">
      {method.makes}
      {method.note && <span className="text-sm text-muted-foreground"> ({method.note})</span>}
    </span>
    <span className="hidden text-sm text-muted-foreground md:inline">{whereText}</span>
    <span className={cn("text-sm font-bold", WEIGHT_CLASS[method.weight])}>
      {weightText}
      <span className="block text-xs font-normal text-muted-foreground md:hidden">{whereText}</span>
    </span>
  </li>
);
