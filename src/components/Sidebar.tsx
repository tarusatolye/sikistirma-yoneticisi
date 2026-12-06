import React, { useEffect, useState } from "react";
import { Folder, FolderOpen, ChevronDown, ChevronRight, History, Trash2, FileArchive } from "lucide-react";
import { Dugme, SimgeDugmesi } from "./ayarlar";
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
          className={`sy-agac-satir flex items-center pr-2 rounded-tok-sm cursor-pointer transition-colors ${
            isSelected ? "bg-ovl-4 text-fg font-medium" : "hover:bg-ovl-3 text-muted2"
          }`}
        >
          <SimgeDugmesi
            className={`sy-duz sy-agac-ok ${dirs.length ? "" : "invisible"}`}
            simge={isOpen ? ChevronDown : ChevronRight}
            etiket={node.path === "" ? archiveName : node.name}
            aria-expanded={isOpen}
            onClick={(e) => {
              e.stopPropagation();
              toggle(node.path);
            }}
          />
          {node.path === "" ? (
            <FileArchive size={16} className="text-accent-lt shrink-0" />
          ) : isOpen || isSelected ? (
            <FolderOpen size={16} className="text-muted shrink-0" />
          ) : (
            <Folder size={16} className="text-muted shrink-0" />
          )}
          <span className="ml-2 truncate">{node.path === "" ? archiveName : node.name}</span>
        </div>
        {isOpen && <div className="sy-agac-alt">{dirs.map((d) => renderNode(d, depth + 1))}</div>}
      </div>
    );
  };

  return (
    <div className="flex flex-col select-none text-fg text-fs-md">
      <div className="px-1 pb-2 text-fs-sm font-medium text-muted">{t.sidebar.folders}</div>

      <div className="space-y-0.5">
        {root ? renderNode(root, 0) : <div className="px-2.5 py-1.5 text-fs-sm text-muted">{t.sidebar.noArchive}</div>}

        {recent.length > 0 && (
          <>
            <div className="pt-2 pb-1">
              <div className="h-px bg-ovl-4 mx-2" />
            </div>
            <div className="group flex items-center justify-between px-1.5 py-1 text-muted">
              <Dugme className="sy-duz sy-esnek" aria-expanded={recentOpen} onClick={() => setRecentOpen((o) => !o)}>
                {recentOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <History size={16} />
                <span className="text-fs-sm">{t.sidebar.recent}</span>
              </Dugme>
              <SimgeDugmesi className="tarus-satir-islem" simge={Trash2} etiket={t.sidebar.clearRecent} onClick={onClearRecent} />
            </div>
            {recentOpen &&
              recent.map((p) => (
                <div
                  key={p}
                  title={p}
                  onClick={() => onOpenRecent(p)}
                  className={`flex items-center space-x-2 pl-7 pr-2 py-1 rounded-tok-sm cursor-pointer transition-colors ${
                    p === activeArchive ? "text-fg" : "text-muted hover:bg-ovl-3"
                  }`}
                >
                  <FileArchive size={16} className="text-muted shrink-0" />
                  <span className="truncate text-fs-sm">{baseName(p)}</span>
                </div>
              ))}
          </>
        )}
      </div>
    </div>
  );
};
