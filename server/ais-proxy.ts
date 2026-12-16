/**
 * Proxy WebSocket entre o navegador e o aisstream.io.
 *
 * Por que existe: a chave da API não pode ir para o front-end, e o
 * aisstream.io não aceita conexões diretas do navegador. O proxy abre uma
 * única conexão com o serviço e repassa as mensagens para as abas abertas.
 *
 * Uso: defina AISSTREAM_API_KEY no arquivo .env e rode `npm run proxy`.
 */
import "dotenv/config";
import WebSocket, { WebSocketServer } from "ws";

const AISSTREAM_URL = "wss://stream.aisstream.io/v0/stream";
const PORT = Number(process.env.AIS_PROXY_PORT) || 8787;
const RECONNECT_DELAY_MS = 5000;

/** [[lat, lon] sudoeste, [lat, lon] nordeste]: região do Porto de Santos. */
const BOUNDING_BOX = [
  [-24.15, -46.45],
  [-23.9, -46.15],
];

const apiKey = process.env.AISSTREAM_API_KEY;
if (!apiKey) {
  console.error("Defina AISSTREAM_API_KEY no arquivo .env (veja .env.example).");
  process.exit(1);
}

const server = new WebSocketServer({ port: PORT });
console.log(`Proxy AIS ouvindo em ws://localhost:${PORT}`);

function connectUpstream() {
  const upstream = new WebSocket(AISSTREAM_URL);

  upstream.on("open", () => {
    console.log("Conectado ao aisstream.io");
    upstream.send(
      JSON.stringify({
        APIKey: apiKey,
        BoundingBoxes: [BOUNDING_BOX],
        FilterMessageTypes: ["PositionReport", "ShipStaticData"],
      }),
    );
  });

  upstream.on("message", (data) => {
    const message = data.toString();
    for (const client of server.clients) {
      if (client.readyState === WebSocket.OPEN) client.send(message);
    }
  });

  upstream.on("close", (code, reason) => {
    console.warn(`Conexão com aisstream.io encerrada (${code} ${reason}). Reconectando...`);
    setTimeout(connectUpstream, RECONNECT_DELAY_MS);
  });

  upstream.on("error", (error) => console.error("Erro no aisstream.io:", error.message));
}

connectUpstream();
