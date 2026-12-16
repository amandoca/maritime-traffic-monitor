import type { ExpressionSpecification, SymbolLayerSpecification } from "maplibre-gl";
import { VESSEL_CATEGORY_COLORS } from "../../vessels/lib/vessel-category";
import type { VesselCategory } from "../../vessels/types";

export const VESSEL_SOURCE_ID = "vessels";
export const VESSEL_LAYER_ID = "vessels-icons";
export const VESSEL_ICON_ID = "vessel-arrow";

const categoryColorExpression: ExpressionSpecification = [
  "match",
  ["get", "category"],
  ...Object.entries(VESSEL_CATEGORY_COLORS).flatMap(([category, color]) => [
    category as VesselCategory,
    color,
  ]),
  VESSEL_CATEGORY_COLORS.other,
] as unknown as ExpressionSpecification;

/**
 * Camada de símbolos desenhada pela GPU (WebGL), não um elemento HTML por navio.
 * Para mover os navios basta trocar os dados da fonte com `setData`.
 */
export const vesselLayer: SymbolLayerSpecification = {
  id: VESSEL_LAYER_ID,
  type: "symbol",
  source: VESSEL_SOURCE_ID,
  layout: {
    "icon-image": VESSEL_ICON_ID,
    "icon-size": ["interpolate", ["linear"], ["zoom"], 8, 0.45, 14, 0.9],
    "icon-rotate": ["get", "rotation"],
    "icon-rotation-alignment": "map",
    "icon-allow-overlap": true,
    "icon-ignore-placement": true,
  },
  paint: {
    "icon-color": categoryColorExpression,
    "icon-halo-color": "#0b1120",
    "icon-halo-width": 1,
  },
};
