import React, { useState } from "react";
import { CircleCheck, Info, TriangleAlert, CircleHelp } from "lucide-react";
import { Modal, Button } from "./Modal";
import { Dugme } from "./ayarlar";
import { T } from "../i18n";

export interface Choice<V extends string = string> {
  label: string;
  value: V;
  kind?: "primary" | "secondary" | "danger";
}

export interface ChoiceRequest {
  title: string;
  text?: string;
  items?: string[];
  details?: string;
  tone?: "info" | "success" | "error" | "question";
  choices: Choice[];
  cancelValue?: string;
}

const TONE_ICON = {
  info: <Info size={16} className="text-accent-lt" />,
  success: <CircleCheck size={16} className="text-success" />,
  error: <TriangleAlert size={16} className="text-danger" />,
  question: <CircleHelp size={16} className="text-accent-lt" />,
};

// Message / question dialog: errors with 7-Zip output, overwrite and "archive exists" questions, confirmations.
export const ChoiceModal: React.FC<{ t: T; req: ChoiceRequest; onChoose: (value: string | null) => void }> = ({ t, req, onChoose }) => {
  const [showDetails, setShowDetails] = useState(false);
  return (
    <Modal
      title={req.title}
      icon={TONE_ICON[req.tone || "info"]}
      onClose={() => onChoose(req.cancelValue ?? null)}
      width="max-w-md"
      footer={req.choices.map((c, i) => (
        <Button key={c.value} kind={c.kind || "secondary"} autoFocus={i === req.choices.length - 1} onClick={() => onChoose(c.value)}>
          {c.label}
        </Button>
      ))}
    >
      <div className="space-y-3">
        {req.text && <p className="text-fs-sm text-muted2 leading-relaxed whitespace-pre-line select-text">{req.text}</p>}
        {req.items && req.items.length > 0 && (
          <ul className="max-h-32 overflow-y-auto bg-surface border border-bdr-2 rounded-tok-sm px-3 py-2 space-y-0.5 font-mono text-fs-xs text-muted2">
            {req.items.slice(0, 200).map((it) => (
              <li key={it} className="truncate">
                {it}
              </li>
            ))}
          </ul>
        )}
        {req.details && (
          <div>
            <Dugme className="sy-duz" onClick={() => setShowDetails((s) => !s)}>
              {showDetails ? t.result.hideDetails : t.result.showDetails}
            </Dugme>
            {showDetails && (
              <pre className="mt-2 max-h-48 overflow-auto bg-surface border border-bdr-1 rounded-tok-sm p-2 text-fs-tiny text-muted whitespace-pre-wrap select-text">
                {req.details}
              </pre>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
