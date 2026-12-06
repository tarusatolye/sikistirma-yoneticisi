import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Folder,
  File,
  FileText,
  FileImage,
  FileAudio,
  FileVideo,
  FileArchive,
  FileCode,
  FileSpreadsheet,
  Lock,
  ArrowUp,
  ChevronUp,
  ChevronDown,
  FolderOutput,
  FolderInput,
  Trash2,
  Copy,
  ExternalLink,
  PackageOpen,
} from "lucide-react";
import { TreeNode } from "../tree";
import { T } from "../i18n";
import { Lang } from "../types";
import { formatDate, formatSize } from "../format";

// The name column takes the remaining width; the others are resizable and remembered, like the download list.
type ColKey = "encrypted" | "size" | "packed" | "ratio" | "mtime" | "crc";
export type SortKey = "name" | ColKey;
const FIXED: ColKey[] = ["encrypted", "size", "packed", "ratio", "mtime", "crc"];
const DEFAULT_WIDTHS: Record<ColKey, number> = { encrypted: 62, size: 96, packed: 96, ratio: 62, mtime: 136, crc: 88 };
const MIN_WIDTHS: Record<ColKey, number> = { encrypted: 44, size: 64, packed: 64, ratio: 48, mtime: 90, crc: 60 };
const NAME_MIN_WIDTH = 200;
// Dar pencerede (780 px) sütunlar öncelik sırasıyla gizlenir; ad sütunu en az NAME_MIN_WIDTH kalır.
const COL_PRIORITY: ColKey[] = ["size", "mtime", "encrypted", "ratio", "packed", "crc"];
const WIDTHS_KEY = "sy-column-widths";
const SORT_KEY = "sy-sort";

function loadWidths(): Record<ColKey, number> {
  try {
    const saved = JSON.parse(localStorage.getItem(WIDTHS_KEY) || "null");
    if (saved && typeof saved === "object") {
      const w = { ...DEFAULT_WIDTHS };
      for (const k of FIXED) if (typeof saved[k] === "number") w[k] = Math.max(MIN_WIDTHS[k], saved[k]);
      return w;
    }
  } catch {}
  return { ...DEFAULT_WIDTHS };
}

function loadSort(): { key: SortKey; asc: boolean } {
  try {
    const saved = JSON.parse(localStorage.getItem(SORT_KEY) || "null");
    if (saved && typeof saved.key === "string") return { key: saved.key, asc: saved.asc !== false };
  } catch {}
  return { key: "name", asc: true };
}

const EXT_ICONS: [RegExp, React.FC<{ size?: number; className?: string }>][] = [
  [/\.(png|jpe?g|gif|bmp|webp|svg|heic|tiff?|ico|psd)$/i, FileImage],
  [/\.(mp3|wav|flac|aac|ogg|m4a|wma|opus)$/i, FileAudio],
  [/\.(mp4|mkv|avi|mov|wmv|flv|webm|m4v)$/i, FileVideo],
  [/\.(zip|rar|7z|tar|gz|tgz|bz2|xz|zst|cab|iso|r\d\d|\d{3})$/i, FileArchive],
  [/\.(js|ts|tsx|jsx|json|html?|css|py|swift|c|cpp|h|java|go|rs|sh|xml|yml|yaml|cjs|mjs)$/i, FileCode],
  [/\.(xls|xlsx|csv|ods|numbers)$/i, FileSpreadsheet],
  [/\.(txt|md|pdf|docx?|rtf|odt|pages|epub)$/i, FileText],
];

function iconFor(node: TreeNode) {
  if (node.isDir) return <Folder size={16} className="text-violet-400 shrink-0" />;
  const hit = EXT_ICONS.find(([re]) => re.test(node.name));
  const Icon = hit ? hit[1] : File;
  return <Icon size={16} className="text-[var(--muted)] shrink-0" />;
}

export type ContextAction = "open" | "extractTo" | "extractHere" | "delete" | "copyName";

