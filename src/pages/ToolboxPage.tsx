import { ToolboxMapView } from "@/features/toolbox-map/components/ToolboxMapView";
import { appScrollContentClassName } from "@/shared/theme/appViewLayout";

/** `/toolbox`: the map of 54 procedural methods for nature in games. */
export const ToolboxPage = () => (
  <div className={appScrollContentClassName}>
    <ToolboxMapView />
  </div>
);
