import { useMemo, useState } from "react";
import type {
  ToolboxFamily,
  ToolboxFilter,
} from "@/features/toolbox-map/types/toolboxMethod.types";
import {
  TOOLBOX_FAMILIES,
  TOOLBOX_FILTERS,
  TOOLBOX_WEIGHT_LABEL,
  TOOLBOX_WHERE_LABEL,
  filterToolboxFamilies,
} from "@/features/toolbox-map/services/toolboxMethods";

const METHOD_COUNT = TOOLBOX_FAMILIES.reduce((sum, family) => sum + family.methods.length, 0);

/** The toolbox list, its filter buttons and the labels the rows show. */
export function useToolboxMap() {
  const [filter, setFilter] = useState<ToolboxFilter>("all");
  const families: ToolboxFamily[] = useMemo(
    () => filterToolboxFamilies(TOOLBOX_FAMILIES, filter),
    [filter]
  );
  return {
    filter,
    setFilter,
    filters: TOOLBOX_FILTERS,
    families,
    whereLabel: TOOLBOX_WHERE_LABEL,
    weightLabel: TOOLBOX_WEIGHT_LABEL,
    methodCount: METHOD_COUNT,
  };
}
