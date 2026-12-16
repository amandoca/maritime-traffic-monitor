import type { VesselSource } from "../types";
import { createAisStreamSource } from "./ais-stream-source";
import { createSimulatorSource } from "./simulator-source";

/**
 * Escolhe a fonte de dados pelas variáveis de ambiente.
 * O padrão é o simulador, para o projeto rodar sem nenhuma configuração.
 */
export function createVesselSourceFromEnv(env: ImportMetaEnv = import.meta.env): VesselSource {
  if (env.VITE_DATA_SOURCE === "live") {
    return createAisStreamSource(env.VITE_AIS_PROXY_URL || "ws://localhost:8787");
  }
  const vesselCount = Number(env.VITE_SIMULATOR_VESSELS) || 300;
  return createSimulatorSource({ vesselCount });
}
