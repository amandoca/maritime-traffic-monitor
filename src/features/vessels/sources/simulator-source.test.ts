import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { VesselUpdate } from "../types";
import { SIMULATION_AREA, createSimulatorSource } from "./simulator-source";

/** Gerador pseudoaleatório previsível, para o teste dar sempre o mesmo resultado. */
function seededRandom(seed = 42) {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

describe("createSimulatorSource", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("envia todos os navios no primeiro lote, com dados completos", () => {
    const batches: VesselUpdate[][] = [];
    const source = createSimulatorSource({ vesselCount: 50, random: seededRandom() });

    source.start({ onUpdates: (updates) => batches.push(updates), onStatus: () => {} });

    expect(batches[0]).toHaveLength(50);
    expect(batches[0][0]).toHaveProperty("category");
    source.stop();
  });

  it("mantém os navios dentro da área de fundeio, no mar com o passar do tempo", () => {
    let latest = new Map<number, VesselUpdate>();
    const source = createSimulatorSource({ vesselCount: 100, timeScale: 600, random: seededRandom() });

    source.start({
      onUpdates: (updates) => {
        latest = new Map([...latest, ...updates.map((update) => [update.mmsi, update] as const)]);
      },
      onStatus: () => {},
    });
    vi.advanceTimersByTime(60_000);
    source.stop();

    for (const update of latest.values()) {
      expect(update.latitude).toBeGreaterThanOrEqual(SIMULATION_AREA.south);
      expect(update.latitude).toBeLessThanOrEqual(SIMULATION_AREA.north);
      expect(update.longitude).toBeGreaterThanOrEqual(SIMULATION_AREA.west);
      expect(update.longitude).toBeLessThanOrEqual(SIMULATION_AREA.east);
    }
  });

  it("para de enviar atualizações depois de stop()", () => {
    const onUpdates = vi.fn();
    const source = createSimulatorSource({ vesselCount: 10, random: seededRandom() });

    source.start({ onUpdates, onStatus: () => {} });
    source.stop();
    onUpdates.mockClear();
    vi.advanceTimersByTime(5_000);

    expect(onUpdates).not.toHaveBeenCalled();
  });
});
