import type { ConnectionStatus } from "../features/vessels/types";

const STATUS_LABELS: Record<ConnectionStatus, string> = {
  connecting: "Conectando",
  open: "Ao vivo",
  closed: "Reconectando",
  error: "Erro de conexão",
};

const STATUS_DOT_CLASSES: Record<ConnectionStatus, string> = {
  connecting: "bg-amber-400",
  open: "bg-emerald-400",
  closed: "bg-amber-400",
  error: "bg-red-500",
};

interface StatusBarProps {
  sourceLabel: string;
  status: ConnectionStatus;
  vesselCount: number;
  lastFlushAt: number | null;
}

export function StatusBar({ sourceLabel, status, vesselCount, lastFlushAt }: StatusBarProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-slate-800 bg-slate-950 px-4 py-3">
      <div>
        <h1 className="text-base font-semibold tracking-tight text-slate-100">
          Monitor de Tráfego Marítimo
        </h1>
        <p className="text-xs text-slate-400">Porto de Santos · {sourceLabel}</p>
      </div>

      <dl className="flex items-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <dt className="sr-only">Conexão</dt>
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${STATUS_DOT_CLASSES[status]}`} />
          <dd role="status" className="text-slate-200">
            {STATUS_LABELS[status]}
          </dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="text-slate-400">Embarcações</dt>
          <dd className="font-mono text-slate-100 tabular-nums">{vesselCount}</dd>
        </div>
        <div className="hidden items-baseline gap-2 sm:flex">
          <dt className="text-slate-400">Atualizado</dt>
          <dd className="font-mono text-slate-100 tabular-nums">
            {lastFlushAt ? new Date(lastFlushAt).toLocaleTimeString("pt-BR") : "—"}
          </dd>
        </div>
      </dl>
    </header>
  );
}
