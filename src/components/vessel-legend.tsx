import {
  VESSEL_CATEGORY_COLORS,
  VESSEL_CATEGORY_LABELS,
} from "../features/vessels/lib/vessel-category";
import type { VesselCategory } from "../features/vessels/types";

const CATEGORIES = Object.keys(VESSEL_CATEGORY_LABELS) as VesselCategory[];

export function VesselLegend() {
  return (
    <section
      aria-labelledby="legend-title"
      className="absolute bottom-6 left-4 rounded-lg border border-slate-800 bg-slate-950/90 px-4 py-3 shadow-lg backdrop-blur"
    >
      <h2 id="legend-title" className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Tipo de embarcação
      </h2>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-1.5 text-sm text-slate-200">
        {CATEGORIES.map((category) => (
          <li key={category} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: VESSEL_CATEGORY_COLORS[category] }}
            />
            {VESSEL_CATEGORY_LABELS[category]}
          </li>
        ))}
      </ul>
    </section>
  );
}
