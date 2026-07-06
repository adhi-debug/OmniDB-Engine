import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Square,
  Command,
  Search,
  Bell,
  Sun,
  Moon,
  Minimize2,
  Maximize2,
  X,
  PanelLeft,
  PanelRight,
  PanelBottom,
  Activity,
  ChevronDown,
  Plug,
  ChevronUp,
} from "lucide-react";
import { useStore, type UIState } from "./store";
import { Logo } from "./BootScreen";
import { cn } from "@/lib/utils";

export function Toolbar() {
  const {
    connections,
    activeConnectionId,
    setConnectionHubOpen,
    running,
    runQuery,
    cancelQuery,
    setCommandOpen,
    toggleSidebar,
    toggleERD,
    toggleResults,
    setNotificationsOpen,
    notifications,
    accent,
    setAccent,
    notify,
    activeTabId,
    closeTab,
    tabs,
    nextStatement,
    prevStatement,
  } = useStore();
  const conn = connections.find((c) => c.id === activeConnectionId);
  const activeTab = tabs.find((t) => t.id === activeTabId);
  const stmtCount = activeTab?.statements?.length ?? 0;
  const currentStmtIndex = activeTab?.currentStatementIndex ?? 0;

  return (
    <div className="h-11 border-b border-border panel-elevated flex items-stretch select-none overflow-hidden">
      {/* logo */}
      <div className="w-11 md:w-[300px] shrink-0 border-r border-border flex items-center px-2 md:pl-3 md:pr-2 gap-2">
        <div className="hidden md:block">
          <Logo size={22} />
        </div>
        <div className="flex-1" />
        <button
          onClick={toggleSidebar}
          className="size-7 grid place-items-center text-muted-foreground hover:text-foreground"
          title="Toggle sidebar (⌘B)"
        >
          <PanelLeft className="size-3.5" />
        </button>
      </div>

      {/* connection chip */}
      <button
        onClick={() => setConnectionHubOpen(true)}
        className="hidden sm:flex px-3 items-center gap-2.5 border-r border-border hover:bg-secondary/50 group"
      >
        <div className="relative">
          <div
            className={cn(
              "size-1.5 rounded-full pulse-dot",
              conn?.status === "online" && "bg-success text-success",
              conn?.status === "degraded" && "bg-warning text-warning",
              conn?.status === "offline" && "bg-destructive text-destructive",
            )}
          />
        </div>
        <div className="leading-tight text-left">
          <div className="font-mono text-[11px] text-foreground">{conn?.name}</div>
          <div className="font-mono text-[9px] text-muted-foreground uppercase tracking-widest">
            {conn?.engine} · {conn?.env}
          </div>
        </div>
        <ChevronDown className="size-3 text-muted-foreground" />
      </button>

      {/* run controls */}
      <div className="flex shrink-0 items-center gap-1 px-2 border-r border-border">
        <button
          onClick={runQuery}
          disabled={running}
          className={cn(
            "h-7 px-3 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest border",
            running
              ? "border-amber/30 text-amber/50"
              : "border-amber text-amber hover:bg-amber hover:text-primary-foreground glow-amber",
          )}
          title="Run (⌘↵)"
        >
          {running ? <RunningSpinner /> : <Play className="size-3" />} Run
        </button>
        <button
          onClick={cancelQuery}
          disabled={!running}
          className={cn(
            "h-7 px-2 hidden sm:flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest border",
            running
              ? "border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              : "border-border text-muted-foreground/50",
          )}
          title="Stop"
        >
          <Square className="size-3" /> Stop
        </button>

        {/* statement navigation */}
        {stmtCount > 1 && (
          <div className="flex items-center gap-1 ml-2 pl-2 border-l border-border">
            <button
              onClick={() => prevStatement(activeTabId)}
              disabled={running}
              className="h-7 px-1.5 flex items-center border border-border text-muted-foreground hover:text-foreground disabled:opacity-50"
              title="Previous statement"
            >
              <ChevronUp className="size-3" />
            </button>
            <div className="px-2 font-mono text-[11px] text-muted-foreground">
              <span className="text-cyan">{currentStmtIndex + 1}</span>
              <span>/{stmtCount}</span>
            </div>
            <button
              onClick={() => nextStatement(activeTabId)}
              disabled={running}
              className="h-7 px-1.5 flex items-center border border-border text-muted-foreground hover:text-foreground disabled:opacity-50"
              title="Next statement"
            >
              <ChevronDown className="size-3" />
            </button>
          </div>
        )}
      </div>

      {/* latency */}
      <div className="hidden xl:flex px-3 border-r border-border items-center gap-2 font-mono text-[10px] text-muted-foreground">
        <Activity className="size-3 text-cyan" />
        <span>latency</span>
        <span className="text-cyan">{conn?.latencyMs}ms</span>
        <Sparkline />
      </div>

      {/* search everywhere */}
      <button
        onClick={() => setCommandOpen(true)}
        className="hidden lg:flex flex-1 mx-2 my-1.5 px-3 border border-border bg-background/60 items-center gap-2 text-muted-foreground hover:border-amber/40 hover:text-foreground transition-colors"
      >
        <Search className="size-3.5" />
        <span className="font-mono text-[11px]">
          Search everywhere · tables, queries, snippets, actions…
        </span>
        <span className="ml-auto flex items-center gap-1 font-mono text-[10px]">
          <kbd className="px-1.5 py-0.5 border border-border bg-secondary">⌘</kbd>
          <kbd className="px-1.5 py-0.5 border border-border bg-secondary">K</kbd>
        </span>
      </button>

      {/* right cluster */}
      <div className="ml-auto flex shrink-0 items-center gap-0.5 px-1 sm:px-2 border-l border-border">
        <ToolBtn onClick={toggleERD} title="Toggle ER diagram (⌥⇧E)">
          <PanelRight className="size-3.5" />
        </ToolBtn>
        <ToolBtn onClick={toggleResults} title="Toggle results (⌘J)">
          <PanelBottom className="size-3.5" />
        </ToolBtn>
        <ToolBtn onClick={() => setCommandOpen(true)} title="Command palette (⌘K)">
          <Command className="size-3.5" />
        </ToolBtn>
        <ToolBtn onClick={() => setNotificationsOpen(true)} title="Notifications">
          <Bell className="size-3.5" />
          {notifications.length > 0 && (
            <span className="absolute top-1 right-1 size-1.5 rounded-full bg-amber" />
          )}
        </ToolBtn>
        <ToolBtn
          onClick={() => {
            const accents = ["amber", "cyan", "emerald", "violet"];
            const currentIdx = accents.indexOf(accent);
            const nextAccent = accents[(currentIdx + 1) % accents.length];
            setAccent(nextAccent as Exclude<UIState["accent"], undefined>);
            notify({
              kind: "info",
              title: "Theme updated",
              detail: `Accent changed to ${nextAccent}.`,
            });
          }}
          title="Cycle theme accent"
        >
          <Moon className="size-3.5" />
        </ToolBtn>
      </div>

      {/* window controls */}
      <div className="hidden sm:flex items-center border-l border-border">
        <ToolBtn onClick={toggleResults} title="Minimize Results Panel">
          <Minimize2 className="size-3" />
        </ToolBtn>
        <ToolBtn onClick={toggleERD} title="Maximize Query Editor View">
          <Maximize2 className="size-3" />
        </ToolBtn>
        <button
          onClick={() => {
            if (activeTabId) {
              closeTab(activeTabId);
              notify({ kind: "info", title: "Tab closed" });
            } else {
              notify({ kind: "warn", title: "No tab to close" });
            }
          }}
          title="Close Active Tab"
          className="size-9 grid place-items-center text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function ToolBtn({ children, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...p}
      className="relative size-9 grid place-items-center text-muted-foreground hover:text-foreground hover:bg-secondary/60"
    >
      {children}
    </button>
  );
}

function RunningSpinner() {
  return (
    <motion.span
      className="inline-block size-3 border border-amber border-t-transparent rounded-full"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
    />
  );
}

function Sparkline() {
  const pts = [10, 14, 12, 18, 9, 22, 16, 19, 11, 14, 13, 17];
  const w = 64,
    h = 16;
  const max = Math.max(...pts);
  const d = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${(i / (pts.length - 1)) * w} ${h - (p / max) * h}`)
    .join(" ");
  return (
    <svg width={w} height={h} className="opacity-80">
      <path d={d} stroke="currentColor" className="text-cyan" strokeWidth="1" fill="none" />
    </svg>
  );
}
