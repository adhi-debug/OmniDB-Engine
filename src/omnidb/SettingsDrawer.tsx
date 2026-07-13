import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import {
  X,
  Palette,
  Type,
  KeyRound,
  Save,
  ShieldCheck,
  Gauge,
  Network,
  Database,
  Keyboard,
  ChevronRight,
} from "lucide-react";
import { useStore } from "./store";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "typography", label: "Typography", icon: Type },
  { id: "shortcuts", label: "Keyboard", icon: Keyboard },
  { id: "query", label: "Query Engine", icon: Database },
  { id: "security", label: "Encryption", icon: ShieldCheck },
  { id: "perf", label: "Performance", icon: Gauge },
  { id: "graph", label: "Graph behavior", icon: Network },
  { id: "backup", label: "Backup & Restore", icon: Save },
] as const;

export function SettingsDrawer() {
  const { settingsOpen, setSettingsOpen, accent, setAccent, editorFontSize, setEditorFontSize } = useStore();
  const [section, setSection] = useState<(typeof SECTIONS)[number]["id"]>("appearance");

  return (
    <AnimatePresence>
      {settingsOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[140] bg-background/70 backdrop-blur-sm"
          onClick={() => setSettingsOpen(false)}
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute top-0 right-0 bottom-0 w-[820px] max-w-[95vw] panel-elevated border-l border-border flex"
          >
            <div className="w-[220px] border-r border-border flex flex-col">
              <div className="h-11 px-4 flex items-center justify-between border-b border-border">
                <span className="font-mono text-[12px]">Settings</span>
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="size-7 grid place-items-center text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="flex-1 p-2">
                {SECTIONS.map((s) => {
                  const Ic = s.icon;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSection(s.id)}
                      className={cn(
                        "w-full text-left px-2 h-8 flex items-center gap-2 font-mono text-[11px]",
                        section === s.id
                          ? "bg-amber/15 text-amber"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Ic className="size-3.5" /> {s.label}
                      <ChevronRight className="ml-auto size-3 opacity-60" />
                    </button>
                  );
                })}
              </div>
              <div className="p-3 border-t border-border font-mono text-[9px] text-muted-foreground">
                omnidb engine · v4.21.0 (carbon)
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="px-6 py-6 space-y-6 max-w-2xl">
                {section === "appearance" && (
                  <>
                    <Header title="Appearance" hint="Theme, accent color, density." />
                    <Row label="Theme">
                      <Pills items={["Carbon", "Onyx", "Graphite", "Vapor"]} active="Carbon" />
                    </Row>
                    <Row label="Accent color">
                      <div className="flex items-center gap-2">
                        {(
                          [
                            { id: "amber", c: "#FF9F0A" },
                            { id: "cyan", c: "#00D1FF" },
                            { id: "emerald", c: "#34D399" },
                            { id: "violet", c: "#A78BFA" },
                          ] as const
                        ).map((a) => (
                          <button
                            key={a.id}
                            onClick={() => setAccent(a.id)}
                            className={cn(
                              "size-7 border-2",
                              accent === a.id ? "border-foreground" : "border-border",
                            )}
                            style={{ background: a.c }}
                          />
                        ))}
                      </div>
                    </Row>
                    <Row label="UI density">
                      <Pills items={["Compact", "Cozy", "Comfortable"]} active="Compact" />
                    </Row>
                    <Row label="Scanline overlay">
                      <ToggleRow on />
                    </Row>
                    <Row label="Subtle glow">
                      <ToggleRow on />
                    </Row>
                    <Row label="Animated background grid">
                      <ToggleRow on={false} />
                    </Row>
                  </>
                )}
                {section === "typography" && (
                  <>
                    <Header title="Typography" hint="Editor and interface fonts." />
                    <Row label="Interface font">
                      <Pills items={["Inter", "Gilroy", "IBM Plex Sans"]} active="Inter" />
                    </Row>
                    <Row label="Editor font">
                      <Pills
                        items={["JetBrains Mono", "Fira Code", "Berkeley Mono"]}
                        active="JetBrains Mono"
                      />
                    </Row>
                    <Row label="Editor size">
                      <input
                        type="range"
                        min="11"
                        max="18"
                        value={editorFontSize}
                        onChange={(e) => setEditorFontSize(Number(e.target.value))}
                        className="w-48 accent-amber"
                      />
                      <span className="ml-2 font-mono text-[11px]">{editorFontSize}px</span>
                    </Row>
                    <Row label="Line height">
                      <Pills items={["1.4", "1.5", "1.6", "1.8"]} active="1.5" />
                    </Row>
                    <Row label="Ligatures">
                      <ToggleRow on />
                    </Row>
                  </>
                )}
                {section === "shortcuts" && (
                  <>
                    <Header title="Keyboard shortcuts" hint="Vim-style navigation supported." />
                    <ShortcutTable />
                    <Row label="Vim navigation">
                      <ToggleRow on={false} />
                    </Row>
                  </>
                )}
                {section === "query" && (
                  <>
                    <Header title="Query engine" hint="Behavior of the SQL/Mongo runner." />
                    <Row label="Auto-format on run">
                      <ToggleRow on />
                    </Row>
                    <Row label="Confirm destructive queries">
                      <ToggleRow on />
                    </Row>
                    <Row label="Result row limit">
                      <Pills items={["100", "500", "1k", "5k", "∞"]} active="500" />
                    </Row>
                    <Row label="Statement timeout (ms)">
                      <input
                        className="h-8 w-32 bg-background border border-border px-2 font-mono text-[12px]"
                        defaultValue={30000}
                      />
                    </Row>
                  </>
                )}
                {section === "security" && (
                  <>
                    <Header
                      title="Credential encryption"
                      hint="At-rest encryption for stored secrets."
                    />
                    <Row label="Algorithm">
                      <Pills items={["AES-256-GCM", "ChaCha20-Poly1305"]} active="AES-256-GCM" />
                    </Row>
                    <Row label="Vault location">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        ~/.omnidb/vault.enc
                      </span>
                    </Row>
                    <Row label="Unlock with system keychain">
                      <ToggleRow on />
                    </Row>
                    <Row label="Idle re-lock (min)">
                      <Pills items={["5", "15", "30", "Never"]} active="15" />
                    </Row>
                  </>
                )}
                {section === "perf" && (
                  <>
                    <Header title="Performance" hint="Memory and CPU tuning." />
                    <Row label="Editor virtual scroll">
                      <ToggleRow on />
                    </Row>
                    <Row label="Result virtualization">
                      <ToggleRow on />
                    </Row>
                    <Row label="GPU acceleration">
                      <ToggleRow on />
                    </Row>
                    <Row label="Worker pool size">
                      <Pills items={["2", "4", "8", "auto"]} active="auto" />
                    </Row>
                  </>
                )}
                {section === "graph" && (
                  <>
                    <Header title="Graph behavior" hint="ER diagram interactions." />
                    <Row label="Auto-layout">
                      <Pills items={["force", "hierarchical", "grid"]} active="force" />
                    </Row>
                    <Row label="Animate edges">
                      <ToggleRow on />
                    </Row>
                    <Row label="Preserve drag positions">
                      <ToggleRow on />
                    </Row>
                    <Row label="Schema grouping">
                      <ToggleRow on />
                    </Row>
                  </>
                )}
                {section === "backup" && (
                  <>
                    <Header title="Backup & restore" hint="Workspace state and snippets." />
                    <Row label="Auto-save (sec)">
                      <Pills items={["10", "30", "60", "300"]} active="30" />
                    </Row>
                    <Row label="Cloud sync">
                      <ToggleRow on={false} />
                    </Row>
                    <Row label="Export workspace">
                      <button className="h-8 px-3 border border-amber text-amber font-mono text-[11px] uppercase tracking-widest hover:bg-amber hover:text-primary-foreground">
                        Export .omdb
                      </button>
                    </Row>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Header({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="border-b border-border pb-3 mb-3">
      <h2 className="font-mono text-[18px]">{title}</h2>
      <p className="font-mono text-[11px] text-muted-foreground mt-1">{hint}</p>
    </div>
  );
}
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[200px_1fr] items-center gap-4">
      <div className="font-mono text-[11px] text-muted-foreground">{label}</div>
      <div>{children}</div>
    </div>
  );
}
function Pills({ items, active }: { items: string[]; active: string }) {
  const [v, setV] = useState(active);
  return (
    <div className="flex items-center gap-1">
      {items.map((it) => (
        <button
          key={it}
          onClick={() => setV(it)}
          className={cn(
            "h-7 px-3 border font-mono text-[10px] uppercase tracking-widest",
            v === it
              ? "border-amber text-amber"
              : "border-border text-muted-foreground hover:text-foreground",
          )}
        >
          {it}
        </button>
      ))}
    </div>
  );
}
function ToggleRow({ on }: { on?: boolean }) {
  const [v, setV] = useState(!!on);
  return (
    <button
      onClick={() => setV(!v)}
      className={cn("w-10 h-5 border relative", v ? "bg-amber/25 border-amber" : "border-border")}
    >
      <span
        className={cn(
          "absolute top-[2px] size-3 transition-all",
          v ? "left-[22px] bg-amber" : "left-[2px] bg-muted-foreground",
        )}
      />
    </button>
  );
}
function ShortcutTable() {
  const items = [
    { k: "⌘K", a: "Open command palette" },
    { k: "⌘↵", a: "Run query" },
    { k: "⌘P", a: "Search workspace" },
    { k: "⌘B", a: "Toggle sidebar" },
    { k: "⌘J", a: "Toggle results panel" },
    { k: "⌥⇧E", a: "Toggle ER diagram" },
    { k: "⌘N", a: "New query tab" },
    { k: "⌘W", a: "Close tab" },
    { k: "⌘,", a: "Open settings" },
    { k: "Esc", a: "Close overlay" },
  ];
  return (
    <div className="border border-border">
      {items.map((it, i) => (
        <div
          key={it.k}
          className={cn(
            "flex items-center px-3 h-8 font-mono text-[11px]",
            i % 2 && "bg-secondary/30",
          )}
        >
          <span className="text-foreground/85">{it.a}</span>
          <kbd className="ml-auto px-2 py-0.5 border border-border bg-background text-amber text-[10px]">
            {it.k}
          </kbd>
        </div>
      ))}
    </div>
  );
}
