import React, { useState } from "react";
import { KeyRound, Eye, EyeOff } from "lucide-react";
import { Modal, Button, inputClass } from "./Modal";
import { SimgeDugmesi } from "./ayarlar";
import { T, fmt } from "../i18n";

interface PasswordModalProps {
  t: T;
  archiveName: string;
  wrong: boolean;
  onSubmit: (password: string | null) => void;
}

export const PasswordModal: React.FC<PasswordModalProps> = ({ t, archiveName, wrong, onSubmit }) => {
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const p = t.password;
  return (
    <Modal
      title={p.title}
      icon={<KeyRound size={16} />}
      onClose={() => onSubmit(null)}
      closeLabel={p.cancel}
      width="max-w-md"
      footer={
        <>
          <Button onClick={() => onSubmit(null)}>{p.cancel}</Button>
          <Button kind="primary" disabled={!value} onClick={() => onSubmit(value)}>
            {p.ok}
          </Button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value) onSubmit(value);
        }}
        className="space-y-3"
      >
        <p className={`text-fs-sm leading-relaxed ${wrong ? "text-danger" : "text-muted2"}`}>
          {wrong ? p.wrong : fmt(p.prompt, { name: archiveName })}
        </p>
        <div className="relative">
          <input
            autoFocus
            type={show ? "text" : "password"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={p.placeholder}
            className={`${inputClass} pr-9 font-mono`}
          />
          <SimgeDugmesi className="sy-alan-simge" simge={show ? EyeOff : Eye} etiket={p.show} onClick={() => setShow((s) => !s)} />
        </div>
      </form>
    </Modal>
  );
};
