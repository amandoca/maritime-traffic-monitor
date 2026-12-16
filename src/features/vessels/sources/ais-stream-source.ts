import { parseAisMessage } from "../lib/parse-ais-message";
import type { VesselSource, VesselUpdate } from "../types";

const RECONNECT_DELAY_MS = 3000;

/**
 * Recebe dados reais de AIS pelo proxy local (`server/ais-proxy.ts`).
 *
 * O navegador não fala direto com o aisstream.io: a chave da API ficaria
 * exposta no front-end e o serviço não aceita conexões vindas do browser.
 */
export function createAisStreamSource(proxyUrl: string): VesselSource {
  let socket: WebSocket | undefined;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  return {
    label: "AIS ao vivo (aisstream.io)",
    start({ onUpdates, onStatus }) {
      stopped = false;

      const connect = () => {
        onStatus("connecting");
        socket = new WebSocket(proxyUrl);

        socket.onopen = () => onStatus("open");
        socket.onerror = () => onStatus("error");
        socket.onclose = () => {
          if (stopped) return;
          onStatus("closed");
          reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
        };
        socket.onmessage = (event) => {
          const update = parseSafely(event.data);
          if (update) onUpdates([update]);
        };
      };

      connect();
    },
    stop() {
      stopped = true;
      clearTimeout(reconnectTimer);
      socket?.close();
    },
  };
}

function parseSafely(data: unknown): VesselUpdate | null {
  if (typeof data !== "string") return null;
  try {
    return parseAisMessage(JSON.parse(data));
  } catch {
    return null;
  }
}
