import React, { useEffect, useState } from "react";
import { Loader2, ChevronDown, ChevronRight } from "lucide-react";
import { Modal, Button } from "./Modal";
import { Dugme } from "./ayarlar";
import { T } from "../i18n";
import { formatDuration } from "../format";

export interface ProgressState {
  title: string;
  subject: string;
  percent: number | null;
  file: string;
  files: string[];
  step: number;
  steps: number;
  startedAt: number;
}

// Total percent, elapsed / remaining time and the files 7-Zip reports, like MacRAR's progress window.
export const ProgressModal: React.FC<{ t: T; state: ProgressState; onCancel: () => void }> = ({ t, state, onCancel }) => {
  const [now, setNow] = useState(Date.now());
  const [details, setDetails] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  const elapsed = (now - state.startedAt) / 1000;
  const pct = state.percent;
  const remaining = pct && pct > 0 && pct < 100 ? (elapsed * (100 - pct)) / pct : pct === 100 ? 0 : NaN;
  const stepLabel = state.steps > 1 ? ` (${state.step + 1}/${state.steps})` : "";

  return (
    <Modal
      title={`${state.title}${stepLabel}`}
      icon={<Loader2 size={16} className="animate-spin text-accent-lt" />}
      footer={<Button onClick={onCancel}>{t.progress.cancel}</Button>}
    >
      <div className="space-y-3">
        <div className="text-fs-md text-fg font-medium truncate" title={state.subject}>
          {state.subject}
        </div>
        <div>
          <div className="tarus-ayar-ilerleme" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct ?? undefined}>
            <span className={pct === null ? "w-1/3 animate-pulse" : ""} style={pct === null ? undefined : { width: `${Math.min(100, pct)}%` }} />
          </div>
          <div className="flex items-center justify-between mt-1.5 font-mono text-fs-xs text-muted2">
            <span className="text-accent-lt font-medium">{pct === null ? "" : `${pct}%`}</span>
            <span>
              {t.progress.elapsed}: {formatDuration(elapsed)} · {t.progress.remaining}: {formatDuration(remaining)}
            </span>
          </div>
        </div>
        <div className="text-fs-xs text-muted truncate font-mono" title={state.file}>
          {state.file || t.progress.preparing}
        </div>
        <div>
          <Dugme className="sy-duz" simge={details ? ChevronDown : ChevronRight} onClick={() => setDetails((d) => !d)}>
            {details ? t.progress.hideDetails : t.progress.details} ({state.files.length})
          </Dugme>
          {details && (
            <ul className="mt-2 h-36 overflow-y-auto bg-surface border border-bdr-2 rounded-tok-sm px-3 py-2 font-mono text-fs-xs text-muted2 space-y-0.5">
              {state.files.slice(-300).map((f, i) => (
                <li key={i} className="truncate">
                  {f}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  );
};
