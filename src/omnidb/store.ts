import { create } from "zustand";

export type DBEngine = "postgres" | "mongodb";
export type Environment = "dev" | "staging" | "prod";

export interface Connection {
  id: string;
  name: string;
  engine: DBEngine;
  host: string;
  port: number;
  database: string;
  user: string;
  password?: string;
  ssl: boolean;
  tunnel: boolean;
  env: Environment;
  tags: string[];
  latencyMs: number;
  favorite: boolean;
  lastUsed: string;
  status: "online" | "offline" | "degraded";
}

export interface FileHandleLike {
  name: string;
  createWritable: () => Promise<{
    write: (contents: string) => Promise<void>;
    close: () => Promise<void>;
  }>;
  getFile: () => Promise<{ text: () => Promise<string>; name: string }>;
}

export interface QueryTab {
  id: string;
  title: string;
  language: "sql" | "mongo";
  content: string;
  fileHandle?: FileHandleLike;
  desktopPath?: string;
  dirty: boolean;
  connectionId: string;
  lastRunMs?: number;
  status: "idle" | "running" | "ok" | "error";
  statements?: string[];
  currentStatementIndex?: number;
}

export interface ResultRow {
  [k: string]: string | number | boolean | null;
}

export interface QueryResult {
  columns: string[];
  rows: ResultRow[];
  durationMs: number;
  rowsAffected: number;
  log: string[];
}

export interface Notification {
  id: string;
  kind: "info" | "success" | "error" | "warn";
  title: string;
  detail?: string;
  ts: number;
}

export interface ERField {
  name: string;
  type: string;
  pk?: boolean;
  fk?: { table: string; field: string };
  nullable?: boolean;
}
export interface ERTable {
  id: string;
  name: string;
  schema: string;
  x: number;
  y: number;
  fields: ERField[];
}
export interface EREdge {
  from: string;
  to: string;
  label?: string;
}

export interface SchemaColumn {
  name: string;
  type: string;
  primary_key?: boolean;
  nullable?: boolean;
}

export interface SchemaTable {
  schema?: string;
  table: string;
  columns?: SchemaColumn[];
}

interface ERDNode {
  id: string;
  label: string;
  schema: string;
  x: number;
  y: number;
  columns: SchemaColumn[];
}

interface ConnectionApiResponse {
  id: number | string;
  name: string;
  engine: string; // string to safely handle any engine type from API
  host: string;
  port: number;
  username: string;
  password?: string;
  database: string;
  ssl_enabled: boolean;
  favorite: boolean;
}

type ConnectionUpdatePayload = Partial<{
  name: string;
  engine: DBEngine;
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  ssl_enabled: boolean;
  favorite: boolean;
}>;

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Network error";
}

