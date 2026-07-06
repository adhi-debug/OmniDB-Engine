import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  Table as TableIcon,
  Braces,
  Terminal as TerminalIcon,
  AlertCircle,
  Activity,
  Download,
  Copy as CopyIcon,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";
import { useStore, type ResultRow } from "./store";
import { cn } from "@/lib/utils";

type Tab = "grid" | "json" | "logs" | "errors" | "metrics";

function toCsv(rows: ResultRow[], columns: string[]) {
  const escapeCell = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [
    columns.join(","),
    ...rows.map((row) => columns.map((column) => escapeCell(row[column])).join(",")),
  ].join("\n");
}

export function Results() {
  const { result, running, notify } = useStore();
  const [tab, setTab] = useState<Tab>("grid");
  const [filterText, setFilterText] = useState("");
  const filteredRows = result.rows.filter((row) => {
    const needle = filterText.trim().toLowerCase();
    if (!needle) return true;
    return Object.values(row).some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(needle),
    );
  });

  const copyResults = async () => {
    await navigator.clipboard?.writeText(JSON.stringify(filteredRows, null, 2));
    notify({ kind: "success", title: "Results copied", detail: `${filteredRows.length} rows` });
  };

  const exportCsv = () => {
    const blob = new Blob([toCsv(filteredRows, result.columns)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "omnidb-results.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify({ kind: "success", title: "Results exported", detail: `${filteredRows.length} rows` });
  };

  return (
    <div className="h-full flex flex-col panel border-t border-border">
      <div className="h-9 flex items-stretch border-b border-border panel-elevated">
        {[
          { id: "grid" as const, icon: TableIcon, label: "Result" },
          { id: "json" as const, icon: Braces, label: "JSON" },
          { id: "logs" as const, icon: TerminalIcon, label: "Logs" },
          { id: "errors" as const, icon: AlertCircle, label: "Errors" },
          { id: "metrics" as const, icon: Activity, label: "Metrics" },
        ].map((t) => {
          const Ic = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "relative px-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest border-r border-border",
                active ? "text-amber" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId="res-underline"
                  className="absolute inset-x-0 top-0 h-[2px] bg-amber"
                />
              )}
              <Ic className="size-3.5" /> {t.label}
            </button>
          );
        })}
        <div className="ml-auto flex items-center gap-3 px-3 font-mono text-[10px] text-muted-foreground">
          <span>
            <span className="text-cyan">{filteredRows.length}</span> rows
          </span>
          <span>
            <span className="text-cyan">{result.durationMs}</span> ms
          </span>
          <div className="flex items-center gap-1">
            <button className="size-6 grid place-items-center hover:text-foreground" title="Filter">
              <Filter className="size-3.5" />
            </button>
            <button
              onClick={copyResults}
              className="size-6 grid place-items-center hover:text-foreground"
              title="Copy"
            >
              <CopyIcon className="size-3.5" />
            </button>
            <button
              onClick={exportCsv}
              className="size-6 grid place-items-center hover:text-foreground"
              title="Export CSV"
            >
              <Download className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        {running && <RunningOverlay />}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute inset-0"
          >
            {tab === "grid" && <Grid rows={filteredRows} columns={result.columns} />}
            {tab === "json" && <JsonView rows={filteredRows} />}
            {tab === "logs" && <Logs />}
            {tab === "errors" && <ErrorsView />}
            {tab === "metrics" && <Metrics />}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="h-7 border-t border-border px-3 flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
        <div className="flex items-center gap-1">
          <Search className="size-3" />
          <input
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            className="bg-transparent outline-none w-40"
            placeholder="filter rows..."
          />
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button disabled className="size-5 grid place-items-center text-muted-foreground/40">
            <ChevronLeft className="size-3" />
          </button>
          <span>
            {filteredRows.length === 0
              ? "0 rows"
              : `1 - ${filteredRows.length} of ${filteredRows.length}`}
          </span>
          <button disabled className="size-5 grid place-items-center text-muted-foreground/40">
            <ChevronRight className="size-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

function RunningOverlay() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 backdrop-blur-[1px] bg-background/40 grid place-items-center"
    >
      <div className="flex flex-col items-center gap-3">
        <motion.div
          className="relative size-10"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
        >
          <div className="absolute inset-0 border border-amber/40" />
          <div className="absolute inset-1 border border-cyan/40" />
          <div className="absolute inset-2 border border-amber" />
        </motion.div>
        <div className="font-mono text-[10px] uppercase tracking-widest text-amber">
          executing query...
        </div>
      </div>
    </motion.div>
  );
}

