import { NaturePatternsView } from "@/features/nature-patterns/components/NaturePatternsView";
import { appScrollContentClassName } from "@/shared/theme/appViewLayout";

/** `/`: the twelve live nature patterns. */
export const HomePage = () => (
  <div className={appScrollContentClassName}>
    <NaturePatternsView />
  </div>
);
