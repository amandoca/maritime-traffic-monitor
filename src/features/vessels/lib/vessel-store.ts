import type { Vessel, VesselUpdate } from "../types";

const DEFAULT_VESSEL: Omit<Vessel, "mmsi" | "updatedAt"> = {
  name: "",
  latitude: Number.NaN,
  longitude: Number.NaN,
  speedKnots: 0,
  course: 0,
  heading: null,
  category: "other",
  destination: null,
};

/**
 * Guarda o estado mais recente de cada embarcação fora do React.
 *
 * As mensagens chegam muitas vezes por segundo; mantê-las aqui evita uma
 * re-renderização por mensagem. A interface lê um retrato (snapshot) em
 * intervalos fixos, só quando algo mudou.
 */
export class VesselStore {
  private readonly vessels = new Map<number, Vessel>();
  private dirty = false;

  applyUpdates(updates: VesselUpdate[]): void {
    for (const update of updates) {
      const current = this.vessels.get(update.mmsi);
      // Uma mensagem antiga que chega atrasada não pode sobrescrever uma mais nova.
      if (current && update.updatedAt < current.updatedAt) continue;
      this.vessels.set(update.mmsi, {
        ...DEFAULT_VESSEL,
        ...current,
        ...withoutUndefined(update),
        mmsi: update.mmsi,
        updatedAt: update.updatedAt,
      });
      this.dirty = true;
    }
  }

  /** Remove embarcações sem atualização há mais de `maxAgeMs`. */
  pruneOlderThan(maxAgeMs: number, now = Date.now()): void {
    for (const [mmsi, vessel] of this.vessels) {
      if (now - vessel.updatedAt > maxAgeMs) {
        this.vessels.delete(mmsi);
        this.dirty = true;
      }
    }
  }

  /** Só embarcações que já têm posição conhecida podem ir para o mapa. */
  getPositioned(): Vessel[] {
    return [...this.vessels.values()].filter(
      (vessel) => Number.isFinite(vessel.latitude) && Number.isFinite(vessel.longitude),
    );
  }

  /** Retorna `true` uma vez após qualquer mudança, e zera o indicador. */
  consumeDirty(): boolean {
    const wasDirty = this.dirty;
    this.dirty = false;
    return wasDirty;
  }

  get size(): number {
    return this.vessels.size;
  }
}

function withoutUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined),
  ) as Partial<T>;
}
