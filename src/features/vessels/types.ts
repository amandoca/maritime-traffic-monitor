export type VesselCategory =
  | "cargo"
  | "tanker"
  | "passenger"
  | "fishing"
  | "tug"
  | "other";

export interface Vessel {
  /** Identificador único da embarcação no AIS (Maritime Mobile Service Identity). */
  mmsi: number;
  name: string;
  latitude: number;
  longitude: number;
  /** Velocidade sobre o fundo, em nós. */
  speedKnots: number;
  /** Rumo sobre o fundo, em graus (0 a 360). */
  course: number;
  /** Proa verdadeira, em graus. `null` quando o navio não informa. */
  heading: number | null;
  category: VesselCategory;
  destination: string | null;
  /** Momento da última atualização, em milissegundos (epoch). */
  updatedAt: number;
}

/**
 * Atualização parcial vinda de uma fonte de dados.
 * Mensagens de posição e de dados estáticos chegam separadas no AIS,
 * então cada atualização traz só os campos que conhece.
 */
export type VesselUpdate = Pick<Vessel, "mmsi" | "updatedAt"> &
  Partial<Omit<Vessel, "mmsi" | "updatedAt">>;

export type ConnectionStatus = "connecting" | "open" | "closed" | "error";

export interface VesselSource {
  readonly label: string;
  start(handlers: {
    onUpdates: (updates: VesselUpdate[]) => void;
    onStatus: (status: ConnectionStatus) => void;
  }): void;
  stop(): void;
}
