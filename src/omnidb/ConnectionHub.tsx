import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import {
  Database,
  Plug,
  X,
  Star,
  Lock,
  Network,
  ServerCog,
  Tag,
  ShieldCheck,
  Check,
  Loader2,
  Plus,
  Trash2,
  Pencil,
  Copy as CopyIcon,
  ChevronRight,
  Filter,
} from "lucide-react";
import { useStore, type Connection, type DBEngine } from "./store";
import { cn } from "@/lib/utils";

const engineMeta: Record<
  DBEngine,
  {
    label: string;
    color: string;
    port: number;
    logo: string;
  }
> = {
  postgres: {
    label: "PostgreSQL",
    color: "text-cyan",
    port: 5432,
    logo: "PG",
  },

  mongodb: {
    label: "MongoDB",
    color: "text-success",
    port: 27017,
    logo: "MG",
  },
};
export function ConnectionHub() {
  const {
    connectionHubOpen,
    setConnectionHubOpen,
    connections,
    activeConnectionId,
    setActiveConnection,
  } = useStore();
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "favorites" | "recent">("all");
  const [envFilter, setEnvFilter] = useState<"all" | "dev" | "staging" | "prod">("all");
  const [drawer, setDrawer] = useState<{
    mode: "new" | "edit";
    engine: DBEngine;
    id?: string;
  } | null>(null);

  const list = connections
    .filter((c) => (filter === "favorites" ? c.favorite : true))
    .filter((c) => envFilter === "all" || c.env === envFilter);
  const sel = connections.find((c) => c.id === (selected ?? activeConnectionId)) ?? connections[0];

  return (
    <AnimatePresence>
      {connectionHubOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[140] bg-background/80 backdrop-blur-sm"
          onClick={() => setConnectionHubOpen(false)}
        >
          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 10, opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-6 panel-elevated border border-border flex overflow-hidden glow-amber"
          >
            {/* header */}
            <div className="absolute top-0 inset-x-0 h-11 border-b border-border flex items-center px-4 panel-elevated z-10">
              <Plug className="size-4 text-amber" />
              <div className="ml-2 font-mono text-[12px]">Connection Hub</div>
              <div className="ml-3 font-mono text-[10px] text-muted-foreground">
                manage credentials Â· tunnels Â· environments
              </div>
              <button
                onClick={() => setConnectionHubOpen(false)}
                className="ml-auto size-8 grid place-items-center text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* left list */}
            <div className="w-[340px] border-r border-border pt-11 flex flex-col">
              <div className="p-3 border-b border-border space-y-2">
                <div className="flex items-center gap-1 font-mono text-[10px]">
                  {(["all", "favorites", "recent"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={cn(
                        "px-2 h-6 uppercase tracking-widest border",
                        filter === f
                          ? "border-amber text-amber"
                          : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {f}
                    </button>
                  ))}
                  <Filter className="size-3 ml-auto text-muted-foreground" />
                </div>
                <div className="flex items-center gap-1 font-mono text-[10px]">
                  {(["all", "dev", "staging", "prod"] as const).map((e) => (
                    <button
                      key={e}
                      onClick={() => setEnvFilter(e)}
                      className={cn(
                        "px-2 h-6 uppercase tracking-widest border",
                        envFilter === e
                          ? "border-cyan text-cyan"
                          : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {list.map((c) => (
                  <ConnCard
                    key={c.id}
                    c={c}
                    selected={(selected ?? activeConnectionId) === c.id}
                    onClick={() => setSelected(c.id)}
                  />
                ))}
              </div>
              <div className="p-3 border-t border-border grid grid-cols-3 gap-1">
                {(["postgres", "mongodb"] as DBEngine[]).map((eng) => (
                  <button
                    key={eng}
                    onClick={() => setDrawer({ mode: "new", engine: eng })}
                    className="h-9 border border-border hover:border-amber font-mono text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 group"
                  >
                    <Plus className="size-3 text-muted-foreground group-hover:text-amber" />
                    <span className={engineMeta[eng].color}>{engineMeta[eng].logo}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* detail */}
            <div className="flex-1 pt-11 overflow-y-auto grid-bg">
              {sel && (
                <ConnDetail
                  c={sel}
                  onConnect={() => {
                    setActiveConnection(sel.id);
                    setConnectionHubOpen(false);
                  }}
                  onEdit={() => setDrawer({ mode: "edit", engine: sel.engine, id: sel.id })}
                />
              )}
            </div>

            {/* drawer */}
            <AnimatePresence>
              {drawer && (
                <motion.div
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="absolute top-11 right-0 bottom-0 w-[480px] panel-elevated border-l border-border z-10 overflow-y-auto"
                >
                  <NewConnectionForm
                    engine={drawer.engine}
                    mode={drawer.mode}
                    connection={connections.find((c) => c.id === drawer.id)}
                    onClose={() => setDrawer(null)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ConnCard({
  c,
  selected,
  onClick,
}: {
  c: Connection;
  selected: boolean;
  onClick: () => void;
}) {
  const m = engineMeta[c.engine];
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left px-3 py-2.5 border-b border-border/60 flex items-start gap-3 hover:bg-secondary/40",
        selected && "bg-amber/8",
      )}
    >
      <div
        className={cn(
          "size-9 grid place-items-center border font-mono text-[10px] font-medium",
          selected ? "border-amber text-amber" : "border-border",
          m.color,
        )}
      >
        {m.logo}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[12px] truncate">{c.name}</span>
          {c.favorite && <Star className="size-3 text-amber fill-amber" />}
          <span
            className={cn(
              "ml-auto size-1.5 rounded-full",
              c.status === "online" && "bg-success",
              c.status === "degraded" && "bg-warning",
              c.status === "offline" && "bg-destructive",
            )}
          />
        </div>
        <div className="font-mono text-[10px] text-muted-foreground truncate mt-0.5">
          {c.user}@{c.host}:{c.port}
        </div>
        <div className="flex items-center gap-1 mt-1.5">
          <span
            className={cn(
              "px-1.5 h-4 text-[9px] uppercase tracking-widest border",
              c.env === "prod" && "border-destructive/60 text-destructive",
              c.env === "staging" && "border-warning/60 text-warning",
              c.env === "dev" && "border-cyan/60 text-cyan",
            )}
          >
            {c.env}
          </span>
          {c.ssl && (
            <span className="px-1.5 h-4 text-[9px] uppercase tracking-widest border border-border text-muted-foreground flex items-center gap-1">
              <Lock className="size-2.5" />
              ssl
            </span>
          )}
          {c.tunnel && (
            <span className="px-1.5 h-4 text-[9px] uppercase tracking-widest border border-border text-muted-foreground flex items-center gap-1">
              <Network className="size-2.5" />
              ssh
            </span>
          )}
          <span className="ml-auto font-mono text-[9px] text-cyan">{c.latencyMs}ms</span>
        </div>
      </div>
    </button>
  );
}

function ConnDetail({
  c,
  onConnect,
  onEdit,
}: {
  c: Connection;
  onConnect: () => void;
  onEdit: () => void;
}) {
  const m = engineMeta[c.engine];
  const testConnection = useStore((s) => s.testConnection);
  const addConnection = useStore((s) => s.addConnection);
  const deleteConnection = useStore((s) => s.deleteConnection);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const notify = useStore((s) => s.notify);
  const [testing, setTesting] = useState<"idle" | "pinging" | "ok" | "error">("idle");
  const [log, setLog] = useState<string[]>([]);
  async function runTest() {
    setTesting("pinging");
    setLog([`> ping ${c.host || c.database}`, `> connecting to ${c.engine}â€¦`]);
    try {
      const res = await testConnection(c);
      if (res.success) {
        setLog((l) => [
          ...l,
          `> connection check passed`,
          `> engine version: ${res.version || "unknown"}`,
          `> latency ${res.latencyMs}ms`,
        ]);
        setTesting("ok");
      } else {
        setLog((l) => [...l, `> connection failed`, `> error: ${res.error || "unknown error"}`]);
        setTesting("error");
      }
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "network error";
      setLog((l) => [...l, `> connection failed`, `> error: ${errorMessage}`]);
      setTesting("error");
    }
  }

  return (
    <div className="p-6 space-y-5 max-w-3xl">
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "size-14 grid place-items-center border-2 font-mono text-[14px]",
            m.color,
            "border-current",
          )}
        >
          {m.logo}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="font-mono text-[20px] text-foreground">{c.name}</h2>
            {c.favorite && <Star className="size-4 text-amber fill-amber" />}
          </div>
          <div className="font-mono text-[11px] text-muted-foreground mt-1">
            {m.label} Â· {c.env.toUpperCase()} Â· last used {c.lastUsed}
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            {c.tags.map((t) => (
              <span
                key={t}
                className="px-2 h-5 text-[9px] uppercase tracking-widest border border-border text-muted-foreground flex items-center gap-1"
              >
                <Tag className="size-2.5" />
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <button
            onClick={onConnect}
            className="h-8 px-4 border border-amber text-amber hover:bg-amber hover:text-primary-foreground font-mono text-[11px] uppercase tracking-widest glow-amber flex items-center gap-2"
          >
            <Plug className="size-3" /> Connect
          </button>
          <button
            onClick={onEdit}
            className="h-7 px-3 border border-border hover:border-foreground text-muted-foreground hover:text-foreground font-mono text-[10px] uppercase tracking-widest flex items-center gap-2"
          >
            <Pencil className="size-3" /> Edit
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px bg-border/40">
        <Field label="Host">
          <span>{c.host}</span>
        </Field>
        <Field label="Port">
          <span>{c.port}</span>
        </Field>
        <Field label="Database">
          <span>{c.database}</span>
        </Field>
        <Field label="User">
          <span>{c.user}</span>
        </Field>
        <Field label="SSL/TLS">{c.ssl ? <Yes /> : <No />}</Field>
        <Field label="SSH Tunnel">{c.tunnel ? <Yes /> : <No />}</Field>
        <Field label="Pool">
          <span>pgbouncer Â· max 50</span>
        </Field>
        <Field label="Encryption">
          <span className="flex items-center gap-1 text-success">
            <ShieldCheck className="size-3" />
            AES-256 (vault)
          </span>
        </Field>
      </div>

      <div className="panel border border-border">
        <div className="px-3 h-8 border-b border-border flex items-center gap-2">
          <ServerCog className="size-3.5 text-cyan" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            connection test
          </span>
          <button
            onClick={runTest}
            className="ml-auto h-6 px-3 border border-cyan text-cyan hover:bg-cyan hover:text-primary-foreground font-mono text-[10px] uppercase tracking-widest flex items-center gap-1.5"
          >
            {testing === "pinging" ? (
              <Loader2 className="size-3 animate-spin" />
            ) : testing === "ok" ? (
              <Check className="size-3" />
            ) : (
              <Plug className="size-3" />
            )}
            {testing === "ok" ? "passed" : testing === "error" ? "failed" : "test"}
          </button>
        </div>
        <div className="p-3 font-mono text-[11px] leading-6 min-h-[100px] bg-background/40">
          {log.length === 0 && (
            <div className="text-muted-foreground">// run test to verify connectivity</div>
          )}
          {log.map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-foreground/85"
            >
              <span className="text-cyan">â€º</span> {l.replace("> ", "")}
            </motion.div>
          ))}
          {testing === "pinging" && (
            <div className="text-amber">
              â€º <span className="blink">â–</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={async () => {
            await addConnection({
              ...c,
              name: `${c.name}-copy`,
              favorite: false,
              tags: [...c.tags, "copy"],
            });
          }}
          className="h-7 px-3 border border-border text-muted-foreground hover:text-foreground font-mono text-[10px] uppercase tracking-widest flex items-center gap-2"
        >
          <CopyIcon className="size-3" /> Duplicate
        </button>
        <button
          onClick={() => toggleFavorite(c.id)}
          className="h-7 px-3 border border-border text-muted-foreground hover:text-foreground font-mono text-[10px] uppercase tracking-widest flex items-center gap-2"
        >
          <Star className="size-3" /> Favorite
        </button>
        <button
          onClick={async () => {
            if (!window.confirm(`Delete connection "${c.name}"?`)) return;
            await deleteConnection(c.id);
            notify({ kind: "warn", title: "Connection deleted", detail: c.name });
          }}
          className="h-7 px-3 border border-destructive/40 text-destructive hover:bg-destructive hover:text-destructive-foreground font-mono text-[10px] uppercase tracking-widest flex items-center gap-2 ml-auto"
        >
          <Trash2 className="size-3" /> Delete
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="panel p-3">
      <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mb-1">
        {label}
      </div>
      <div className="font-mono text-[12px]">{children}</div>
    </div>
  );
}
function Yes() {
  return (
    <span className="flex items-center gap-1 text-success">
      <Check className="size-3" />
      enabled
    </span>
  );
}
function No() {
  return <span className="text-muted-foreground">disabled</span>;
}

function NewConnectionForm({
  engine,
  mode,
  connection,
  onClose,
}: {
  engine: DBEngine;
  mode: "new" | "edit";
  connection?: Connection;
  onClose: () => void;
}) {
  const m = engineMeta[engine];
  const addConnection = useStore((s) => s.addConnection);
  const updateConnection = useStore((s) => s.updateConnection);
  const setActiveConnection = useStore((s) => s.setActiveConnection);
  const testConnection = useStore((s) => s.testConnection);
  const notify = useStore((s) => s.notify);
  const defaults = {
    postgres: { host: "127.0.0.1", database: "postgres", user: "postgres" },
    mongodb: { host: "127.0.0.1", database: "test", user: "" },
  }[engine];
  const [form, setForm] = useState({
    name: connection?.name ?? `local-${engine}`,
    env: connection?.env ?? ("dev" as const),
    host: connection?.host ?? defaults.host,
    port: String(connection?.port ?? m.port),
    database: connection?.database ?? defaults.database,
    user: connection?.user ?? defaults.user,
    password: "",
    tags: connection?.tags.join(", ") ?? engine,
    ssl: connection?.ssl ?? false,
    tunnel: connection?.tunnel ?? false,
    favorite: connection?.favorite ?? false,
  });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const setField = (key: keyof typeof form, value: string | boolean) =>
    setForm((current) => ({ ...current, [key]: value }));
  const draft: Connection = {
    id: connection?.id ?? "draft",
    name: form.name,
    engine,
    host: form.host,
    port: Number(form.port) || m.port,
    database: form.database,
    user: form.user,
    password: form.password,
    ssl: form.ssl,
    tunnel: form.tunnel,
    env: form.env,
    tags: form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    latencyMs: connection?.latencyMs ?? 0,
    favorite: form.favorite,
    lastUsed: connection?.lastUsed ?? "just now",
    status: connection?.status ?? "offline",
  };
  
  if (mode === "edit" && !form.password) {
    delete draft.password;
  }

  async function save(connect: boolean) {
    setSaving(true);
    try {
      if (mode === "edit" && connection) {
        await updateConnection(connection.id, draft);
        if (connect) setActiveConnection(connection.id);
      } else {
        await addConnection(draft);
      }
      notify({
        kind: "success",
        title: mode === "edit" ? "Connection updated" : "Connection saved",
        detail: form.name,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  async function runTypedTest() {
    setTesting(true);
    const res = await testConnection(draft);
    setTesting(false);
    notify({
      kind: res.success ? "success" : "error",
      title: res.success ? "Connection test passed" : "Connection test failed",
      detail: res.success ? `${res.version ?? "unknown"} · ${res.latencyMs}ms` : res.error,
    });
  }

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "size-10 grid place-items-center border-2 font-mono text-[11px]",
            m.color,
            "border-current",
          )}
        >
          {m.logo}
        </div>
        <div>
          <div className="font-mono text-[14px]">
            {mode === "new" ? "New" : "Edit"} {m.label} connection
          </div>
          <div className="font-mono text-[10px] text-muted-foreground">
            Save, test, and connect using the backend.
          </div>
        </div>
        <button
          onClick={onClose}
          className="ml-auto size-7 grid place-items-center text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 font-mono text-[12px]">
        <Input label="Profile name" value={form.name} onChange={(v) => setField("name", v)} />
        <label className="block">
          <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mb-1">
            Environment
          </div>
          <select
            value={form.env}
            onChange={(e) => setField("env", e.target.value)}
            className="w-full h-8 px-2 bg-background border border-border focus:border-amber focus:outline-none font-mono text-[12px]"
          >
            <option value="dev">dev</option>
            <option value="staging">staging</option>
            <option value="prod">prod</option>
          </select>
        </label>
        <Input label="Host / path" value={form.host} onChange={(v) => setField("host", v)} full />
        <Input label="Port" value={form.port} onChange={(v) => setField("port", v)} />
        <Input label="Database" value={form.database} onChange={(v) => setField("database", v)} />
        <Input label="Username" value={form.user} onChange={(v) => setField("user", v)} />
        <Input
          label="Password"
          value={form.password}
          onChange={(v) => setField("password", v)}
          type="password"
        />
        <Input label="Tags (comma)" value={form.tags} onChange={(v) => setField("tags", v)} full />
      </div>

      <Section title="Connection options" icon={Lock}>
        <div className="grid grid-cols-2 gap-3 font-mono text-[12px]">
          <Toggle label="Require SSL" on={form.ssl} onChange={(v) => setField("ssl", v)} />
          <Toggle label="Favorite" on={form.favorite} onChange={(v) => setField("favorite", v)} />
          <Toggle label="Use SSH tunnel" on={form.tunnel} onChange={(v) => setField("tunnel", v)} />
        </div>
      </Section>

      <div className="flex items-center gap-2 pt-2">
        <button
          onClick={() => save(true)}
          disabled={saving}
          className="h-9 px-4 border border-amber text-amber hover:bg-amber hover:text-primary-foreground font-mono text-[11px] uppercase tracking-widest glow-amber disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & connect"}
        </button>
        <button
          onClick={runTypedTest}
          disabled={testing}
          className="h-9 px-4 border border-cyan text-cyan hover:bg-cyan hover:text-primary-foreground font-mono text-[11px] uppercase tracking-widest disabled:opacity-50"
        >
          {testing ? "Testing..." : "Test connection"}
        </button>
        <button
          onClick={onClose}
          className="ml-auto h-9 px-4 border border-border text-muted-foreground hover:text-foreground font-mono text-[11px] uppercase tracking-widest"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  full,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  type?: string;
  full?: boolean;
}) {
  return (
    <label className={cn("block", full && "col-span-2")}>
      <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mb-1">
        {label}
      </div>
      <input
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        type={type}
        className="w-full h-8 px-2 bg-background border border-border focus:border-amber focus:outline-none font-mono text-[12px]"
      />
    </label>
  );
}
function Toggle({
  label,
  on,
  onChange,
}: {
  label: string;
  on?: boolean;
  onChange?: (value: boolean) => void;
}) {
  const [v, setV] = useState(!!on);
  const toggle = () => {
    const next = !v;
    setV(next);
    onChange?.(next);
  };
  return (
    <button
      onClick={toggle}
      className="h-8 px-2 flex items-center gap-2 border border-border text-left"
    >
      <span
        className={cn("w-7 h-3.5 border border-border relative", v && "bg-amber/30 border-amber")}
      >
        <span
          className={cn(
            "absolute top-[1px] size-2.5 bg-foreground transition-all",
            v ? "left-[14px] bg-amber" : "left-[1px]",
          )}
        />
      </span>
      <span className="font-mono text-[11px]">{label}</span>
    </button>
  );
}
function Section({
  title,
  icon: Ic,
  children,
}: {
  title: string;
  icon: typeof Lock;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-border">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-3 h-8 flex items-center gap-2 panel-elevated"
      >
        <Ic className="size-3.5 text-cyan" />
        <span className="font-mono text-[10px] uppercase tracking-widest">{title}</span>
        <ChevronRight className={cn("ml-auto size-3 transition-transform", open && "rotate-90")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
