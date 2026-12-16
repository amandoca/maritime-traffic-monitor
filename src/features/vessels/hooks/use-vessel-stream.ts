import { useEffect, useRef, useState } from "react";
import { vesselsToGeoJSON, type VesselFeatureCollection } from "../lib/to-geojson";
import { VesselStore } from "../lib/vessel-store";
import type { ConnectionStatus, VesselSource } from "../types";

/** De quanto em quanto tempo a tela é atualizada, mesmo que cheguem mais mensagens. */
const FLUSH_INTERVAL_MS = 1000;
/** Navios sem sinal há mais de 30 minutos saem do mapa. */
const STALE_AFTER_MS = 30 * 60 * 1000;

export interface VesselStreamState {
  geojson: VesselFeatureCollection;
  vesselCount: number;
  status: ConnectionStatus;
  lastFlushAt: number | null;
}

const EMPTY: VesselFeatureCollection = { type: "FeatureCollection", features: [] };

/**
 * Conecta a uma fonte de embarcações e entrega um retrato para o mapa.
 *
 * Decisão de performance: as mensagens vão para um `VesselStore` fora do
 * React, e o estado só é atualizado a cada `FLUSH_INTERVAL_MS`. Assim,
 * centenas de mensagens por segundo viram no máximo uma renderização por segundo.
 */
export function useVesselStream(source: VesselSource): VesselStreamState {
  const storeRef = useRef<VesselStore | null>(null);
  storeRef.current ??= new VesselStore();

  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [snapshot, setSnapshot] = useState<Omit<VesselStreamState, "status">>({
    geojson: EMPTY,
    vesselCount: 0,
    lastFlushAt: null,
  });

  useEffect(() => {
    const store = storeRef.current!;

    source.start({
      onUpdates: (updates) => store.applyUpdates(updates),
      onStatus: setStatus,
    });

    const flushTimer = setInterval(() => {
      store.pruneOlderThan(STALE_AFTER_MS);
      if (!store.consumeDirty()) return;

      const vessels = store.getPositioned();
      setSnapshot({
        geojson: vesselsToGeoJSON(vessels),
        vesselCount: vessels.length,
        lastFlushAt: Date.now(),
      });
    }, FLUSH_INTERVAL_MS);

    return () => {
      clearInterval(flushTimer);
      source.stop();
    };
  }, [source]);

  return { ...snapshot, status };
}
