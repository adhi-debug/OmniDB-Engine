import { motion, AnimatePresence } from "framer-motion";
import {
  Database,
  Plug,
  History,
  Bookmark,
  Network,
  Bell,
  Search,
  Settings,
  ChevronRight,
  ChevronDown,
  Table2,
  KeyRound,
  Hash,
  Eye,
  FunctionSquare,
  Folder,
  Box,
  Layers,
  ListTree,
  FileCode2,
  Trash2,
  Pencil,
  Copy as CopyIcon,
  PlayCircle,
  RefreshCw,
  Plus,
  X,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useStore, type Connection, type SchemaTable, type SidebarSection } from "./store";
import { cn } from "@/lib/utils";

const RAIL: { id: SidebarSection; icon: typeof Database; label: string; hint: string }[] = [
  { id: "explorer", icon: Database, label: "Explorer", hint: "⌘⇧E" },
  { id: "connections", icon: Plug, label: "Connections", hint: "⌘⇧C" },
  { id: "search", icon: Search, label: "Search", hint: "⌘P" },
  { id: "history", icon: History, label: "History", hint: "⌘⇧H" },
  { id: "snippets", icon: Bookmark, label: "Snippets", hint: "⌘⇧S" },
  { id: "erd", icon: Network, label: "ER Diagrams", hint: "⌥⇧E" },
  { id: "notifications", icon: Bell, label: "Notifications", hint: "⌘⇧N" },
  { id: "settings", icon: Settings, label: "Settings", hint: "⌘," },
];

