import { useToolboxMap } from "@/features/toolbox-map/hooks/useToolboxMap";
import { ToolboxMethodRow } from "@/features/toolbox-map/components/ToolboxMethodRow";
import { cn } from "@/shared/utils/cn";

/** The whole toolbox: methods for making nature from maths, filterable. */
export const ToolboxMapView = () => {
  const { filter, setFilter, filters, families, whereLabel, weightLabel, methodCount } =
    useToolboxMap();
  return (
    <div className="flex w-full flex-col gap-4 py-4 text-left sm:py-6">
      <header className="max-w-[66ch]">
        <h1 className="mb-2 font-heading text-3xl font-semibold sm:text-4xl">
          The whole toolbox: {methodCount} methods
        </h1>
        <p className="text-muted-foreground">
          These are the methods games use today to make nature from maths cheaply. Each says what it
          makes, where it runs, and how heavy it is. Highlighted rows have a live example in this
          app.
        </p>
      </header>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter methods">
        {filters.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={cn(
              "min-h-11 cursor-pointer rounded-button border px-4 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
              filter === id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-foreground bg-transparent text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {families.map((family) => (
        <section key={family.name} className="mt-4">
          <h2 className="mb-1 border-b-2 border-border pb-1.5 font-heading text-xl font-semibold">
            {family.name}
          </h2>
          <ul>
            {family.methods.map((method) => (
              <ToolboxMethodRow
                key={method.name}
                method={method}
                whereText={whereLabel[method.where]}
                weightText={weightLabel[method.weight]}
              />
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-4 max-w-[66ch] text-sm text-muted-foreground">
        Weight: <b>light</b> fits easily every frame, <b>medium</b> needs care on a phone,{" "}
        <b>heavy</b> only once or far from the player. &ldquo;Once&rdquo; also means once per area
        as the world loads, on a worker so the game keeps running.
      </p>
    </div>
  );
};
