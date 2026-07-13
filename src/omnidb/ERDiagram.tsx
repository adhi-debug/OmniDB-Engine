import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useStore, type ERTable } from "./store";
import { cn } from "@/lib/utils";
import { Network, ZoomIn, ZoomOut, Maximize, Crosshair, Layers } from "lucide-react";

const TABLE_W = 220;
const ROW_H = 22;
const HEADER_H = 32;

export function ERDiagram() {
  const {
    erTables,
    erEdges,
    spotlightTableId,
    setSpotlightTable,
    connections,
    activeConnectionId,
  } = useStore();
  const conn = connections.find((c) => c.id === activeConnectionId);
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<{ id: string; ox: number; oy: number } | null>(null);
  const [panDrag, setPanDrag] = useState<{ x: number; y: number; px: number; py: number } | null>(
    null,
  );
  const [tables, setTables] = useState(erTables);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTables(erTables);
  }, [erTables]);

  function tableHeight(t: ERTable) {
    return HEADER_H + t.fields.length * ROW_H + 8;
  }
  function edgePath(a: ERTable, b: ERTable) {
    const ax = a.x + TABLE_W,
      ay = a.y + HEADER_H + 20;
    const bx = b.x,
      by = b.y + HEADER_H + 20;
    const mx = (ax + bx) / 2;
    return `M ${ax} ${ay} C ${mx} ${ay}, ${mx} ${by}, ${bx} ${by}`;
  }

  function onPointerDown(e: React.PointerEvent, t: ERTable) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({
      id: t.id,
      ox: e.clientX - pan.x - t.x * zoom,
      oy: e.clientY - pan.y - t.y * zoom,
    });
    setSpotlightTable(t.id);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (drag) {
      setTables((ts) =>
        ts.map((t) =>
          t.id === drag.id
            ? {
                ...t,
                x: (e.clientX - drag.ox - pan.x) / zoom,
                y: (e.clientY - drag.oy - pan.y) / zoom,
              }
            : t,
        ),
      );
      return;
    }
    if (panDrag) {
      setPan({ x: panDrag.px + e.clientX - panDrag.x, y: panDrag.py + e.clientY - panDrag.y });
    }
  }

  return (
    <div className="h-full flex flex-col panel border-l border-border">
      <div className="h-9 border-b border-border px-3 flex items-center gap-2 panel-elevated">
        <Network className="size-3.5 text-cyan" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          live er diagram
        </span>
        <span className="font-mono text-[10px] text-cyan">
          {conn?.name ?? "no connection"} · auto-sync
        </span>
        <div className="ml-auto flex items-center gap-1">
          <IconBtn onClick={() => setZoom((z) => Math.min(2, z + 0.1))}>
            <ZoomIn className="size-3.5" />
          </IconBtn>
          <IconBtn onClick={() => setZoom((z) => Math.max(0.3, z - 0.1))}>
            <ZoomOut className="size-3.5" />
          </IconBtn>
          <IconBtn
            onClick={() => {
              setZoom(0.85);
              setPan({ x: 0, y: 0 });
            }}
          >
            <Maximize className="size-3.5" />
          </IconBtn>
          <IconBtn>
            <Layers className="size-3.5" />
          </IconBtn>
        </div>
      </div>

      <div
        ref={ref}
        className="flex-1 relative overflow-hidden grid-bg cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setPanDrag({ x: e.clientX, y: e.clientY, px: pan.x, py: pan.y });
        }}
        onPointerMove={onPointerMove}
        onPointerUp={() => {
          setDrag(null);
          setPanDrag(null);
        }}
        onPointerCancel={() => {
          setDrag(null);
          setPanDrag(null);
        }}
        onWheel={(e) => {
          e.preventDefault();
          setZoom((z) => Math.min(2, Math.max(0.3, z - e.deltaY * 0.001)));
        }}
      >
        <div className="absolute inset-0 scanlines pointer-events-none" />
        <div
          className="absolute inset-0 origin-top-left"
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
        >
          {/* edges */}
          <svg
            className="absolute inset-0 overflow-visible pointer-events-none"
            width="100%"
            height="100%"
          >
            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path
                  d="M0,0 L10,5 L0,10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  className="text-amber"
                />
              </marker>
              <linearGradient id="edge" x1="0" x2="1">
                <stop offset="0" stopColor="#FF9F0A" stopOpacity="0.7" />
                <stop offset="1" stopColor="#00D1FF" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            {erEdges.map((e, i) => {
              const a = tables.find((t) => t.id === e.from);
              const b = tables.find((t) => t.id === e.to);
              if (!a || !b) return null;
              const highlight = spotlightTableId === a.id || spotlightTableId === b.id;
              return (
                <g key={i}>
                  <motion.path
                    d={edgePath(a, b)}
                    fill="none"
                    stroke="url(#edge)"
                    strokeWidth={highlight ? 1.8 : 1}
                    strokeDasharray={highlight ? "0" : "3 4"}
                    markerEnd="url(#arrow)"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1, opacity: highlight ? 1 : 0.5 }}
                    transition={{ duration: 0.6, delay: i * 0.08 }}
                  />
                  {highlight && (
                    <motion.circle
                      r="3"
                      fill="#FF9F0A"
                      animate={{ offsetDistance: ["0%", "100%"] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                      style={{ offsetPath: `path("${edgePath(a, b)}")` }}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* nodes */}
          {tables.length === 0 && (
            <div className="absolute left-6 top-6 w-72 border border-border bg-background/80 p-4 font-mono text-[11px] text-muted-foreground">
              <div className="text-cyan uppercase tracking-widest mb-2">No ER data</div>
              <div>
                Click Browse schema or the refresh icon in the left panel to load the diagram.
              </div>
            </div>
          )}
          {tables.map((t, i) => {
            const highlight = spotlightTableId === t.id;
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, scale: 0.9, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.3, ease: "easeOut" }}
                style={{ left: t.x, top: t.y, width: TABLE_W }}
                onPointerDown={(e) => onPointerDown(e, t)}
                onClick={() => setSpotlightTable(t.id)}
                onDoubleClick={() =>
                  useStore
                    .getState()
                    .newTab("sql", `SELECT * FROM ${t.name} LIMIT 100;\n`, `${t.name}.sql`)
                }
                className={cn(
                  "absolute panel-elevated border font-mono text-[11px] backdrop-blur-sm select-none",
                  highlight ? "border-amber glow-amber" : "border-border",
                )}
              >
                <div
                  className={cn(
                    "px-2.5 h-8 flex items-center gap-2 border-b border-border",
                    highlight ? "bg-amber/10" : "bg-secondary/40",
                  )}
                >
                  <span
                    className={cn("size-1.5 rounded-full", highlight ? "bg-amber" : "bg-cyan")}
                  />
                  <span className="text-[9px] uppercase tracking-widest text-muted-foreground">
                    {t.schema}
                  </span>
                  <span className="text-foreground">{t.name}</span>
                  <span className="ml-auto text-[9px] text-muted-foreground">
                    {t.fields.length}
                  </span>
                </div>
                <div className="py-1">
                  {t.fields.map((f) => (
                    <div
                      key={f.name}
                      className="px-2.5 py-0.5 flex items-center gap-2 h-[22px] hover:bg-secondary/40"
                    >
                      <span
                        className={cn(
                          "w-3 text-[9px]",
                          f.pk ? "text-amber" : f.fk ? "text-cyan" : "text-muted-foreground/50",
                        )}
                      >
                        {f.pk ? "PK" : f.fk ? "FK" : "·"}
                      </span>
                      <span className="text-foreground/85">{f.name}</span>
                      <span className="ml-auto text-muted-foreground text-[10px]">{f.type}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* minimap */}
        <div className="absolute bottom-3 right-3 w-44 h-28 panel-elevated border border-border p-1">
          <div className="absolute top-1 left-2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
            minimap
          </div>
          <svg viewBox="0 0 1000 600" className="w-full h-full">
            {erEdges.map((e, i) => {
              const a = tables.find((t) => t.id === e.from);
              const b = tables.find((t) => t.id === e.to);
              if (!a || !b) return null;
              return (
                <line
                  key={i}
                  x1={a.x + 80}
                  y1={a.y + 40}
                  x2={b.x + 80}
                  y2={b.y + 40}
                  stroke="#FF9F0A"
                  strokeOpacity="0.3"
                />
              );
            })}
            {tables.map((t) => (
              <rect
                key={t.id}
                x={t.x}
                y={t.y}
                width={TABLE_W}
                height={tableHeight(t)}
                fill={spotlightTableId === t.id ? "#FF9F0A" : "#00D1FF"}
                fillOpacity="0.35"
                stroke="none"
              />
            ))}
          </svg>
        </div>

        {/* legend */}
        <div className="absolute bottom-3 left-3 panel-elevated border border-border px-3 py-2 font-mono text-[10px] text-muted-foreground flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-amber" />
            primary key
          </span>
          <span className="flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-cyan" />
            foreign key
          </span>
          <span className="flex items-center gap-1">
            <Crosshair className="size-3" />
            {Math.round(zoom * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}

function IconBtn({ children, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...p}
      className="size-7 grid place-items-center text-muted-foreground hover:text-foreground hover:bg-secondary"
    >
      {children}
    </button>
  );
}
