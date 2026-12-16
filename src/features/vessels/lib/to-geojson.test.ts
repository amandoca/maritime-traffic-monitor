import { describe, expect, it } from "vitest";
import type { Vessel } from "../types";
import { vesselsToGeoJSON } from "./to-geojson";

const vessel: Vessel = {
  mmsi: 1,
  name: "LOG-IN PIONEER",
  latitude: -24,
  longitude: -46.3,
  speedKnots: 10,
  course: 45,
  heading: null,
  category: "cargo",
  destination: null,
  updatedAt: 0,
};

describe("vesselsToGeoJSON", () => {
  it("usa [longitude, latitude] na geometria, como manda o GeoJSON", () => {
    const [feature] = vesselsToGeoJSON([vessel]).features;
    expect(feature.geometry.coordinates).toEqual([-46.3, -24]);
  });

  it("gira o ícone pela proa e, sem proa, pelo rumo", () => {
    const [withoutHeading, withHeading] = vesselsToGeoJSON([vessel, { ...vessel, mmsi: 2, heading: 120 }]).features;
    expect(withoutHeading.properties.rotation).toBe(45);
    expect(withHeading.properties.rotation).toBe(120);
  });
});
