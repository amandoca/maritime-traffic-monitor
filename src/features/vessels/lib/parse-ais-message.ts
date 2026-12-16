import type { VesselUpdate } from "../types";
import { getVesselCategory } from "./vessel-category";

/**
 * Formato (simplificado) das mensagens do aisstream.io.
 * Documentação: https://aisstream.io/documentation
 */
interface AisStreamMessage {
  MessageType: string;
  MetaData: {
    MMSI: number;
    ShipName?: string;
    latitude?: number;
    longitude?: number;
    time_utc?: string;
  };
  Message: {
    PositionReport?: {
      Latitude: number;
      Longitude: number;
      Sog: number;
      Cog: number;
      TrueHeading: number;
    };
    ShipStaticData?: {
      Name?: string;
      Type?: number;
      Destination?: string;
    };
  };
}

/** O AIS usa 511 para "proa não disponível". */
const HEADING_NOT_AVAILABLE = 511;

/**
 * Converte uma mensagem bruta do aisstream.io em uma atualização de embarcação.
 * Retorna `null` para mensagens inválidas ou de tipos que não usamos.
 */
export function parseAisMessage(raw: unknown, receivedAt = Date.now()): VesselUpdate | null {
  if (!isAisStreamMessage(raw)) return null;

  const { MessageType, MetaData, Message } = raw;
  const name = cleanText(MetaData.ShipName);

  if (MessageType === "PositionReport" && Message.PositionReport) {
    const report = Message.PositionReport;
    if (!isValidPosition(report.Latitude, report.Longitude)) return null;

    return {
      mmsi: MetaData.MMSI,
      updatedAt: receivedAt,
      latitude: report.Latitude,
      longitude: report.Longitude,
      speedKnots: report.Sog,
      course: report.Cog,
      heading: report.TrueHeading === HEADING_NOT_AVAILABLE ? null : report.TrueHeading,
      ...(name ? { name } : {}),
    };
  }

  if (MessageType === "ShipStaticData" && Message.ShipStaticData) {
    const data = Message.ShipStaticData;
    return {
      mmsi: MetaData.MMSI,
      updatedAt: receivedAt,
      category: getVesselCategory(data.Type),
      destination: cleanText(data.Destination) || null,
      ...(cleanText(data.Name) || name ? { name: cleanText(data.Name) || name } : {}),
    };
  }

  return null;
}

function isAisStreamMessage(value: unknown): value is AisStreamMessage {
  if (typeof value !== "object" || value === null) return false;
  const message = value as Partial<AisStreamMessage>;
  return (
    typeof message.MessageType === "string" &&
    typeof message.MetaData?.MMSI === "number" &&
    typeof message.Message === "object"
  );
}

/** Latitude 91 e longitude 181 são os valores de "não disponível" do AIS. */
function isValidPosition(latitude: number, longitude: number): boolean {
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
}

/** Nomes no AIS vêm com espaços e "@" de preenchimento. */
function cleanText(value: string | undefined): string {
  return (value ?? "").replace(/@+/g, "").trim();
}
