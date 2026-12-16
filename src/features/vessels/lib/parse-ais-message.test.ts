import { describe, expect, it } from "vitest";
import { parseAisMessage } from "./parse-ais-message";

const RECEIVED_AT = 1_700_000_000_000;

describe("parseAisMessage", () => {
  it("converte um PositionReport em atualização de posição", () => {
    const update = parseAisMessage(
      {
        MessageType: "PositionReport",
        MetaData: { MMSI: 710000001, ShipName: "MSC STAR@@@   " },
        Message: {
          PositionReport: { Latitude: -24, Longitude: -46.3, Sog: 12.5, Cog: 90, TrueHeading: 88 },
        },
      },
      RECEIVED_AT,
    );

    expect(update).toEqual({
      mmsi: 710000001,
      updatedAt: RECEIVED_AT,
      latitude: -24,
      longitude: -46.3,
      speedKnots: 12.5,
      course: 90,
      heading: 88,
      name: "MSC STAR",
    });
  });

  it("trata a proa 511 como não disponível", () => {
    const update = parseAisMessage({
      MessageType: "PositionReport",
      MetaData: { MMSI: 1 },
      Message: { PositionReport: { Latitude: -24, Longitude: -46, Sog: 0, Cog: 0, TrueHeading: 511 } },
    });

    expect(update?.heading).toBeNull();
  });

  it("descarta posições inválidas do AIS (lat 91, lon 181)", () => {
    const update = parseAisMessage({
      MessageType: "PositionReport",
      MetaData: { MMSI: 1 },
      Message: { PositionReport: { Latitude: 91, Longitude: 181, Sog: 0, Cog: 0, TrueHeading: 0 } },
    });

    expect(update).toBeNull();
  });

  it("converte ShipStaticData em categoria, nome e destino", () => {
    const update = parseAisMessage(
      {
        MessageType: "ShipStaticData",
        MetaData: { MMSI: 2 },
        Message: { ShipStaticData: { Name: "NORSUL TRADER", Type: 82, Destination: "BRSSZ@@" } },
      },
      RECEIVED_AT,
    );

    expect(update).toEqual({
      mmsi: 2,
      updatedAt: RECEIVED_AT,
      category: "tanker",
      destination: "BRSSZ",
      name: "NORSUL TRADER",
    });
  });

  it.each([null, "texto", { MessageType: "PositionReport" }, { MessageType: "Outro", MetaData: { MMSI: 1 }, Message: {} }])(
    "ignora mensagens inválidas ou não usadas: %j",
    (raw) => {
      expect(parseAisMessage(raw)).toBeNull();
    },
  );
});
