import { usePatternPlayground } from "@/features/nature-patterns/hooks/usePatternPlayground";
import { usePatternStage } from "@/features/nature-patterns/hooks/usePatternStage";
import { useWebgl2Support } from "@/features/nature-patterns/hooks/useWebgl2Support";
import { PatternThumbnailGrid } from "@/features/nature-patterns/components/PatternThumbnailGrid";
import { PatternControls } from "@/features/nature-patterns/components/PatternControls";
import { PatternDetails } from "@/features/nature-patterns/components/PatternDetails";
import { PatternCodePanel } from "@/features/nature-patterns/components/PatternCodePanel";

/** The playground: the thumbnails, a big live stage, sliders and the explanation. */
export const NaturePatternsView = () => {
  const playground = usePatternPlayground();
  const { pattern, values, paused } = playground;
  const stage = usePatternStage({ pattern, values, paused });
  const hasWebgl2 = useWebgl2Support();

  const selectAndShow = (id: string): void => {
    playground.select(id);
    const canvas = stage.canvasRef.current;
    if (canvas && window.innerWidth < 1024)
      canvas.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  return (
    <div className="flex w-full flex-col gap-5 py-4 text-left sm:py-6">
      <header className="max-w-[66ch]">
        <h1 className="mb-2 font-heading text-3xl font-semibold sm:text-4xl">
          Patterns from nature
        </h1>
        <p className="text-muted-foreground">
          Every picture is computed live from a short formula, with no photo or painting. Most use
          the same few ingredients: random numbers, distance, folding, repeating. Pick one and move
          the sliders. The interesting part is usually where it breaks.
        </p>
      </header>
      {!hasWebgl2 && (
        <p role="status" className="rounded-md bg-muted p-3 text-sm">
          This browser cannot compute the live shader pictures (they need WebGL 2). The patterns
          made on the processor still work, and every text and formula still applies.
        </p>
      )}
      <PatternThumbnailGrid
        patterns={playground.patterns}
        selectedId={playground.group.id}
        onSelect={selectAndShow}
      />
      <section
        aria-label={pattern.name}
        className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10"
      >
        <canvas
          ref={stage.canvasRef}
          role="img"
          aria-label={`${pattern.name}, computed live`}
          className="block h-[340px] w-full scroll-mt-20 rounded-md bg-muted lg:h-full lg:max-h-[640px] lg:min-h-[440px]"
        />
        <div>
          <h2 className="mb-2 font-heading text-2xl font-semibold">{pattern.name}</h2>
          <p className="mb-2">{pattern.text.how}</p>
          <p className="mb-3 font-serif text-xl italic">{pattern.text.formula}</p>
          <PatternControls
            pattern={pattern}
            modes={playground.modes}
            values={values}
            paused={paused}
            canPause={playground.canPause}
            onSelectMode={playground.select}
            onValuesChange={playground.setValues}
            onPreset={playground.applyPreset}
            onReset={playground.reset}
            onTogglePause={playground.togglePause}
            getLink={playground.getLink}
          />
          <PatternDetails pattern={pattern} cost={stage.cost} />
          <PatternCodePanel pattern={pattern} values={values} />
        </div>
      </section>
    </div>
  );
};
