import { Map as MapLibreMap, NavigationControl, type GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import type { VesselFeatureCollection } from "../../vessels/lib/to-geojson";
import { createVesselIcon } from "../lib/vessel-icon";
import { VESSEL_ICON_ID, VESSEL_SOURCE_ID, vesselLayer } from "../lib/vessel-layer";

const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/dark";
const SANTOS_CENTER: [number, number] = [-46.27, -24.1];

interface VesselMapProps {
  geojson: VesselFeatureCollection;
}

export function VesselMap({ geojson }: VesselMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  // Guarda o dado mais recente para aplicar assim que o mapa terminar de carregar.
  const latestGeojsonRef = useRef(geojson);

  // Cria o mapa uma única vez.
  useEffect(() => {
    if (!containerRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: MAP_STYLE_URL,
      center: SANTOS_CENTER,
      zoom: 10.2,
      attributionControl: { compact: true },
    });
    map.addControl(new NavigationControl({ visualizePitch: false }), "top-right");

    map.on("load", () => {
      map.addImage(VESSEL_ICON_ID, createVesselIcon(), { sdf: true });
      map.addSource(VESSEL_SOURCE_ID, { type: "geojson", data: latestGeojsonRef.current });
      map.addLayer(vesselLayer);
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // A cada novo retrato, só os dados da camada mudam: nada de recriar o mapa.
  useEffect(() => {
    latestGeojsonRef.current = geojson;
    const source = mapRef.current?.getSource<GeoJSONSource>(VESSEL_SOURCE_ID);
    source?.setData(geojson);
  }, [geojson]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      role="region"
      aria-label="Mapa do tráfego de embarcações"
    />
  );
}
