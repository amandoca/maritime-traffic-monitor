/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "simulator" (padrão) ou "live". */
  readonly VITE_DATA_SOURCE?: string;
  readonly VITE_SIMULATOR_VESSELS?: string;
  readonly VITE_AIS_PROXY_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