interface ArchiveTableProps {
  t: T;
  lang: Lang;
  rows: TreeNode[];
  searchMode: boolean;
  location: string;
  canGoUp: boolean;
  onUp: () => void;
  selected: string[];
  onSelect: (paths: string[]) => void;
  onOpen: (node: TreeNode) => void;
  onDragOut: (nodes: TreeNode[]) => void;
  onContext: (action: ContextAction, nodes: TreeNode[]) => void;
  canModify: boolean;
  solid: boolean;
}

export const ArchiveTable: React.FC<ArchiveTableProps> = ({
  t,
  lang,
  rows,
  searchMode,
  location,
  canGoUp,
  onUp,
  selected,
  onSelect,
  onOpen,
  onDragOut,
  onContext,
  canModify,
  solid,
}) => {
  const [widths, setWidths] = useState(loadWidths);
  const [sort, setSort] = useState(loadSort);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const anchor = useRef<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [marquee, setMarquee] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const marqueed = useRef(false);
  const live = useRef({ sorted: [] as TreeNode[], selected: [] as string[], onSelect });

  useEffect(() => {
    try { localStorage.setItem(WIDTHS_KEY, JSON.stringify(widths)); } catch {}
  }, [widths]);
  useEffect(() => {
    try { localStorage.setItem(SORT_KEY, JSON.stringify(sort)); } catch {}
  }, [sort]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", esc);
    };
  }, []);

  const [tableW, setTableW] = useState(0);
  useEffect(() => {
    const el = tableRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTableW(el.clientWidth));
    ro.observe(el);
    setTableW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const cols = useMemo<ColKey[]>(() => {
    if (!tableW) return FIXED;
    let room = tableW - 32 - NAME_MIN_WIDTH;
    const keep = new Set<ColKey>();
    for (const k of COL_PRIORITY) {
      if (widths[k] <= room) { keep.add(k); room -= widths[k]; }
    }
    return FIXED.filter((k) => keep.has(k));
  }, [tableW, widths]);
  const gridTemplateColumns = `minmax(${NAME_MIN_WIDTH}px, 1fr) ${cols.map((k) => `${widths[k]}px`).join(" ")}`;

  // Folders first, then by the chosen column.
  const sorted = useMemo(() => {
    const dir = sort.asc ? 1 : -1;
    const val = (n: TreeNode): string | number => {
      switch (sort.key) {
        case "encrypted": return n.encrypted ? 1 : 0;
        case "size": return n.size;
        case "packed": return n.packed;
        case "ratio": return n.size > 0 ? n.packed / n.size : 0;
        case "mtime": return n.mtime;
        case "crc": return n.crc;
        default: return n.name.toLocaleLowerCase(lang);
      }
    };
    return [...rows].sort((a, b) => {
      if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
      const va = val(a);
      const vb = val(b);
      if (va < vb) return -dir;
      if (va > vb) return dir;
      return a.name.localeCompare(b.name, lang, { numeric: true });
    });
  }, [rows, sort, lang]);

  const startResize = (column: ColKey, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const start = { ...widths };
    const idx = cols.indexOf(column);
    const left: ColKey | null = idx > 0 ? cols[idx - 1] : null;
    const tableWidth = tableRef.current?.clientWidth ?? Infinity;
    const fixedTotal = cols.reduce((a, k) => a + start[k], 0);
    const onMove = (ev: PointerEvent) => {
      let dx = ev.clientX - startX;
      dx = Math.min(dx, start[column] - MIN_WIDTHS[column]);
      if (left) dx = Math.max(dx, MIN_WIDTHS[left] - start[left]);
      else dx = Math.max(dx, NAME_MIN_WIDTH + fixedTotal + 32 - tableWidth);
      const next = { ...start, [column]: start[column] - dx };
      if (left) next[left] = start[left] + dx;
      setWidths(next);
    };
    const onUpPtr = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUpPtr);
      document.body.style.cursor = "";
    };
    document.body.style.cursor = "col-resize";
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUpPtr);
  };

  const resizeHandle = (column: ColKey) => (
    <div
      role="separator"
      aria-orientation="vertical"
      title={t.table.resizeHint}
      onPointerDown={(e) => startResize(column, e)}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setWidths({ ...DEFAULT_WIDTHS });
      }}
      onClick={(e) => e.stopPropagation()}
      className="absolute -left-[3px] top-0 h-full w-[6px] cursor-col-resize z-10 group/handle"
    >
      <div className="mx-auto h-full w-px bg-[var(--ovl-4)] group-hover/handle:bg-violet-500 group-hover/handle:w-0.5" />
    </div>
  );

  const header = (key: SortKey, label: string, align: "left" | "right" = "left") => {
    const active = sort.key === key;
    return (
      <div
        key={key}
        onClick={() => setSort((s) => ({ key, asc: s.key === key ? !s.asc : true }))}
        className={`relative h-full flex items-center cursor-pointer hover:text-[var(--text)] ${key === "name" ? "pr-2" : "px-2"} ${
          align === "right" ? "justify-end" : ""
        } ${active ? "text-[var(--text)]" : ""}`}
      >
        {key !== "name" && resizeHandle(key as ColKey)}
        <span className="truncate">{label}</span>
        {active && (sort.asc ? <ChevronUp size={16} className="ml-0.5 shrink-0" /> : <ChevronDown size={16} className="ml-0.5 shrink-0" />)}
      </div>
    );
  };

  const handleRowClick = (node: TreeNode, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey) {
      onSelect(selected.includes(node.path) ? selected.filter((p) => p !== node.path) : [...selected, node.path]);
      anchor.current = node.path;
    } else if (e.shiftKey && anchor.current) {
      const a = sorted.findIndex((n) => n.path === anchor.current);
      const b = sorted.findIndex((n) => n.path === node.path);
      if (a >= 0 && b >= 0) {
        const [s, en] = a < b ? [a, b] : [b, a];
        onSelect(sorted.slice(s, en + 1).map((n) => n.path));
      } else onSelect([node.path]);
    } else {
      onSelect([node.path]);
      anchor.current = node.path;
    }
  };

  live.current = { sorted, selected, onSelect };

  // Finder-style rubber band: press on empty space or an unselected row and drag. A selected row starts the file drag instead.
  const startMarquee = (e: React.MouseEvent) => {
    const body = bodyRef.current;
    if (!body || e.button !== 0) return;
    const el = e.target as HTMLElement;
    if (el.closest('[data-selected="true"]') || el.closest("button,input")) return;
    const box = body.getBoundingClientRect();
    if (e.clientX > box.left + body.clientWidth) return; // scrollbar
    const toContent = (cx: number, cy: number) => ({
      x: Math.min(Math.max(cx - box.left, 0), body.clientWidth) + body.scrollLeft,
      y: cy - box.top + body.scrollTop,
    });
    const origin = toContent(e.clientX, e.clientY);
    const additive = e.shiftKey;
    const invert = e.metaKey || e.ctrlKey;
    const base = additive || invert ? live.current.selected : [];
    let pointer = { x: e.clientX, y: e.clientY };
    let active = false;
    let raf = 0;
    let last = "";

    const update = () => {
      const cur = toContent(pointer.x, pointer.y);
      const x1 = Math.min(origin.x, cur.x), x2 = Math.max(origin.x, cur.x);
      const y1 = Math.min(origin.y, cur.y), y2 = Math.max(origin.y, cur.y);
      setMarquee({ x1, y1: Math.max(0, y1), x2, y2: Math.min(body.scrollHeight, y2) });
      const hits: string[] = [];
      body.querySelectorAll<HTMLElement>("[data-path]").forEach((row) => {
        const top = row.offsetTop, bottom = top + row.offsetHeight;
        if (bottom > y1 && top < y2 && row.offsetLeft + row.offsetWidth > x1 && row.offsetLeft < x2) hits.push(row.dataset.path!);
      });
      let next: string[];
      if (invert) next = [...base.filter((p) => !hits.includes(p)), ...hits.filter((p) => !base.includes(p))];
      else if (additive) next = [...base, ...hits.filter((p) => !base.includes(p))];
      else next = hits;
      const key = next.join("\u0000");
      if (key !== last) {
        last = key;
        live.current.onSelect(next);
      }
    };
    const tick = () => {
      const b = body.getBoundingClientRect();
      const edge = 28;
      let dy = 0;
      if (pointer.y < b.top + edge) dy = -Math.min(24, (b.top + edge - pointer.y) / 2 + 2);
      else if (pointer.y > b.bottom - edge) dy = Math.min(24, (pointer.y - (b.bottom - edge)) / 2 + 2);
      if (dy) {
        const before = body.scrollTop;
        body.scrollTop += dy;
        if (body.scrollTop !== before) update();
      }
      raf = requestAnimationFrame(tick);
    };
    const onMove = (ev: MouseEvent) => {
      pointer = { x: ev.clientX, y: ev.clientY };
      if (!active) {
        if (Math.abs(ev.clientX - e.clientX) < 4 && Math.abs(ev.clientY - e.clientY) < 4) return;
        active = true;
        raf = requestAnimationFrame(tick);
      }
      update();
    };
    const onUpMouse = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUpMouse);
      cancelAnimationFrame(raf);
      if (active) {
        setMarquee(null);
        marqueed.current = true; // swallow the click that follows the release
        setTimeout(() => (marqueed.current = false), 0);
      }
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUpMouse);
  };

  const selectedNodes = () => sorted.filter((n) => selected.includes(n.path));

  const menuItem = (icon: React.ReactNode, label: string, action: ContextAction, danger = false, disabled = false) => (
    <button
      key={action}
      disabled={disabled}
      onClick={() => {
        setMenu(null);
        onContext(action, selectedNodes());
      }}
      className={`w-full text-left px-3 py-1.5 flex items-center space-x-2 disabled:opacity-40 ${
        danger ? "text-[var(--danger-text,var(--danger))] hover:bg-[color-mix(in_srgb,var(--danger)_20%,transparent)] hover:text-[var(--danger)]" : "hover:bg-violet-950 hover:text-[var(--text)]"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <div
      ref={tableRef}
      className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)] select-none text-[var(--text)] text-fs-md relative"
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).tagName !== "INPUT") e.preventDefault();
      }}
    >
      {/* Location bar */}
      <div className="h-8 bg-[var(--card)] border-b border-[var(--bdr-1)] px-3 flex items-center space-x-2 text-fs-sm text-[var(--muted2)]">
        <button
          onClick={onUp}
          disabled={!canGoUp}
          title={t.table.up}
          className="p-1 rounded hover:bg-[var(--ovl-4)] hover:text-[var(--text)] disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ArrowUp size={16} />
        </button>
        <span className="truncate font-mono text-fs-xs" title={location}>
          {location}
        </span>
      </div>

      {/* Table Header */}
      <div className="h-7 bg-[var(--card)] border-b border-[var(--bdr-1)] grid text-[var(--muted)] text-fs-sm font-medium px-4 items-center" style={{ gridTemplateColumns }}>
        {header("name", t.table.name)}
        {cols.includes("encrypted") && header("encrypted", t.table.encrypted)}
        {cols.includes("size") && header("size", t.table.size, "right")}
        {cols.includes("packed") && header("packed", t.table.packed, "right")}
        {cols.includes("ratio") && header("ratio", t.table.ratio, "right")}
        {cols.includes("mtime") && header("mtime", t.table.modified)}
        {cols.includes("crc") && header("crc", t.table.crc)}
      </div>

      {/* Table Body */}
      <div
        ref={bodyRef}
        className="flex-1 overflow-y-auto relative"
        onMouseDown={startMarquee}
        onClickCapture={(e) => {
          if (marqueed.current) e.stopPropagation();
        }}
        onClick={(e) => e.target === e.currentTarget && !e.shiftKey && !e.metaKey && !e.ctrlKey && onSelect([])}
      >
        {sorted.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[var(--muted)] text-center p-8 space-y-3">
            <PackageOpen size={36} className="opacity-40" />
            <p className="text-fs-md">{searchMode ? t.table.noResults : t.table.emptyFolder}</p>
          </div>
        ) : (
          sorted.map((node, index) => {
            const isSelected = selected.includes(node.path);
            const isZebra = index % 2 === 1;
            // Solid archives report the packed size of a whole block on its first file, so folder sums mean nothing.
            const packed = solid && node.isDir ? 0 : node.packed;
            return (
              <div
                key={node.path}
                onClick={(e) => handleRowClick(node, e)}
                onDoubleClick={() => onOpen(node)}
                data-path={node.path}
                data-selected={isSelected}
                draggable={isSelected}
                onDragStart={(e) => {
                  e.preventDefault();
                  onDragOut(isSelected ? selectedNodes() : [node]);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (!isSelected) onSelect([node.path]);
                  setMenu({ x: Math.min(window.innerWidth - 240, e.clientX), y: Math.min(window.innerHeight - 220, e.clientY) });
                }}
                style={{ gridTemplateColumns }}
                className={`grid items-center px-4 py-1.5 border-b border-[var(--bdr-1)] cursor-default transition-colors ${
                  isSelected ? "bg-[color-mix(in_srgb,var(--accent)_28%,transparent)] text-[var(--text)]" : isZebra ? "bg-[var(--ovl-1)] hover:bg-[var(--ovl-3)]" : "bg-[var(--bg)] hover:bg-[var(--ovl-3)]"
                }`}
              >
                <div className="flex items-center space-x-2.5 pr-2 min-w-0">
                  {iconFor(node)}
                  <div className="min-w-0">
                    <div className="truncate text-fs-md">{node.name}</div>
                    {searchMode && <div className="text-fs-xs text-[var(--muted)] truncate">{node.path}</div>}
                  </div>
                </div>
                {cols.includes("encrypted") && <div className="px-2">{node.encrypted && <Lock size={16} className="text-[var(--warning)]" />}</div>}
                {cols.includes("size") && <div className="px-2 text-right font-mono text-fs-sm text-[var(--muted2)] truncate">{formatSize(node.size, lang)}</div>}
                {cols.includes("packed") && <div className="px-2 text-right font-mono text-fs-sm text-[var(--muted)] truncate">{packed > 0 ? formatSize(packed, lang) : "-"}</div>}
                {cols.includes("ratio") && <div className="px-2 text-right font-mono text-fs-sm text-[var(--muted)] truncate">
                  {node.size > 0 && packed > 0 ? `${Math.round((packed * 100) / node.size)}%` : "-"}
                </div>}
                {cols.includes("mtime") && <div className="px-2 font-mono text-fs-sm text-[var(--muted2)] truncate">{formatDate(node.mtime, lang)}</div>}
                {cols.includes("crc") && <div className="px-2 font-mono text-fs-xs text-[var(--muted)] truncate">{node.crc}</div>}
              </div>
            );
          })
        )}
        {marquee && (
          <div
            data-testid="marquee"
            className="absolute pointer-events-none z-20 border border-violet-500 bg-violet-500/20 rounded-[2px]"
            style={{ left: marquee.x1, top: marquee.y1, width: marquee.x2 - marquee.x1, height: marquee.y2 - marquee.y1 }}
          />
        )}
      </div>

      {menu && (
        <div
          ref={menuRef}
          style={{ left: menu.x, top: menu.y }}
          className="fixed w-56 bg-[var(--card)] border border-[var(--bdr-2)] rounded-lg shadow-xl py-1 z-50 text-fs-sm text-[var(--text)]"
        >
          {menuItem(<ExternalLink size={16} />, t.contextMenu.open, "open", false, selected.length !== 1)}
          {menuItem(<FolderOutput size={16} />, t.contextMenu.extractSelected, "extractTo")}
          {menuItem(<FolderInput size={16} />, t.contextMenu.extractHere, "extractHere")}
          {menuItem(<Copy size={16} />, t.contextMenu.copyName, "copyName")}
          <div className="h-px bg-[var(--ovl-4)] my-1" />
          {menuItem(<Trash2 size={16} />, t.contextMenu.delete, "delete", true, !canModify)}
        </div>
      )}
    </div>
  );
};