export interface UIState {
  booted: boolean;
  setBooted: (b: boolean) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  erdOpen: boolean;
  toggleERD: () => void;
  resultsOpen: boolean;
  toggleResults: () => void;
  commandOpen: boolean;
  setCommandOpen: (b: boolean) => void;
  connectionHubOpen: boolean;
  setConnectionHubOpen: (b: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (b: boolean) => void;
  notificationsOpen: boolean;
  setNotificationsOpen: (b: boolean) => void;
  activeSidebarSection: SidebarSection;
  setSidebarSection: (s: SidebarSection) => void;

  connections: Connection[];
  activeConnectionId: string;
  setActiveConnection: (id: string) => void;

  tabs: QueryTab[];
  activeTabId: string;
  setActiveTab: (id: string) => void;
  closeTab: (id: string) => void;
  newTab: (language?: "sql" | "mongo", content?: string, title?: string) => void;
  updateTabContent: (id: string, content: string) => void;
  newFileOnDisk: (language?: "sql" | "mongo") => Promise<void>;
  openFileFromDisk: () => Promise<void>;
  saveActiveFile: () => Promise<void>;

  result: QueryResult;
  clearResult: () => void;
  running: boolean;
  runQuery: () => Promise<void>;
  cancelQuery: () => void;

  notifications: Notification[];
  notify: (n: Omit<Notification, "id" | "ts">) => void;
  dismiss: (id: string) => void;

  history: { id: string; query: string; ms: number; ts: number; ok: boolean; connection: string }[];
  snippets: { id: string; name: string; query: string; tag: string }[];

  erTables: ERTable[];
  erEdges: EREdge[];
  spotlightTableId: string | null;
  setSpotlightTable: (id: string | null) => void;

  schemaTree: SchemaTable[];
  loadSchema: () => Promise<void>;
  loadERD: () => Promise<void>;
  testConnection: (
    conn: Connection,
  ) => Promise<{ success: boolean; latencyMs: number; version?: string; error?: string }>;

  loadConnections: () => Promise<void>;
  addConnection: (
    conn: Omit<Connection, "id" | "latencyMs" | "status" | "lastUsed">,
  ) => Promise<void>;
  updateConnection: (id: string, conn: Partial<Connection>) => Promise<void>;
  deleteConnection: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;

  accent: "amber" | "cyan" | "emerald" | "violet";
  setAccent: (a: UIState["accent"]) => void;
  editorFontSize: number;
  setEditorFontSize: (s: number) => void;

  selectedText: string;
  setSelectedText: (t: string) => void;
  activeStatementText: string;
  setActiveStatementText: (t: string) => void;
  splitView: boolean;
  toggleSplitView: () => void;
  secondaryTabId: string;
  setSecondaryTab: (id: string) => void;
  saveTab: (id: string) => void;
  nextStatement: (id?: string) => void;
  prevStatement: (id?: string) => void;
}

export type SidebarSection =
  | "explorer"
  | "connections"
  | "history"
  | "snippets"
  | "erd"
  | "notifications"
  | "search"
  | "settings";

const seedERTables: ERTable[] = [
  {
    id: "users",
    name: "users",
    schema: "public",
    x: 60,
    y: 80,
    fields: [
      { name: "id", type: "uuid", pk: true },
      { name: "email", type: "citext" },
      { name: "name", type: "text" },
      { name: "created_at", type: "timestamptz" },
      { name: "tier", type: "text" },
    ],
  },
  {
    id: "orgs",
    name: "organizations",
    schema: "public",
    x: 420,
    y: 60,
    fields: [
      { name: "id", type: "uuid", pk: true },
      { name: "name", type: "text" },
      { name: "plan", type: "text" },
      { name: "owner_id", type: "uuid", fk: { table: "users", field: "id" } },
    ],
  },
  {
    id: "projects",
    name: "projects",
    schema: "public",
    x: 780,
    y: 140,
    fields: [
      { name: "id", type: "uuid", pk: true },
      { name: "org_id", type: "uuid", fk: { table: "orgs", field: "id" } },
      { name: "name", type: "text" },
      { name: "archived", type: "bool" },
    ],
  },
  {
    id: "sessions",
    name: "sessions",
    schema: "auth",
    x: 60,
    y: 360,
    fields: [
      { name: "id", type: "uuid", pk: true },
      { name: "user_id", type: "uuid", fk: { table: "users", field: "id" } },
      { name: "ip", type: "inet" },
      { name: "ua", type: "text" },
      { name: "expires_at", type: "timestamptz" },
    ],
  },
  {
    id: "invoices",
    name: "invoices",
    schema: "billing",
    x: 420,
    y: 360,
    fields: [
      { name: "id", type: "uuid", pk: true },
      { name: "org_id", type: "uuid", fk: { table: "orgs", field: "id" } },
      { name: "amount_cents", type: "int8" },
      { name: "status", type: "text" },
      { name: "issued_at", type: "timestamptz" },
    ],
  },
  {
    id: "events",
    name: "events",
    schema: "telemetry",
    x: 780,
    y: 400,
    fields: [
      { name: "id", type: "uuid", pk: true },
      { name: "project_id", type: "uuid", fk: { table: "projects", field: "id" } },
      { name: "type", type: "text" },
      { name: "payload", type: "jsonb" },
      { name: "ts", type: "timestamptz" },
    ],
  },
];

const seedEdges: EREdge[] = [
  { from: "orgs", to: "users", label: "owner_id" },
  { from: "projects", to: "orgs", label: "org_id" },
  { from: "sessions", to: "users", label: "user_id" },
  { from: "invoices", to: "orgs", label: "org_id" },
  { from: "events", to: "projects", label: "project_id" },
];

const mockColumns = ["id", "email", "name", "tier", "created_at", "last_seen"];
const mockRows = Array.from({ length: 48 }).map((_, i) => ({
  id: `usr_${(0x10ab + i).toString(16)}`,
  email: `${["ada", "linus", "grace", "ken", "barbara", "alan", "edsger", "donald"][i % 8]}.${i}@omnidb.io`,
  name: [
    "Ada Lovelace",
    "Linus T.",
    "Grace Hopper",
    "Ken T.",
    "Barbara L.",
    "Alan K.",
    "Edsger D.",
    "Donald K.",
  ][i % 8],
  tier: ["free", "pro", "team", "enterprise"][i % 4],
  created_at: `2025-${String((i % 12) + 1).padStart(2, "0")}-${String((i % 27) + 1).padStart(2, "0")} 14:${String(i % 60).padStart(2, "0")}:12`,
  last_seen: `${i % 24}h ago`,
})) as ResultRow[];

export function getConnectionString(conn: Connection): string {
  const user = conn.user || "postgres";
  const pwd = conn.password || "";
  const host = conn.host || "127.0.0.1";
  const port = conn.port || 5432;
  const db = conn.database || "postgres";
  if (conn.engine === "postgres") {
    return `postgresql://${user}:${pwd}@${host}:${port}/${db}`;
  }
  if (conn.engine === "mongodb") {
    return `mongodb://${host}:${port}/${db}`;
  }
  return "";
}

function filePickerAvailable() {
  return "showSaveFilePicker" in window && "showOpenFilePicker" in window;
}

type FilePickerWindow = Window &
  typeof globalThis & {
    showSaveFilePicker?: (options?: unknown) => Promise<FileHandleLike>;
    showOpenFilePicker?: (options?: unknown) => Promise<FileHandleLike[]>;
  };

interface DesktopBridge {
  isDesktop: boolean;
  createFile: (options: {
    suggestedName: string;
    language: "sql" | "mongo";
    contents: string;
  }) => Promise<{ path: string; name: string } | null>;
  openFile: () => Promise<{
    path: string;
    name: string;
    contents: string;
  } | null>;
  saveFile: (options: {
    path?: string;
    suggestedName: string;
    language: "sql" | "mongo";
    contents: string;
  }) => Promise<{ path: string; name: string } | null>;
}

function desktopBridge() {
  return (window as Window & { omnidbDesktop?: DesktopBridge }).omnidbDesktop;
}

async function writeFileHandle(fileHandle: FileHandleLike, contents: string) {
  const writable = await fileHandle.createWritable();
  await writable.write(contents);
  await writable.close();
}

function downloadFile(name: string, contents: string) {
  const blob = new Blob([contents], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function splitStatements(query: string): string[] {
  const statements: string[] = [];
  let current = "";
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inLineComment = false;
  let inBlockComment = false;
  let dollarTag = "";

  for (let i = 0; i < query.length; i++) {
    const char = query[i];
    const next = query[i + 1] ?? "";
    if (inLineComment) {
      current += char;
      if (char === "\n") inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      current += char;
      if (char === "*" && next === "/") {
        current += next;
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (dollarTag) {
      if (query.startsWith(dollarTag, i)) {
        current += dollarTag;
        i += dollarTag.length - 1;
        dollarTag = "";
      } else {
        current += char;
      }
      continue;
    }
    if (!inSingleQuote && !inDoubleQuote && char === "-" && next === "-") {
      current += "--";
      inLineComment = true;
      i++;
      continue;
    }
    if (!inSingleQuote && !inDoubleQuote && char === "/" && next === "*") {
      current += "/*";
      inBlockComment = true;
      i++;
      continue;
    }
    if (!inSingleQuote && !inDoubleQuote && char === "$") {
      const tag = query.slice(i).match(/^(\$[A-Za-z_][A-Za-z0-9_]*\$|\$\$)/)?.[0];
      if (tag) {
        dollarTag = tag;
        current += tag;
        i += tag.length - 1;
        continue;
      }
    }
    if (char === "'" && !inDoubleQuote) {
      if (inSingleQuote && next === "'") {
        current += "''";
        i++;
        continue;
      }
      inSingleQuote = !inSingleQuote;
    } else if (char === '"' && !inSingleQuote) {
      if (inDoubleQuote && next === '"') {
        current += '""';
        i++;
        continue;
      }
      inDoubleQuote = !inDoubleQuote;
    } else if (char === ";" && !inSingleQuote && !inDoubleQuote) {
      const stmt = current.trim();
      if (stmt) {
        statements.push(stmt);
      }
      current = "";
      continue;
    }
    current += char;
  }

  const stmt = current.trim();
  if (stmt) {
    statements.push(stmt);
  }

  return statements;
}

export const useStore = create<UIState>((set, get) => ({
  booted: false,
  setBooted: (b) => set({ booted: b }),
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  erdOpen: true,
  toggleERD: () => set((s) => ({ erdOpen: !s.erdOpen })),
  resultsOpen: true,
  toggleResults: () => set((s) => ({ resultsOpen: !s.resultsOpen })),
  selectedText: "",
  setSelectedText: (t) => set({ selectedText: t }),
  activeStatementText: "",
  setActiveStatementText: (t) => set({ activeStatementText: t }),
  splitView: false,
  toggleSplitView: () => set((s) => ({ splitView: !s.splitView })),
  secondaryTabId: "",
  setSecondaryTab: (id) => set({ secondaryTabId: id }),
  saveTab: (id) =>
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === id ? { ...t, dirty: false } : t)),
    })),
  commandOpen: false,
  setCommandOpen: (b) => set({ commandOpen: b }),
  connectionHubOpen: false,
  setConnectionHubOpen: (b) => set({ connectionHubOpen: b }),
  settingsOpen: false,
  setSettingsOpen: (b) => set({ settingsOpen: b }),
  notificationsOpen: false,
  setNotificationsOpen: (b) => set({ notificationsOpen: b }),
  activeSidebarSection: "explorer",
  setSidebarSection: (s) => set({ activeSidebarSection: s, sidebarCollapsed: false }),

  connections: [],
  activeConnectionId: "",
  setActiveConnection: (id) => {
    set({ activeConnectionId: id });
    get().loadSchema();
    get().loadERD();
  },

  tabs: [],
  activeTabId: "",
  setActiveTab: (id) => set({ activeTabId: id }),
  closeTab: (id) =>
    set((s) => {
      const tabs = s.tabs.filter((t) => t.id !== id);
      return { tabs, activeTabId: s.activeTabId === id ? (tabs[0]?.id ?? "") : s.activeTabId };
    }),
  newTab: (language: "sql" | "mongo" = "sql", content?: string, title?: string) =>
    set((s) => {
      const id = `t${Date.now()}`;
      const ext = language === "mongo" ? "js" : "sql";
      const template = language === "mongo" ? "db.collection.find({})" : "SELECT 1;";
      return {
        tabs: [
          ...s.tabs,
          {
            id,
            title: title ?? `untitled-${s.tabs.length + 1}.${ext}`,
            language,
            content: content ?? (language === "mongo" ? template : `-- new query\n${template}\n`),
            dirty: true,
            connectionId: s.activeConnectionId,
            status: "idle",
          },
        ],
        activeTabId: id,
      };
    }),
  updateTabContent: (id, content) =>
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === id ? { ...t, content, dirty: true } : t)),
    })),
  newFileOnDisk: async (language: "sql" | "mongo" = "sql") => {
    const ext = language === "mongo" ? "js" : "sql";
    const template =
      language === "mongo" ? "db.collection.find({})\n" : "-- new query\nSELECT 1;\n";
    const desktop = desktopBridge();
    if (desktop) {
      try {
        const file = await desktop.createFile({
          suggestedName: `untitled-${get().tabs.length + 1}.${ext}`,
          language,
          contents: template,
        });
        if (!file) return;
        const id = `t${Date.now()}`;
        set((s) => ({
          tabs: [
            ...s.tabs,
            {
              id,
              title: file.name,
              language,
              content: template,
              desktopPath: file.path,
              dirty: false,
              connectionId: s.activeConnectionId,
              status: "idle",
            },
          ],
          activeTabId: id,
        }));
      } catch (e) {
        get().notify({ kind: "error", title: "File create failed", detail: errorMessage(e) });
      }
      return;
    }
    if (!filePickerAvailable()) {
      get().newTab(language, template, `untitled-${get().tabs.length + 1}.${ext}`);
      return;
    }

    try {
      const handle = await (window as FilePickerWindow).showSaveFilePicker?.({
        suggestedName: `untitled-${get().tabs.length + 1}.${ext}`,
        types: [
          {
            description: language === "mongo" ? "JavaScript / MongoDB" : "SQL files",
            accept:
              language === "mongo"
                ? { "text/javascript": [".js"], "application/json": [".json"] }
                : { "text/sql": [".sql"], "text/plain": [".txt"] },
          },
        ],
      });
      if (!handle) return;
      await writeFileHandle(handle, template);
      const id = `t${Date.now()}`;
      set((s) => ({
        tabs: [
          ...s.tabs,
          {
            id,
            title: handle.name,
            language,
            content: template,
            fileHandle: handle,
            dirty: false,
            connectionId: s.activeConnectionId,
            status: "idle",
          },
        ],
        activeTabId: id,
      }));
    } catch (e) {
      if ((e as DOMException).name !== "AbortError") {
        get().notify({ kind: "error", title: "File create failed", detail: errorMessage(e) });
      }
    }
  },
  openFileFromDisk: async () => {
    const desktop = desktopBridge();
    if (desktop) {
      try {
        const file = await desktop.openFile();
        if (!file) return;
        const language =
          file.name.endsWith(".js") || file.name.endsWith(".json") ? "mongo" : "sql";
        const id = `t${Date.now()}`;
        set((s) => ({
          tabs: [
            ...s.tabs,
            {
              id,
              title: file.name,
              language,
              content: file.contents,
              desktopPath: file.path,
              dirty: false,
              connectionId: s.activeConnectionId,
              status: "idle",
            },
          ],
          activeTabId: id,
        }));
      } catch (e) {
        get().notify({ kind: "error", title: "File open failed", detail: errorMessage(e) });
      }
      return;
    }
    if (!filePickerAvailable()) return;
    try {
      const handles = await (window as FilePickerWindow).showOpenFilePicker?.({
        multiple: false,
        types: [
          {
            description: "Query files",
            accept: {
              "text/sql": [".sql"],
              "text/javascript": [".js"],
              "application/json": [".json"],
              "text/plain": [".txt"],
            },
          },
        ],
      });
      const handle = handles?.[0];
      if (!handle) return;
      const file = await handle.getFile();
      const content = await file.text();
      const language = file.name.endsWith(".js") || file.name.endsWith(".json") ? "mongo" : "sql";
      const id = `t${Date.now()}`;
      set((s) => ({
        tabs: [
          ...s.tabs,
          {
            id,
            title: file.name,
            language,
            content,
            fileHandle: handle,
            dirty: false,
            connectionId: s.activeConnectionId,
            status: "idle",
          },
        ],
        activeTabId: id,
      }));
    } catch (e) {
      if ((e as DOMException).name !== "AbortError") {
        get().notify({ kind: "error", title: "File open failed", detail: errorMessage(e) });
      }
    }
  },
  saveActiveFile: async () => {
    const activeTab = get().tabs.find((t) => t.id === get().activeTabId);
    if (!activeTab) return;

    try {
      const desktop = desktopBridge();
      if (desktop) {
        const file = await desktop.saveFile({
          path: activeTab.desktopPath,
          suggestedName: activeTab.title,
          language: activeTab.language,
          contents: activeTab.content,
        });
        if (!file) return;
        set((s) => ({
          tabs: s.tabs.map((t) =>
            t.id === activeTab.id
              ? { ...t, title: file.name, desktopPath: file.path, dirty: false }
              : t,
          ),
        }));
        get().notify({ kind: "success", title: "File saved", detail: file.name });
        return;
      }

      let handle = activeTab.fileHandle;
      if (!handle && filePickerAvailable()) {
        handle = await (window as FilePickerWindow).showSaveFilePicker?.({
          suggestedName: activeTab.title,
          types: [
            {
              description: activeTab.language === "mongo" ? "JavaScript / MongoDB" : "SQL files",
              accept:
                activeTab.language === "mongo"
                  ? { "text/javascript": [".js"], "application/json": [".json"] }
                  : { "text/sql": [".sql"], "text/plain": [".txt"] },
            },
          ],
        });
      }

      if (handle) {
        await writeFileHandle(handle, activeTab.content);
        set((s) => ({
          tabs: s.tabs.map((t) =>
            t.id === activeTab.id
              ? { ...t, title: handle.name, fileHandle: handle, dirty: false }
              : t,
          ),
        }));
        get().notify({ kind: "success", title: "File saved", detail: handle.name });
      } else {
        downloadFile(activeTab.title, activeTab.content);
        get().saveTab(activeTab.id);
      }
    } catch (e) {
      if ((e as DOMException).name !== "AbortError") {
        get().notify({ kind: "error", title: "File save failed", detail: errorMessage(e) });
      }
    }
  },

  result: {
    columns: [],
    rows: [],
    durationMs: 0,
    rowsAffected: 0,
    log: [],
  },
  clearResult: () =>
    set({
      result: {
        columns: [],
        rows: [],
        durationMs: 0,
        rowsAffected: 0,
        log: [],
      },
    }),
  running: false,
  runQuery: async () => {
    if (get().running) return;
    set({ running: true });

    const activeTab = get().tabs.find((t) => t.id === get().activeTabId);
    const conn = get().connections.find((c) => c.id === get().activeConnectionId);

    if (!activeTab || !conn) {
      set({ running: false });
      get().notify({
        kind: "warn",
        title: "Nothing to run",
        detail: activeTab ? "Select a connection first." : "Create or select a query tab first.",
      });
      return;
    }

    const start = performance.now();
    const connStr = getConnectionString(conn);

    // CLI-like execution: selection first, otherwise the statement under the cursor.
    const selectedText = get().selectedText;
    const activeStatementText = get().activeStatementText;
    const query = (
      selectedText && selectedText.trim().length > 0
        ? selectedText
        : activeStatementText && activeStatementText.trim().length > 0
          ? activeStatementText
          : activeTab.content
    ).trim();

    if (!query) {
      set({ running: false });
      get().notify({
        kind: "warn",
        title: "Query is empty",
        detail: "Type a query statement before running.",
      });
      return;
    }

    const statements = splitStatements(activeTab.content);
    const foundStmtIndex = statements.findIndex((statement) => statement.trim() === query.trim());
    const stmtIndex = foundStmtIndex >= 0 ? foundStmtIndex : 0;

    // Update tab with statement info
    set((s) => ({
      tabs: s.tabs.map((t) =>
        t.id === s.activeTabId ? { ...t, statements, currentStatementIndex: stmtIndex } : t,
      ),
    }));

    try {
      const response = await fetch(`http://localhost:8000/api/query/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          connection_string: connStr,
          query,
          engine: conn.engine,
        }),
      });

      const data = await response.json();
      const dur = Math.round(performance.now() - start);

      if (response.ok && data.success) {
        const rows = data.rows || [];
        const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
        const stmtInfo = statements.length > 1 ? ` [${stmtIndex + 1}/${statements.length}]` : "";
        const operation = data.operation || query.split(/\s+/)[0]?.toUpperCase() || "QUERY";
        const message = data.message || `${operation} completed`;

        set((s) => ({
          running: false,
          result: {
            columns,
            rows,
            durationMs: dur,
            rowsAffected: data.row_count || rows.length,
            log: [
              ...s.result.log.slice(-80),
              `[omnidb] dispatching → ${conn.name} (${conn.engine})${stmtInfo}`,
              `[result] ${message} · ${data.row_count ?? rows.length} affected · ${rows.length} rows · ${dur} ms`,
            ],
          },
          tabs: s.tabs.map((t) =>
            t.id === s.activeTabId
              ? {
                  ...t,
                  status: "ok" as const,
                  lastRunMs: dur,
                  dirty: false,
                  currentStatementIndex: stmtIndex,
                }
              : t,
          ),
          history: [
            {
              id: `h${Date.now()}`,
              query: query.slice(0, 80),
              ms: dur,
              ts: Date.now(),
              ok: true,
              connection: conn.name,
            },
            ...s.history,
          ].slice(0, 50),
        }));

        get().notify({
          kind: "success",
          title: "Query completed",
          detail: `${dur} ms · ${rows.length} rows${stmtInfo}`,
        });
      } else {
        const errMsg = data.error || "Query failed";
        const stmtInfo = statements.length > 1 ? ` [${stmtIndex + 1}/${statements.length}]` : "";
        set((s) => ({
          running: false,
          result: {
            columns: [],
            rows: [],
            durationMs: dur,
            rowsAffected: 0,
            log: [
              ...s.result.log.slice(-80),
              `[omnidb] dispatching → ${conn.name} (${conn.engine})${stmtInfo}`,
              `[error] ${errMsg}`,
            ],
          },
          tabs: s.tabs.map((t) =>
            t.id === s.activeTabId
              ? { ...t, status: "error" as const, lastRunMs: dur, dirty: false }
              : t,
          ),
          history: [
            {
              id: `h${Date.now()}`,
              query: query.slice(0, 80),
              ms: dur,
              ts: Date.now(),
              ok: false,
              connection: conn.name,
            },
            ...s.history,
          ].slice(0, 50),
        }));

        get().notify({
          kind: "error",
          title: "Query failed",
          detail: errMsg,
        });
      }
    } catch (e) {
      const dur = Math.round(performance.now() - start);
      const errMsg = e instanceof Error ? e.message : "Backend query execution failed";

      set((s) => ({
        running: false,
        result: {
          columns: [],
          rows: [],
          durationMs: dur,
          rowsAffected: 0,
          log: [
            ...s.result.log.slice(-80),
            `[omnidb] dispatching to ${conn.name} (${conn.engine})`,
            `[error] ${errMsg}`,
          ],
        },
        tabs: s.tabs.map((t) =>
          t.id === s.activeTabId ? { ...t, status: "error" as const, lastRunMs: dur } : t,
        ),
        history: [
          {
            id: `h${Date.now()}`,
            query: query.slice(0, 80),
            ms: dur,
            ts: Date.now(),
            ok: false,
            connection: conn.name,
          },
          ...s.history,
        ].slice(0, 50),
      }));

      get().notify({
        kind: "error",
        title: "Backend unavailable",
        detail: errMsg,
      });
    }
  },
  cancelQuery: () => {
    if (!get().running) return;
    set({ running: false });
    get().notify({ kind: "warn", title: "Query cancelled", detail: "Execution aborted by user." });
  },

  nextStatement: (id?: string) => {
    const tabId = id ?? get().activeTabId;
    set((s) => ({
      tabs: s.tabs.map((t) => {
        if (t.id === tabId && t.statements && t.statements.length > 1) {
          const current = t.currentStatementIndex ?? 0;
          return { ...t, currentStatementIndex: (current + 1) % t.statements.length };
        }
        return t;
      }),
    }));
  },

  prevStatement: (id?: string) => {
    const tabId = id ?? get().activeTabId;
    set((s) => ({
      tabs: s.tabs.map((t) => {
        if (t.id === tabId && t.statements && t.statements.length > 1) {
          const current = t.currentStatementIndex ?? t.statements.length - 1;
          return {
            ...t,
            currentStatementIndex: (current - 1 + t.statements.length) % t.statements.length,
          };
        }
        return t;
      }),
    }));
  },

  notifications: [],
  notify: (n) =>
    set((s) => ({
      notifications: [{ ...n, id: `n${Date.now()}`, ts: Date.now() }, ...s.notifications].slice(
        0,
        12,
      ),
    })),
  dismiss: (id) => set((s) => ({ notifications: s.notifications.filter((x) => x.id !== id) })),

  history: [],
  snippets: [
    {
      id: "s1",
      name: "Find large tables",
      tag: "postgres",
      query: `SELECT relname AS table_name,
       pg_size_pretty(pg_total_relation_size(relid)) AS total_size,
       pg_total_relation_size(relid) AS size_bytes
FROM pg_catalog.pg_statio_user_tables
ORDER BY pg_total_relation_size(relid) DESC
LIMIT 10;`,
    },
    {
      id: "s2",
      name: "Active connections",
      tag: "postgres",
      query: `SELECT pid, usename, application_name, state, query_start, query
FROM pg_stat_activity
WHERE state != 'idle'
ORDER BY query_start ASC;`,
    },
    {
      id: "s3",
      name: "List all indexes",
      tag: "postgres",
      query: `SELECT tablename, indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;`,
    },
    {
      id: "s4",
      name: "Basic aggregation",
      tag: "mongo",
      query: `db.collection.aggregate([
  { $match: { status: "active" } },
  { $group: { _id: "$category", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);`,
    },
  ],

  erTables: seedERTables,
  erEdges: seedEdges,
  spotlightTableId: null,
  setSpotlightTable: (id) => set({ spotlightTableId: id }),

  schemaTree: [],
  loadSchema: async () => {
    const conn = get().connections.find((c) => c.id === get().activeConnectionId);
    if (!conn) return;
    try {
      const connStr = getConnectionString(conn);
      const res = await fetch(
        `http://localhost:8000/api/schema/tree?connection_string=${encodeURIComponent(connStr)}&engine=${conn.engine}`,
      );
      const data = await res.json();
      if (data.success) {
        set({ schemaTree: data.tables });
      }
    } catch (e) {
      console.warn("Failed to load schema from API", e);
    }
  },
  loadERD: async () => {
    const conn = get().connections.find((c) => c.id === get().activeConnectionId);
    if (!conn) return;
    try {
      const connStr = getConnectionString(conn);
      if (!connStr) return; // no valid connection string, keep current ERD
      const res = await fetch(
        `http://localhost:8000/api/erd/?connection_string=${encodeURIComponent(connStr)}&engine=${conn.engine}`,
      );
      const data = await res.json();
      if (data.success && data.nodes && data.nodes.length > 0) {
        const erTables = data.nodes.map((n: ERDNode) => ({
          id: n.id,
          name: n.label,
          schema: n.schema,
          x: n.x,
          y: n.y,
          fields: n.columns.map((c) => ({
            name: c.name,
            type: c.type,
            pk: c.primary_key || false,
            nullable: c.nullable || false,
          })),
        }));
        set({ erTables, erEdges: data.edges || [] });
      }
      // If success=false or 0 nodes, keep existing ERD data (seed or previous)
    } catch (e) {
      console.warn("Failed to load ERD from API — keeping existing data", e);
    }
  },
  testConnection: async (conn) => {
    try {
      const res = await fetch(`http://localhost:8000/api/connection/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          engine: conn.engine,
          host: conn.host,
          port: Number(conn.port),
          username: conn.user || "",
          password: conn.password || "",
          database: conn.database,
        }),
      });
      const data = await res.json();
      return {
        success: data.success,
        latencyMs: data.latency_ms || 0,
        version: data.database_version,
        error: data.error,
      };
    } catch (e) {
      console.warn("Connection test API failed", e);
      return {
        success: false,
        latencyMs: 0,
        error: errorMessage(e),
      };
    }
  },
  loadConnections: async () => {
    try {
      const res = await fetch("http://localhost:8000/api/connection/");
      const data = await res.json();
      if (Array.isArray(data)) {
        const validEngines: DBEngine[] = ["postgres", "mongodb"];
        const mapped = data
          .filter((c: ConnectionApiResponse) => validEngines.includes(c.engine as DBEngine))
          .map((c: ConnectionApiResponse) => ({
            id: String(c.id),
            name: c.name,
            engine: c.engine as DBEngine,
            host: c.host,
            port: c.port,
            database: c.database,
            user: c.username,
            password: c.password,
            ssl: c.ssl_enabled,
            tunnel: false,
            env: c.favorite ? ("prod" as const) : ("dev" as const),
            tags: c.favorite ? ["primary"] : ["dev"],
            latencyMs: 12,
            favorite: c.favorite,
            lastUsed: "just now",
            status: "online" as const,
          }));
        set({
          connections: mapped,
          activeConnectionId:
            mapped.find((c) => c.engine === "postgres")?.id ?? mapped[0]?.id ?? "",
        });
        if (
          mapped.length > 0 &&
          !mapped.some((c: Connection) => c.id === get().activeConnectionId)
        ) {
          // Prefer first postgres, otherwise first available connection
          const preferred = mapped.find((c: Connection) => c.engine === "postgres") ?? mapped[0];
          get().setActiveConnection(preferred.id);
        }
      }
    } catch (e) {
      console.warn("Failed to load connections", e);
    }
  },
  addConnection: async (conn) => {
    try {
      const res = await fetch("http://localhost:8000/api/connection/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: conn.name,
          engine: conn.engine,
          host: conn.host,
          port: Number(conn.port),
          username: conn.user || "",
          password: conn.password || "",
          database: conn.database || "",
          ssl_enabled: conn.ssl,
          favorite: conn.favorite,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        await get().loadConnections();
        if (data.id) {
          get().setActiveConnection(String(data.id));
        }
        get().notify({ kind: "success", title: "Connection created", detail: conn.name });
      }
    } catch (e) {
      console.warn("Failed to add connection", e);
    }
  },
  updateConnection: async (id, conn) => {
    try {
      const payload: ConnectionUpdatePayload = {};
      if (conn.name !== undefined) payload.name = conn.name;
      if (conn.engine !== undefined) payload.engine = conn.engine;
      if (conn.host !== undefined) payload.host = conn.host;
      if (conn.port !== undefined) payload.port = Number(conn.port);
      if (conn.user !== undefined) payload.username = conn.user;
      if (conn.password !== undefined) payload.password = conn.password;
      if (conn.database !== undefined) payload.database = conn.database;
      if (conn.ssl !== undefined) payload.ssl_enabled = conn.ssl;
      if (conn.favorite !== undefined) payload.favorite = conn.favorite;

      const res = await fetch(`http://localhost:8000/api/connection/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await get().loadConnections();
        get().notify({ kind: "success", title: "Connection updated" });
      }
    } catch (e) {
      console.warn("Failed to update connection", e);
    }
  },
  deleteConnection: async (id) => {
    try {
      const res = await fetch(`http://localhost:8000/api/connection/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await get().loadConnections();
        if (get().activeConnectionId === id) {
          const next = get().connections[0]?.id || "";
          set({ activeConnectionId: next });
        }
        get().notify({ kind: "warn", title: "Connection deleted" });
      }
    } catch (e) {
      console.warn("Failed to delete connection", e);
    }
  },
  toggleFavorite: async (id) => {
    const conn = get().connections.find((c) => c.id === id);
    if (!conn) return;
    await get().updateConnection(id, { favorite: !conn.favorite });
  },

  accent: "amber",
  setAccent: (a) => set({ accent: a }),
  editorFontSize: 13,
  setEditorFontSize: (s) => set({ editorFontSize: s }),
}));