export function Sidebar() {
  const {
    sidebarCollapsed,
    activeSidebarSection,
    setSidebarSection,
    setSettingsOpen,
    setNotificationsOpen,
    setConnectionHubOpen,
  } = useStore();

  return (
    <div className="flex h-full">
      {/* Rail */}
      <div className="w-12 shrink-0 border-r border-border panel flex flex-col items-center py-2 gap-1">
        {RAIL.map((r) => {
          const Icon = r.icon;
          const active = activeSidebarSection === r.id && !sidebarCollapsed;
          return (
            <button
              key={r.id}
              onClick={() => {
                if (r.id === "settings") return setSettingsOpen(true);
                if (r.id === "notifications") return setNotificationsOpen(true);
                if (r.id === "connections") return setConnectionHubOpen(true);
                setSidebarSection(r.id);
              }}
              title={`${r.label}  ${r.hint}`}
              className={cn(
                "relative size-9 grid place-items-center text-muted-foreground hover:text-foreground transition-colors",
                active && "text-amber",
              )}
            >
              {active && (
                <motion.span
                  layoutId="rail-pill"
                  className="absolute inset-y-1 left-0 w-[2px] bg-amber"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className="size-[18px]" strokeWidth={1.6} />
            </button>
          );
        })}
        <div className="flex-1" />
        <div className="font-mono text-[9px] text-muted-foreground tracking-widest rotate-180 [writing-mode:vertical-rl] py-2">
          v4.21.0
        </div>
      </div>

      <AnimatePresence initial={false}>
        {!sidebarCollapsed && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-r border-border panel"
          >
            <div className="w-[280px] h-full flex flex-col">
              <SidebarHeader />
              <div className="flex-1 overflow-y-auto">
                {activeSidebarSection === "explorer" && <ExplorerPanel />}
                {activeSidebarSection === "search" && <SearchPanel />}
                {activeSidebarSection === "history" && <HistoryPanel />}
                {activeSidebarSection === "snippets" && <SnippetsPanel />}
                {activeSidebarSection === "erd" && <ERDListPanel />}
              </div>
              <SidebarFooter />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarHeader() {
  const section = useStore((s) => s.activeSidebarSection);
  const loadSchema = useStore((s) => s.loadSchema);
  const loadERD = useStore((s) => s.loadERD);
  const newFileOnDisk = useStore((s) => s.newFileOnDisk);
  const notify = useStore((s) => s.notify);
  const title = RAIL.find((r) => r.id === section)?.label ?? "";

  const refresh = async () => {
    await Promise.all([loadSchema(), loadERD()]);
    notify({ kind: "info", title: "Workspace refreshed", detail: `${title || "Panel"} reloaded.` });
  };

  return (
    <div className="h-9 border-b border-border px-3 flex items-center justify-between">
      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        <span className="size-1 rounded-full bg-amber" /> {title}
      </div>
      <div className="flex items-center gap-1 text-muted-foreground">
        <button onClick={refresh} title="Refresh schema" className="hover:text-foreground">
          <RefreshCw className="size-3.5" />
        </button>
        <button
          onClick={() => newFileOnDisk("sql")}
          title="New SQL file"
          className="hover:text-foreground"
        >
          <Plus className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function SidebarFooter() {
  const conn = useStore((s) => s.connections.find((c) => c.id === s.activeConnectionId));

  if (!conn) {
    return (
      <div className="border-t border-border px-3 py-2 font-mono text-[10px] text-muted-foreground">
        <div>No connection</div>
        <div className="text-[9px] text-muted-foreground/50">Use ⌘⇧C to connect</div>
      </div>
    );
  }

  return (
    <div className="border-t border-border px-3 py-2 font-mono text-[10px] text-muted-foreground flex items-center gap-2">
      <span
        className={cn(
          "size-1.5 rounded-full",
          conn?.status === "online" && "bg-success",
          conn?.status === "degraded" && "bg-warning",
          conn?.status === "offline" && "bg-destructive",
        )}
      />
      <span className="truncate">
        {conn?.user}@{conn?.host}:{conn?.port}
      </span>
      <span className="ml-auto text-cyan">{conn?.latencyMs}ms</span>
    </div>
  );
}

/* ----------------- EXPLORER ----------------- */

const tree = [
  {
    name: "public",
    kind: "schema",
    children: [
      { name: "users", kind: "table", cols: 5 },
      { name: "organizations", kind: "table", cols: 4 },
      { name: "projects", kind: "table", cols: 4 },
      { name: "v_active_users", kind: "view", cols: 3 },
    ],
  },
  {
    name: "auth",
    kind: "schema",
    children: [
      { name: "sessions", kind: "table", cols: 5 },
      { name: "tokens", kind: "table", cols: 4 },
      { name: "rotate_keys", kind: "function" },
    ],
  },
  {
    name: "billing",
    kind: "schema",
    children: [
      { name: "invoices", kind: "table", cols: 5 },
      { name: "subscriptions", kind: "table", cols: 6 },
      { name: "calc_mrr", kind: "function" },
      { name: "after_pay", kind: "trigger" },
    ],
  },
  {
    name: "telemetry",
    kind: "schema",
    children: [
      { name: "events", kind: "table", cols: 5 },
      { name: "ingest_log", kind: "table", cols: 3 },
    ],
  },
];

function kindIcon(k: string) {
  switch (k) {
    case "schema":
      return Folder;
    case "table":
      return Table2;
    case "view":
      return Eye;
    case "function":
      return FunctionSquare;
    case "trigger":
      return Box;
    case "column":
      return Hash;
    case "key":
      return KeyRound;
    default:
      return ListTree;
  }
}

function ExplorerPanel() {
  const {
    schemaTree,
    connections,
    activeConnectionId,
    tabs,
    activeTabId,
    setActiveTab,
    closeTab,
    newTab,
    notify,
  } = useStore();
  const conn = connections.find((c) => c.id === activeConnectionId);
  const [open, setOpen] = useState<Record<string, boolean>>({ public: true, billing: true });
  const [ctx, setCtx] = useState<{ x: number; y: number; name: string; schema?: string } | null>(
    null,
  );

  const displayTree = useMemo(() => {
    if (schemaTree && schemaTree.length > 0) {
      const schemas: Record<
        string,
        { name: string; kind: string; children: { name: string; kind: string; cols: number }[] }
      > = {};
      schemaTree.forEach((t: SchemaTable) => {
        const sName = t.schema || "public";
        if (!schemas[sName]) {
          schemas[sName] = { name: sName, kind: "schema", children: [] };
        }
        schemas[sName].children.push({
          name: t.table,
          kind: "table",
          cols: t.columns ? t.columns.length : 0,
        });
      });
      return Object.values(schemas);
    }
    return tree;
  }, [schemaTree]);

  return (
    <div className="py-1 font-mono text-[12px] flex flex-col h-full">
      {/* Open Files Section */}
      {tabs.length > 0 && (
        <div>
          <div className="px-3 py-2 flex items-center gap-2 border-b border-border">
            <FileCode2 className="size-3.5 text-cyan" />
            <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
              open files
            </span>
            <span className="ml-auto text-[10px] text-muted-foreground">{tabs.length}</span>
          </div>
          <div className="py-1">
            {tabs.map((t) => (
              <div
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "px-3 py-1.5 flex items-center gap-2 hover:bg-secondary/60 cursor-pointer group",
                  t.id === activeTabId && "bg-secondary/80 text-amber",
                )}
              >
                <span className="text-[10px] flex-1 truncate">{t.title}</span>
                {t.dirty && <span className="size-1.5 rounded-full bg-amber" />}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(t.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Database Schema Section */}
      {conn && (
        <div className="flex-1 overflow-y-auto border-t border-border">
          <div className="px-3 pb-2 pt-3 flex items-center gap-2">
            <Database className="size-3.5 text-amber" />
            <span className="text-foreground text-[11px] font-semibold">{conn?.name}</span>
            <span className="ml-auto text-[10px] text-muted-foreground">{conn?.engine}</span>
          </div>

          {/* Connection String Card */}
          <div className="mx-3 mb-3 p-2 border border-border bg-panel-elevated/45 rounded-sm font-mono text-[9px] space-y-1">
            <div className="flex items-center justify-between text-muted-foreground uppercase text-[8px] tracking-widest select-none">
              <span>connection string</span>
              <button
                onClick={() => {
                  const getConnectionString = (c: Connection) => {
                    const user = c.user || "postgres";
                    const pwd = "dev";
                    const host = c.host || "127.0.0.1";
                    const port = c.port || 5432;
                    const db = c.database || "postgres";
                    if (c.engine === "postgres")
                      return `postgresql://${user}:${pwd}@${host}:${port}/${db}`;
                    if (c.engine === "mongodb") return `mongodb://${host}:${port}/${db}`;
                    return "";
                  };
                  void navigator.clipboard.writeText(getConnectionString(conn));
                  notify({
                    kind: "success",
                    title: "Copied connection string",
                    detail: "Copied to clipboard.",
                  });
                }}
                className="hover:text-amber p-0.5 text-muted-foreground"
                title="Copy Connection String"
              >
                <CopyIcon className="size-3" />
              </button>
            </div>
            <div className="text-foreground/90 break-all select-all leading-normal bg-black/40 p-1.5 border border-border/40 font-mono">
              {(() => {
                const user = conn.user || "postgres";
                const host = conn.host || "127.0.0.1";
                const port = conn.port || 5432;
                const db = conn.database || "postgres";
                if (conn.engine === "postgres")
                  return `postgresql://${user}:****@${host}:${port}/${db}`;
                if (conn.engine === "mongodb") return `mongodb://${host}:${port}/${db}`;
                return "";
              })()}
            </div>
          </div>

          {displayTree.map((s) => {
            const isOpen = open[s.name];
            const Icon = kindIcon(s.kind);
            return (
              <div key={s.name}>
                <button
                  onClick={() => setOpen((o) => ({ ...o, [s.name]: !o[s.name] }))}
                  className="w-full px-3 py-1 flex items-center gap-1.5 hover:bg-secondary/60 text-left"
                >
                  {isOpen ? (
                    <ChevronDown className="size-3" />
                  ) : (
                    <ChevronRight className="size-3" />
                  )}
                  <Icon className="size-3.5 text-cyan" />
                  <span>{s.name}</span>
                  <span className="ml-auto text-[10px] text-muted-foreground">
                    {s.children?.length ?? 0}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && s.children && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      {s.children.map((c) => {
                        const CIcon = kindIcon(c.kind);
                        return (
                          <div
                            key={c.name}
                            onClick={() => {
                              if (c.kind !== "table" && c.kind !== "view") return;
                              newTab(
                                "sql",
                                `SELECT * FROM ${c.name} LIMIT 100;\n`,
                                `${c.name}.sql`,
                              );
                              notify({
                                kind: "info",
                                title: "Query tab created",
                                detail: `Generated SELECT for ${c.name}.`,
                              });
                            }}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              setCtx({ x: e.clientX, y: e.clientY, name: c.name, schema: s.name });
                            }}
                            className="group pl-7 pr-3 py-0.5 flex items-center gap-2 hover:bg-secondary/60 cursor-pointer"
                          >
                            <CIcon
                              className={cn(
                                "size-3.5",
                                c.kind === "table" && "text-amber",
                                c.kind === "view" && "text-cyan",
                                c.kind === "function" && "text-success",
                                c.kind === "trigger" && "text-warning",
                              )}
                            />
                            <span className="text-foreground/85">{c.name}</span>
                            {"cols" in c && (
                              <span className="ml-auto text-[10px] text-muted-foreground">
                                {c.cols} cols
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {/* context menu */}
      <AnimatePresence>
        {ctx && (
          <>
            <div className="fixed inset-0 z-[60]" onClick={() => setCtx(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              style={{ left: ctx.x, top: ctx.y }}
              className="fixed z-[70] w-56 panel-elevated border border-border shadow-2xl font-mono text-[12px]"
            >
              <div className="px-3 py-1.5 border-b border-border text-[10px] uppercase tracking-widest text-muted-foreground">
                {ctx.name}
              </div>
              {[
                { i: PlayCircle, l: "Open table data", h: "↵" },
                { i: FileCode2, l: "Generate SELECT", h: "⌘G" },
                { i: Layers, l: "Show schema", h: "⌘I" },
                { i: CopyIcon, l: "Copy name", h: "⌘C" },
                { i: Pencil, l: "Rename", h: "F2" },
                { i: RefreshCw, l: "Refresh", h: "F5" },
                { i: Trash2, l: "Drop", h: "⌫", danger: true },
              ].map((m) => {
                const Ic = m.i;
                return (
                  <button
                    key={m.l}
                    onClick={() => {
                      const schemaPrefix =
                        ctx.schema && ctx.schema !== "public" ? `"${ctx.schema}".` : "";
                      const fullTableName = `${schemaPrefix}"${ctx.name}"`;
                      const isMongo = conn?.engine === "mongodb";

                      if (m.l === "Open table data" || m.l === "Generate SELECT") {
                        const q = isMongo
                          ? `db.${ctx.name}.find().limit(100);\n`
                          : `SELECT * FROM ${fullTableName} LIMIT 100;\n`;
                        newTab("sql", q, `${ctx.name}.sql`);
                      } else if (m.l === "Show schema") {
                        const q = isMongo
                          ? `// Schema not strictly defined in MongoDB.\n// You can inspect a document:\ndb.${ctx.name}.findOne();\n`
                          : `SELECT column_name, data_type, is_nullable, column_default\nFROM information_schema.columns\nWHERE table_schema = '${ctx.schema || "public"}' AND table_name = '${ctx.name}';\n`;
                        newTab("sql", q, `${ctx.name}-schema.sql`);
                      } else if (m.l === "Copy name") {
                        void navigator.clipboard?.writeText(ctx.name);
                      } else if (m.l === "Refresh") {
                        void useStore.getState().loadSchema();
                      } else if (m.l === "Drop") {
                        const q = isMongo
                          ? `db.${ctx.name}.drop();\n`
                          : `DROP TABLE IF EXISTS ${fullTableName} CASCADE;\n`;
                        newTab("sql", q, `drop-${ctx.name}.sql`);
                        notify({
                          kind: "info",
                          title: "Drop query generated",
                          detail: "Please review and run the query manually.",
                        });
                      } else {
                        notify({
                          kind: "warn",
                          title: `${m.l} is protected`,
                          detail: "Destructive or rename actions are intentionally disabled.",
                        });
                      }
                      setCtx(null);
                    }}
                    className={cn(
                      "w-full px-3 py-1.5 flex items-center gap-2 hover:bg-secondary text-left",
                      m.danger && "text-destructive",
                    )}
                  >
                    <Ic className="size-3.5" /> <span>{m.l}</span>
                    <span className="ml-auto text-muted-foreground text-[10px]">{m.h}</span>
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function SearchPanel() {
  const newTab = useStore((s) => s.newTab);
  const schemaTree = useStore((s) => s.schemaTree);
  const [q, setQ] = useState("");

  const tables = useMemo(() => {
    if (!schemaTree) return [];
    return schemaTree
      .filter((t: SchemaTable) => t.table.toLowerCase().includes(q.toLowerCase()))
      .slice(0, 20);
  }, [schemaTree, q]);

  return (
    <div className="p-3 space-y-3 font-mono text-[12px]">
      <div className="border border-border bg-background flex items-center gap-2 px-2 py-1.5">
        <Search className="size-3.5 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="bg-transparent outline-none flex-1"
          placeholder="search workspace…"
        />
        <span className="text-[10px] text-muted-foreground">⌘P</span>
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
          tables
        </div>
        {tables.length === 0 && (
          <div className="text-[10px] text-muted-foreground px-2">No tables found.</div>
        )}
        {tables.map((t: SchemaTable) => (
          <button
            key={`${t.schema}.${t.table}`}
            onClick={() => newTab("sql", `SELECT * FROM ${t.table} LIMIT 100;\n`, `${t.table}.sql`)}
            className="w-full text-left px-2 py-1 hover:bg-secondary flex items-center gap-2"
          >
            <Table2 className="size-3.5 text-amber" /> {t.table}
            <span className="ml-auto text-[10px] text-muted-foreground">
              {t.schema || "public"}
            </span>
          </button>
        ))}
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
          recent files
        </div>
        {["users.sql", "invoices.sql", "telemetry.find.js"].map((n) => (
          <button
            key={n}
            onClick={() => newTab(n.endsWith(".js") ? "mongo" : "sql", undefined, n)}
            className="w-full text-left px-2 py-1 hover:bg-secondary flex items-center gap-2"
          >
            <FileCode2 className="size-3.5 text-cyan" /> {n}
          </button>
        ))}
      </div>
    </div>
  );
}

function HistoryPanel() {
  const history = useStore((s) => s.history);
  const newTab = useStore((s) => s.newTab);
  return (
    <div className="font-mono text-[12px]">
      {history.map((h) => (
        <div
          key={h.id}
          onClick={() => newTab("sql", `${h.query}\n`, `history-${h.id}.sql`)}
          className="px-3 py-2 border-b border-border/60 hover:bg-secondary/50 cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <span className={cn("size-1.5 rounded-full", h.ok ? "bg-success" : "bg-destructive")} />
            <span className="text-[10px] text-muted-foreground">
              {new Date(h.ts).toLocaleTimeString()}
            </span>
            <span className="ml-auto text-[10px] text-cyan">{h.ms}ms</span>
          </div>
          <div className="truncate text-foreground/85 mt-1">{h.query}</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">{h.connection}</div>
        </div>
      ))}
    </div>
  );
}

function SnippetsPanel() {
  const snippets = useStore((s) => s.snippets);
  const newTab = useStore((s) => s.newTab);
  return (
    <div className="font-mono text-[12px]">
      {snippets.map((s) => (
        <div
          key={s.id}
          onClick={() => newTab("sql", `${s.query}\n`, `${s.name}.sql`)}
          className="px-3 py-2 border-b border-border/60 hover:bg-secondary/50 cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Bookmark className="size-3 text-amber" />
            <span className="text-foreground">{s.name}</span>
            <span className="ml-auto text-[10px] text-cyan">#{s.tag}</span>
          </div>
          <div className="truncate text-muted-foreground mt-1">{s.query}</div>
        </div>
      ))}
    </div>
  );
}

function ERDListPanel() {
  const toggleERD = useStore((s) => s.toggleERD);
  const notify = useStore((s) => s.notify);
  const schemaTree = useStore((s) => s.schemaTree);

  const schemas = useMemo(() => {
    if (!schemaTree) return [];
    const counts: Record<string, number> = {};
    schemaTree.forEach((t: SchemaTable) => {
      const s = t.schema || "public";
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ n: name, t: count }));
  }, [schemaTree]);

  return (
    <div className="font-mono text-[12px]">
      {schemas.length === 0 && (
        <div className="text-[10px] text-muted-foreground px-3 py-2">No schemas loaded.</div>
      )}
      {schemas.map((d) => (
        <div
          key={d.n}
          onClick={() => {
            toggleERD();
            notify({ kind: "info", title: "ER diagram toggled", detail: d.n });
          }}
          className="px-3 py-2 border-b border-border/60 hover:bg-secondary/50 cursor-pointer flex items-center gap-2"
        >
          <Network className="size-3.5 text-cyan" />
          <span>{d.n}</span>
          <span className="ml-auto text-[10px] text-muted-foreground">{d.t} tables</span>
        </div>
      ))}
    </div>
  );
}
