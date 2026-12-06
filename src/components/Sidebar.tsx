import React, { useEffect, useState } from "react";
import { Settings as SettingsIcon, Folder, FolderOpen, ChevronDown, ChevronRight, History, Trash2, FileArchive } from "lucide-react";
import { TreeNode } from "../tree";
import { T } from "../i18n";
import { baseName } from "../format";

interface SidebarProps {
  t: T;
  root: TreeNode | null;
  archiveName: string;
  currentDir: string;
  onSelectDir: (path: string) => void;
  recent: string[];
  activeArchive: string | null;
  onOpenRecent: (path: string) => void;
  onClearRecent: () => void;
  /** Ayarlar sayfası açık mı; açıksa yan menüde seçili görünür. */
  settingsActive: boolean;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  t,
  root,
  archiveName,
  currentDir,
  onSelectDir,
  recent,
  activeArchive,
  onOpenRecent,
  onClearRecent,
  settingsActive,
  onOpenSettings,
}) => {
  const [expanded, setExpanded] = useState<Set<string>>(new Set([""]));
  const [recentOpen, setRecentOpen] = useState(true);

  // Keep the folder shown in the table visible in the tree.
  useEffect(() => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.add("");
      const parts = currentDir ? currentDir.split("/") : [];
      for (let i = 1; i < parts.length; i++) next.add(parts.slice(0, i).join("/"));
      return next;
    });
  }, [currentDir]);

  useEffect(() => setExpanded(new Set([""])), [root]);

  const toggle = (p: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });

  const renderNode = (node: TreeNode, depth: number): React.ReactNode => {
    const dirs = node.children.filter((c) => c.isDir).sort((a, b) => a.name.localeCompare(b.name));
    const isOpen = expanded.has(node.path);
    const isSelected = currentDir === node.path;
    return (
      <div key={node.path || "/"}>
        <div
          onClick={() => onSelectDir(node.path)}
          style={{ paddingLeft: 6 + depth * 14 }}
          className={`flex items-center pr-2 py-1 rounded-md cursor-pointer transition-colors ${
            isSelected ? "bg-[#333a46] text-white font-medium" : "hover:bg-[#282c33] text-[#cfd3dc]"
          }`}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggle(node.path);
            }}
            className={`text-[#8e95a5] hover:text-white p-0.5 mr-0.5 ${dirs.length ? "" : "invisible"}`}
          >
            {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {node.path === "" ? (
            <FileArchive size={16} className="text-violet-400 shrink-0" />
          ) : isOpen || isSelected ? (
            <FolderOpen size={16} className="text-[#8e95a5] shrink-0" />
          ) : (
            <Folder size={16} className="text-[#8e95a5] shrink-0" />
          )}
          <span className="ml-2 truncate">{node.path === "" ? archiveName : node.name}</span>
        </div>
        {isOpen && dirs.map((d) => renderNode(d, depth + 1))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full select-none text-[var(--text)] text-[13px]">
      <div className="px-1 pb-2 text-xs font-medium text-[var(--muted)]">{t.sidebar.folders}</div>

      <div className="space-y-0.5 flex-1 min-h-0 overflow-y-auto">
        {root ? renderNode(root, 0) : <div className="px-2.5 py-1.5 text-xs text-[#6e7687]">{t.sidebar.noArchive}</div>}

        {recent.length > 0 && (
          <>
            <div className="pt-2 pb-1">
              <div className="h-px bg-[#2d323b] mx-2" />
            </div>
            <div className="group flex items-center justify-between px-1.5 py-1 text-[#8e95a5]">
              <button onClick={() => setRecentOpen((o) => !o)} className="flex items-center space-x-1.5 hover:text-white">
                {recentOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <History size={16} />
                <span className="text-xs">{t.sidebar.recent}</span>
              </button>
              <button title={t.sidebar.clearRecent} aria-label={t.sidebar.clearRecent} onClick={onClearRecent} className="tarus-satir-islem p-0.5 hover:text-red-400 rounded">
                <Trash2 size={16} />
              </button>
            </div>
            {recentOpen &&
              recent.map((p) => (
                <div
                  key={p}
                  title={p}
                  onClick={() => onOpenRecent(p)}
                  className={`flex items-center space-x-2 pl-7 pr-2 py-1 rounded-md cursor-pointer transition-colors ${
                    p === activeArchive ? "text-white" : "text-[#a9b0c0] hover:bg-[#282c33]"
                  }`}
                >
                  <FileArchive size={16} className="text-[#8e95a5] shrink-0" />
                  <span className="truncate text-xs">{baseName(p)}</span>
                </div>
              ))}
          </>
        )}
      </div>

      <div className="pt-2 mt-2 border-t border-[var(--bdr-1)]">
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenSettings}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onOpenSettings()}
          className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${
            settingsActive ? "bg-[var(--ovl-4)] text-[var(--text)] font-medium" : "hover:bg-[var(--ovl-3)] text-[var(--muted)]"
          }`}
        >
          <SettingsIcon size={16} className="shrink-0" />
          <span>{t.toolbar.settings}</span>
        </div>
      </div>
    </div>
  );
};
