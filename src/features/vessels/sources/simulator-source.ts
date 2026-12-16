import type { VesselCategory, VesselSource, VesselUpdate } from "../types";

/**
 * Área de fundeio em frente ao Porto de Santos (aproximada), só no mar.
 * Os navios simulados nascem e circulam aqui para não aparecerem sobre a terra.
 */
export const SIMULATION_AREA = {
  south: -24.25,
  north: -24.04,
  west: -46.42,
  east: -46.12,
};

const CATEGORIES: VesselCategory[] = ["cargo", "cargo", "cargo", "tanker", "tanker", "passenger", "fishing", "tug", "other"];
const NAME_PREFIXES = ["MSC", "MAERSK", "CMA CGM", "LOG-IN", "NORSUL", "ATLANTIC", "SANTOS", "SAO PAULO", "BRASIL"];
const NAME_SUFFIXES = ["STAR", "OCEAN", "TRADER", "SPIRIT", "EXPRESS", "PIONEER", "HORIZON", "BREEZE"];

const KNOTS_TO_DEGREES_PER_SECOND = 1 / 60 / 3600; // 1 nó ≈ 1 minuto de latitude por hora

interface SimulatedVessel {
  mmsi: number;
  name: string;
  category: VesselCategory;
  latitude: number;
  longitude: number;
  speedKnots: number;
  course: number;
}

export interface SimulatorOptions {
  vesselCount: number;
  /** Intervalo entre lotes de atualizações, em ms. */
  tickMs?: number;
  /** Fator de aceleração do tempo, para o movimento ficar visível. */
  timeScale?: number;
  random?: () => number;
}

/**
 * Gera embarcações fictícias se movendo perto de Santos.
 *
 * Serve para desenvolver sem chave de API e para testes de carga:
 * dá para simular milhares de navios mudando `vesselCount`.
 */
export function createSimulatorSource({
  vesselCount,
  tickMs = 500,
  timeScale = 30,
  random = Math.random,
}: SimulatorOptions): VesselSource {
  let timer: ReturnType<typeof setInterval> | undefined;
  const vessels = Array.from({ length: vesselCount }, (_, index) => createVessel(index, random));

  return {
    label: `Simulador (${vesselCount} navios)`,
    start({ onUpdates, onStatus }) {
      onStatus("open");
      // Primeiro lote com os dados completos de todos os navios.
      onUpdates(vessels.map((vessel) => toUpdate(vessel, Date.now(), true)));

      timer = setInterval(() => {
        const now = Date.now();
        const elapsedSeconds = (tickMs / 1000) * timeScale;
        // Como no AIS real, nem todo navio reporta a cada instante.
        const updates: VesselUpdate[] = [];
        for (const vessel of vessels) {
          moveVessel(vessel, elapsedSeconds, random);
          if (random() < 0.3) updates.push(toUpdate(vessel, now, false));
        }
        onUpdates(updates);
      }, tickMs);
    },
    stop() {
      clearInterval(timer);
      timer = undefined;
    },
  };
}

function createVessel(index: number, random: () => number): SimulatedVessel {
  const category = CATEGORIES[Math.floor(random() * CATEGORIES.length)];
  const isAnchored = random() < 0.35;
  return {
    mmsi: 710_000_000 + index,
    name: `${pick(NAME_PREFIXES, random)} ${pick(NAME_SUFFIXES, random)} ${index + 1}`,
    category,
    latitude: lerp(SIMULATION_AREA.south, SIMULATION_AREA.north, random()),
    longitude: lerp(SIMULATION_AREA.west, SIMULATION_AREA.east, random()),
    speedKnots: isAnchored ? 0 : lerp(4, category === "passenger" ? 20 : 14, random()),
    course: random() * 360,
  };
}

export function moveVessel(vessel: SimulatedVessel, elapsedSeconds: number, random: () => number): void {
  if (vessel.speedKnots === 0) return;

  // Pequena variação de rumo para o trajeto não ser uma linha reta.
  vessel.course = normalizeDegrees(vessel.course + (random() - 0.5) * 4);

  const distance = vessel.speedKnots * KNOTS_TO_DEGREES_PER_SECOND * elapsedSeconds;
  const radians = (vessel.course * Math.PI) / 180;
  vessel.latitude += distance * Math.cos(radians);
  vessel.longitude += (distance * Math.sin(radians)) / Math.cos((vessel.latitude * Math.PI) / 180);

  // Ao sair da área, o navio faz a volta.
  if (
    vessel.latitude < SIMULATION_AREA.south ||
    vessel.latitude > SIMULATION_AREA.north ||
    vessel.longitude < SIMULATION_AREA.west ||
    vessel.longitude > SIMULATION_AREA.east
  ) {
    vessel.course = normalizeDegrees(vessel.course + 180);
    vessel.latitude = clamp(vessel.latitude, SIMULATION_AREA.south, SIMULATION_AREA.north);
    vessel.longitude = clamp(vessel.longitude, SIMULATION_AREA.west, SIMULATION_AREA.east);
  }
}

function toUpdate(vessel: SimulatedVessel, now: number, includeStaticData: boolean): VesselUpdate {
  return {
    mmsi: vessel.mmsi,
    updatedAt: now,
    latitude: vessel.latitude,
    longitude: vessel.longitude,
    speedKnots: Math.round(vessel.speedKnots * 10) / 10,
    course: Math.round(vessel.course),
    heading: Math.round(vessel.course),
    ...(includeStaticData ? { name: vessel.name, category: vessel.category, destination: "BRSSZ" } : {}),
  };
}

const lerp = (min: number, max: number, t: number) => min + (max - min) * t;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const normalizeDegrees = (degrees: number) => ((degrees % 360) + 360) % 360;
const pick = <T,>(items: T[], random: () => number) => items[Math.floor(random() * items.length)];
