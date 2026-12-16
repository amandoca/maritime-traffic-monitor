import { describe, expect, it } from "vitest";
import { VesselStore } from "./vessel-store";

describe("VesselStore", () => {
  it("junta mensagens de posição e de dados estáticos do mesmo navio", () => {
    const store = new VesselStore();
    store.applyUpdates([{ mmsi: 1, updatedAt: 1, latitude: -24, longitude: -46 }]);
    store.applyUpdates([{ mmsi: 1, updatedAt: 2, name: "ATLANTIC", category: "cargo" }]);

    expect(store.getPositioned()).toEqual([
      expect.objectContaining({ mmsi: 1, latitude: -24, longitude: -46, name: "ATLANTIC", category: "cargo" }),
    ]);
  });

  it("ignora mensagens atrasadas que chegam fora de ordem", () => {
    const store = new VesselStore();
    store.applyUpdates([{ mmsi: 1, updatedAt: 10, latitude: -24, longitude: -46 }]);
    store.applyUpdates([{ mmsi: 1, updatedAt: 5, latitude: -23, longitude: -45 }]);

    expect(store.getPositioned()[0]).toMatchObject({ latitude: -24, longitude: -46 });
  });

  it("não envia ao mapa navios que ainda não têm posição", () => {
    const store = new VesselStore();
    store.applyUpdates([{ mmsi: 1, updatedAt: 1, name: "SEM POSICAO" }]);

    expect(store.size).toBe(1);
    expect(store.getPositioned()).toEqual([]);
  });

  it("remove navios sem atualização recente", () => {
    const store = new VesselStore();
    store.applyUpdates([
      { mmsi: 1, updatedAt: 1_000, latitude: -24, longitude: -46 },
      { mmsi: 2, updatedAt: 9_000, latitude: -24, longitude: -46 },
    ]);

    store.pruneOlderThan(5_000, 10_000);

    expect(store.getPositioned().map((vessel) => vessel.mmsi)).toEqual([2]);
  });

  it("indica mudança uma única vez por lote", () => {
    const store = new VesselStore();
    expect(store.consumeDirty()).toBe(false);

    store.applyUpdates([{ mmsi: 1, updatedAt: 1, latitude: -24, longitude: -46 }]);

    expect(store.consumeDirty()).toBe(true);
    expect(store.consumeDirty()).toBe(false);
  });
});
