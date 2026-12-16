import { useState } from "react";
import { StatusBar } from "./components/status-bar";
import { VesselLegend } from "./components/vessel-legend";
import { VesselMap } from "./features/map/components/vessel-map";
import { useVesselStream } from "./features/vessels/hooks/use-vessel-stream";
import { createVesselSourceFromEnv } from "./features/vessels/sources";

export default function App() {
  // A fonte é criada uma vez; recriar a cada render reabriria a conexão.
  const [source] = useState(() => createVesselSourceFromEnv());
  const { geojson, vesselCount, status, lastFlushAt } = useVesselStream(source);

  return (
    <div className="flex h-dvh flex-col bg-slate-950 text-slate-100">
      <StatusBar
        sourceLabel={source.label}
        status={status}
        vesselCount={vesselCount}
        lastFlushAt={lastFlushAt}
      />
      <main className="relative flex-1">
        <VesselMap geojson={geojson} />
        <VesselLegend />
      </main>
    </div>
  );
}
