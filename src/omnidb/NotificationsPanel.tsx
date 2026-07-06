import { AnimatePresence, motion } from "framer-motion";
import { Bell, X, CheckCircle2, AlertTriangle, Info, XCircle } from "lucide-react";
import { useStore, type Notification } from "./store";
import { cn } from "@/lib/utils";

export function NotificationsPanel() {
  const { notificationsOpen, setNotificationsOpen, notifications, dismiss } = useStore();
  return (
    <AnimatePresence>
      {notificationsOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[130] bg-background/50"
          onClick={() => setNotificationsOpen(false)}
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute top-0 right-0 bottom-0 w-[420px] panel-elevated border-l border-border flex flex-col"
          >
            <div className="h-11 border-b border-border px-4 flex items-center gap-2">
              <Bell className="size-4 text-amber" />
              <span className="font-mono text-[12px]">Notifications</span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {notifications.length} active
              </span>
              <button
                onClick={() => setNotificationsOpen(false)}
                className="ml-auto size-7 grid place-items-center text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {notifications.map((n) => (
                <NotifRow key={n.id} n={n} onDismiss={() => dismiss(n.id)} />
              ))}
              {notifications.length === 0 && (
                <div className="p-8 text-center font-mono text-[11px] text-muted-foreground">
                  All clear.
                </div>
              )}
            </div>
            <div className="border-t border-border p-3 font-mono text-[10px] text-muted-foreground">
              Background sync: <span className="text-cyan">active</span> · last poll 4s ago
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const iconFor = { success: CheckCircle2, warn: AlertTriangle, info: Info, error: XCircle };
function NotifRow({ n, onDismiss }: { n: Notification; onDismiss: () => void }) {
  const Ic = iconFor[n.kind];
  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      className="px-4 py-3 border-b border-border/60 flex gap-3 group hover:bg-secondary/30"
    >
      <Ic
        className={cn(
          "size-4 mt-0.5",
          n.kind === "success" && "text-success",
          n.kind === "warn" && "text-warning",
          n.kind === "info" && "text-cyan",
          n.kind === "error" && "text-destructive",
        )}
      />
      <div className="flex-1 min-w-0">
        <div className="font-mono text-[12px]">{n.title}</div>
        {n.detail && (
          <div className="font-mono text-[10px] text-muted-foreground mt-0.5">{n.detail}</div>
        )}
        <div className="font-mono text-[9px] text-muted-foreground/60 mt-1">
          {new Date(n.ts).toLocaleTimeString()}
        </div>
      </div>
      <button
        onClick={onDismiss}
        className="opacity-0 group-hover:opacity-100 size-6 grid place-items-center text-muted-foreground hover:text-foreground"
      >
        <X className="size-3" />
      </button>
    </motion.div>
  );
}
