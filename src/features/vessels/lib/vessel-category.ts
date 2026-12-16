import type { VesselCategory } from "../types";

/**
 * Converte o código de tipo de navio do AIS (ITU-R M.1371) em uma categoria
 * simplificada para exibição no mapa.
 */
export function getVesselCategory(aisShipType: number | null | undefined): VesselCategory {
  if (aisShipType == null) return "other";
  if (aisShipType === 30) return "fishing";
  if (aisShipType === 31 || aisShipType === 32 || aisShipType === 52) return "tug";
  if (aisShipType >= 60 && aisShipType <= 69) return "passenger";
  if (aisShipType >= 70 && aisShipType <= 79) return "cargo";
  if (aisShipType >= 80 && aisShipType <= 89) return "tanker";
  return "other";
}

export const VESSEL_CATEGORY_LABELS: Record<VesselCategory, string> = {
  cargo: "Carga",
  tanker: "Tanque",
  passenger: "Passageiros",
  fishing: "Pesca",
  tug: "Rebocador",
  other: "Outros",
};

export const VESSEL_CATEGORY_COLORS: Record<VesselCategory, string> = {
  cargo: "#4ade80",
  tanker: "#f87171",
  passenger: "#60a5fa",
  fishing: "#facc15",
  tug: "#c084fc",
  other: "#94a3b8",
};