function Grid({ rows, columns }: { rows: ResultRow[]; columns: string[] }) {
  const { result } = useStore();
  if (rows.length === 0) {
    const error = result.log.find((line) => line.toLowerCase().includes("[error]"));
    return (
      <div className="h-full grid place-items-center font-mono text-[11px] text-muted-foreground">
        <div className="max-w-md text-center space-y-2">
          <div
            className={cn("uppercase tracking-widest", error ? "text-destructive" : "text-cyan")}
          >
            {error ? "Query error" : "No rows"}
          </div>
          <div>
            {error ? error.replace("[error]", "").trim() : "Run a query to see results here."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto">
      <table className="w-full font-mono text-[11px] border-separate border-spacing-0">
        <thead className="sticky top-0 z-10 panel-elevated">
          <tr>
            <th className="w-10 text-right pr-2 py-1.5 border-b border-border text-muted-foreground font-normal">
              #
            </th>
            {columns.map((c) => (
              <th key={c} className="text-left px-3 py-1.5 border-b border-border font-normal">
                <div className="flex items-center gap-1.5">
                  <span className="text-amber">{c}</span>
                  <span className="text-[9px] uppercase text-muted-foreground">text</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <motion.tr
              key={i}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.005 }}
              className="hover:bg-secondary/40 group"
            >
              <td className="text-right pr-2 py-1 border-b border-border/40 text-muted-foreground">
                {i + 1}
              </td>
              {columns.map((c) => (
                <td key={c} className="px-3 py-1 border-b border-border/40">
                  <span className={cn(typeof r[c] === "number" && "text-cyan")}>
                    {String(r[c])}
                  </span>
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function JsonView({ rows }: { rows: ResultRow[] }) {
  const text = JSON.stringify(rows.slice(0, 5), null, 2);
  return (
    <pre className="h-full overflow-auto p-4 font-mono text-[11px] leading-5 text-foreground/85">
      <span className="text-muted-foreground">{`// first 5 of ${rows.length} rows`}</span>
      {"\n"}
      {text}
    </pre>
  );
}

function Logs() {
  const { result } = useStore();
  return (
    <div className="h-full overflow-auto p-4 font-mono text-[11px] leading-6">
      {result.log.map((l, i) => (
        <div key={i} className="flex gap-3">
          <span className="text-muted-foreground w-16 shrink-0">+{(i + 1) * 4}ms</span>
          <span
            className={cn(
              l.includes("error") ? "text-destructive" : "text-foreground/85",
              l.startsWith("[planner]") && "text-cyan",
              l.startsWith("[result]") && "text-amber",
            )}
          >
            {l}
          </span>
        </div>
      ))}
      <div className="flex gap-3 mt-2">
        <span className="text-muted-foreground w-16 shrink-0">&gt;</span>
        <span className="text-foreground/60">
          awaiting next dispatch<span className="blink">|</span>
        </span>
      </div>
    </div>
  );
}

function ErrorsView() {
  const { result } = useStore();
  const errors = result.log.filter((line) => line.toLowerCase().includes("[error]"));
  if (errors.length === 0) {
    return (
      <div className="h-full grid place-items-center text-muted-foreground font-mono text-[11px]">
        <div className="flex items-center gap-2">
          <AlertCircle className="size-4 text-success" /> No errors in current session.
        </div>
      </div>
    );
  }
  return (
    <div className="h-full overflow-auto p-4 font-mono text-[11px] leading-6 text-destructive">
      {errors.map((error, index) => (
        <div key={index}>{error}</div>
      ))}
    </div>
  );
}

function Metrics() {
  const { result } = useStore();
  const bars = [12, 24, 18, 32, 22, 40, 28, 35, 30, 44, 38, 42];
  return (
    <div className="h-full grid grid-cols-3 gap-px bg-border/40">
      <Card label="rows" value={String(result.rows.length)} sub="current result">
        <Bars data={bars} />
      </Card>
      <Card label="duration" value={`${result.durationMs} ms`} sub="last run">
        <Bars data={bars.slice().reverse()} color="cyan" />
      </Card>
      <Card label="affected" value={String(result.rowsAffected)} sub="operation count">
        <Bars data={[8, 10, 14, 12, 9, 18, 22, 19, 16, 20, 17, 24]} />
      </Card>
    </div>
  );
}

function Card({
  label,
  value,
  sub,
  children,
}: {
  label: string;
  value: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <div className="panel p-3 flex flex-col gap-2">
      <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className="font-mono text-2xl text-amber">{value}</div>
      <div className="font-mono text-[10px] text-cyan">{sub}</div>
      <div className="flex-1 grid place-items-end">{children}</div>
    </div>
  );
}

function Bars({ data, color = "amber" }: { data: number[]; color?: "amber" | "cyan" }) {
  const max = Math.max(...data);
  return (
    <div className="flex items-end gap-1 h-12 w-full">
      {data.map((d, i) => (
        <motion.div
          key={i}
          initial={{ height: 0 }}
          animate={{ height: `${(d / max) * 100}%` }}
          transition={{ delay: i * 0.02 }}
          className={cn("flex-1", color === "amber" ? "bg-amber/70" : "bg-cyan/70")}
        />
      ))}
    </div>
  );
}
