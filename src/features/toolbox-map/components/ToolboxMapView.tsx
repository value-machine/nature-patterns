import { useToolboxMap } from "@/features/toolbox-map/hooks/useToolboxMap";
import { ToolboxMethodRow } from "@/features/toolbox-map/components/ToolboxMethodRow";
import { ChoiceButtonGroup } from "@/components/common/ChoiceButtonGroup";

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
      <ChoiceButtonGroup
        aria-label="Filter methods"
        options={filters}
        value={filter}
        onValueChange={setFilter}
      />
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
