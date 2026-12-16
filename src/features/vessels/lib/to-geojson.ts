import type { FeatureCollection, Point } from "geojson";
import type { Vessel, VesselCategory } from "../types";

export interface VesselFeatureProperties {
  mmsi: number;
  name: string;
  category: VesselCategory;
  /** Ângulo usado para girar o ícone: a proa, ou o rumo quando a proa não existe. */
  rotation: number;
  speedKnots: number;
}

export type VesselFeatureCollection = FeatureCollection<Point, VesselFeatureProperties>;

export function vesselsToGeoJSON(vessels: Vessel[]): VesselFeatureCollection {
  return {
    type: "FeatureCollection",
    features: vessels.map((vessel) => ({
      type: "Feature",
      id: vessel.mmsi,
      geometry: { type: "Point", coordinates: [vessel.longitude, vessel.latitude] },
      properties: {
        mmsi: vessel.mmsi,
        name: vessel.name,
        category: vessel.category,
        rotation: vessel.heading ?? vessel.course,
        speedKnots: vessel.speedKnots,
      },
    })),
  };
}
