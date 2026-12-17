/** Where a method runs: once on the processor, every frame on the GPU, a small GPU grid with memory, every game tick on the processor, or offline. */
export type ToolboxWhere = "once" | "frame" | "memory" | "tick" | "offline";

/** 1 = fits easily every frame, 2 = needs care on a phone, 3 = only once or far from the player. */
export type ToolboxWeight = 1 | 2 | 3;

export interface ToolboxMethod {
  name: string;
  makes: string;
  where: ToolboxWhere;
  weight: ToolboxWeight;
  /** Whether a live example is in this app's pattern playground. */
  live: boolean;
  /** Optional extra remark. */
  note?: string;
}

export interface ToolboxFamily {
  name: string;
  methods: ToolboxMethod[];
}

export type ToolboxFilter = "all" | "live" | "light" | "once";
