import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Database,
  Play,
  Network,
  PanelLeft,
  PanelRight,
  PanelBottom,
  History,
  Bookmark,
  Search,
  FileCode2,
  Settings,
  Download,
  Plug,
  Trash2,
  Plus,
} from "lucide-react";
import { useStore } from "./store";
import { cn } from "@/lib/utils";

type Cmd = {
  id: string;
  label: string;
  group: string;
  hint?: string;
  icon: typeof Database;
  run: () => void;
};

export function CommandPalette() {
  const {
    commandOpen,
    setCommandOpen,
    runQuery,
    toggleERD,
    toggleResults,
    toggleSidebar,
    setConnectionHubOpen,
    newFileOnDisk,
    setSettingsOpen,
    connections,
    setActiveConnection,
    result,
    clearResult,
    notify,
    newTab,
  } = useStore();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);

  const commands: Cmd[] = useMemo(
    () => [
      {
        id: "run",
        label: "Run query",
        group: "query",
        hint: "⌘↵",
        icon: Play,
        run: () => {
          runQuery();
          setCommandOpen(false);
        },
      },
      {
        id: "new-tab",
        label: "New query tab",
        group: "query",
        hint: "⌘N",
        icon: Plus,
        run: () => {
          newFileOnDisk();
          setCommandOpen(false);
        },
      },
      {
        id: "erd",
        label: "Toggle ER diagram",
        group: "view",
        hint: "⌥⇧E",
        icon: Network,
        run: () => {
          toggleERD();
          setCommandOpen(false);
        },
      },
      {
        id: "sidebar",
        label: "Toggle sidebar",
        group: "view",
        hint: "⌘B",
        icon: PanelLeft,
        run: () => {
          toggleSidebar();
          setCommandOpen(false);
        },
      },
      {
        id: "results",
        label: "Toggle results panel",
        group: "view",
        hint: "⌘J",
        icon: PanelBottom,
        run: () => {
          toggleResults();
          setCommandOpen(false);
        },
      },
      {
        id: "conn",
        label: "Open connection hub",
        group: "workspace",
        hint: "⌘⇧C",
        icon: Plug,
        run: () => {
          setConnectionHubOpen(true);
          setCommandOpen(false);
        },
      },
      {
        id: "settings",
        label: "Open settings",
        group: "workspace",
        hint: "⌘,",
        icon: Settings,
        run: () => {
          setSettingsOpen(true);
          setCommandOpen(false);
        },
      },
      {
        id: "history",
        label: "Open query history",
        group: "workspace",
        icon: History,
        run: () => {
          useStore.getState().setSidebarSection("history");
          setCommandOpen(false);
        },
      },
      {
        id: "snippets",
        label: "Browse saved snippets",
        group: "workspace",
        icon: Bookmark,
        run: () => {
          useStore.getState().setSidebarSection("snippets");
          setCommandOpen(false);
        },
      },
      {
        id: "export",
        label: "Export result as CSV",
        group: "result",
        icon: Download,
        run: () => {
          const escapeCell = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
          const csv = [
            result.columns.join(","),
            ...result.rows.map((row) =>
              result.columns.map((column) => escapeCell(row[column])).join(","),
            ),
          ].join("\n");
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = "omnidb-results.csv";
          link.click();
          URL.revokeObjectURL(url);
          notify({
            kind: "success",
            title: "Results exported",
            detail: `${result.rows.length} rows`,
          });
          setCommandOpen(false);
        },
      },
      {
        id: "clear",
        label: "Clear result panel",
        group: "result",
        icon: Trash2,
        run: () => {
          clearResult();
          notify({ kind: "info", title: "Results cleared" });
          setCommandOpen(false);
        },
      },
      ...connections.map<Cmd>((c) => ({
        id: `c-${c.id}`,
        label: `Switch to ${c.name}`,
        group: "connections",
        icon: Database,
        run: () => {
          setActiveConnection(c.id);
          setCommandOpen(false);
        },
      })),
      ...["users", "organizations", "projects", "sessions", "invoices", "events"].map<Cmd>((n) => ({
        id: `t-${n}`,
        label: `Open table: ${n}`,
        group: "tables",
        icon: FileCode2,
        run: () => {
          newTab("sql", `SELECT * FROM ${n} LIMIT 100;\n`, `${n}.sql`);
          setCommandOpen(false);
        },
      })),
    ],
    [
      clearResult,
      connections,
      newFileOnDisk,
      newTab,
      notify,
      result,
      runQuery,
      setActiveConnection,
      setCommandOpen,
      setConnectionHubOpen,
      setSettingsOpen,
      toggleERD,
      toggleResults,
      toggleSidebar,
    ],
  );

  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return commands.filter((c) => !s || c.label.toLowerCase().includes(s) || c.group.includes(s));
  }, [q, commands]);

  useEffect(() => {
    setI(0);
  }, [q, commandOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!commandOpen) return;
      if (e.key === "Escape") {
        setCommandOpen(false);
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setI((x) => Math.min(filtered.length - 1, x + 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setI((x) => Math.max(0, x - 1));
      }
      if (e.key === "Enter") {
        e.preventDefault();
        filtered[i]?.run();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commandOpen, filtered, i, setCommandOpen]);

  return (
    <AnimatePresence>
      {commandOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[150] bg-background/70 backdrop-blur-sm grid place-items-start pt-[12vh]"
          onClick={() => setCommandOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.97, y: -10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-[640px] max-w-[92vw] panel-elevated border border-amber/40 glow-amber"
          >
            <div className="flex items-center gap-2 px-3 h-11 border-b border-border">
              <span className="font-mono text-[10px] text-amber">›</span>
              <Search className="size-3.5 text-muted-foreground" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Type a command or search…"
                className="flex-1 bg-transparent outline-none font-mono text-[13px] placeholder:text-muted-foreground"
              />
              <span className="font-mono text-[10px] text-muted-foreground">
                {filtered.length} results
              </span>
            </div>
            <div className="max-h-[60vh] overflow-y-auto py-1">
              {filtered.length === 0 && (
                <div className="px-4 py-6 text-center font-mono text-[11px] text-muted-foreground">
                  No matches.
                </div>
              )}
              {filtered.map((c, idx) => {
                const Ic = c.icon;
                const active = idx === i;
                return (
                  <button
                    key={c.id}
                    onMouseEnter={() => setI(idx)}
                    onClick={c.run}
                    className={cn(
                      "w-full px-3 py-2 flex items-center gap-3 font-mono text-[12px] text-left",
                      active
                        ? "bg-amber/15 text-amber"
                        : "text-foreground/85 hover:bg-secondary/60",
                    )}
                  >
                    <Ic className="size-3.5" />
                    <span>{c.label}</span>
                    <span
                      className={cn(
                        "text-[9px] uppercase tracking-widest",
                        active ? "text-amber/80" : "text-muted-foreground",
                      )}
                    >
                      {c.group}
                    </span>
                    {c.hint && (
                      <span className="ml-auto text-[10px] text-muted-foreground">{c.hint}</span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="border-t border-border px-3 h-8 flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
              <span>
                <kbd className="px-1 border border-border bg-secondary">↑↓</kbd> navigate
              </span>
              <span>
                <kbd className="px-1 border border-border bg-secondary">↵</kbd> run
              </span>
              <span>
                <kbd className="px-1 border border-border bg-secondary">esc</kbd> close
              </span>
              <span className="ml-auto text-amber">omnidb · command palette</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
