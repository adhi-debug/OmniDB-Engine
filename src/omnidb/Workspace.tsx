import { AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import { BootScreen } from "./BootScreen";
import { Sidebar } from "./Sidebar";
import { Toolbar } from "./Toolbar";
import { EditorArea } from "./Editor";
import { Results } from "./Results";
import { ERDiagram } from "./ERDiagram";
import { CommandPalette } from "./CommandPalette";
import { ConnectionHub } from "./ConnectionHub";
import { SettingsDrawer } from "./SettingsDrawer";
import { NotificationsPanel } from "./NotificationsPanel";
import { useStore } from "./store";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

export function Workspace() {
  const [compact, setCompact] = useState(false);
  const {
    booted,
    erdOpen,
    resultsOpen,
    setCommandOpen,
    runQuery,
    toggleSidebar,
    toggleERD,
    toggleResults,
    setSettingsOpen,
    newTab,
    newFileOnDisk,
    saveActiveFile,
    setConnectionHubOpen,
    commandOpen,
    settingsOpen,
    connectionHubOpen,
    notificationsOpen,
    setNotificationsOpen,
    loadSchema,
    loadERD,
    loadConnections,
    activeConnectionId,
  } = useStore();

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const { accent } = useStore();

  useEffect(() => {
    const accents = {
      amber: { color: "oklch(0.78 0.17 70)", glow: "oklch(0.78 0.17 70 / 0.35)" },
      cyan: { color: "oklch(0.83 0.13 215)", glow: "oklch(0.83 0.13 215 / 0.35)" },
      emerald: { color: "oklch(0.72 0.17 145)", glow: "oklch(0.72 0.17 145 / 0.35)" },
      violet: { color: "oklch(0.7 0.2 320)", glow: "oklch(0.7 0.2 320 / 0.35)" },
    };
    
    const root = document.documentElement;
    const current = accents[accent] || accents.amber;
    
    root.style.setProperty("--amber", current.color);
    root.style.setProperty("--amber-glow", current.glow);
    root.style.setProperty("--primary", current.color);
  }, [accent]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
      } else if (mod && e.key === "Enter") {
        e.preventDefault();
        runQuery();
      } else if (mod && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleSidebar();
      } else if (mod && e.key.toLowerCase() === "j") {
        e.preventDefault();
        toggleResults();
      } else if (mod && e.key.toLowerCase() === "n") {
        e.preventDefault();
        newFileOnDisk();
      } else if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveActiveFile();
      } else if (mod && e.key === ",") {
        e.preventDefault();
        setSettingsOpen(true);
      } else if (e.altKey && e.shiftKey && e.key.toLowerCase() === "e") {
        e.preventDefault();
        toggleERD();
      } else if (e.key === "Escape") {
        if (commandOpen) setCommandOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else if (connectionHubOpen) setConnectionHubOpen(false);
        else if (notificationsOpen) setNotificationsOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    commandOpen,
    settingsOpen,
    connectionHubOpen,
    notificationsOpen,
    setCommandOpen,
    runQuery,
    toggleSidebar,
    toggleResults,
    toggleERD,
    newTab,
    newFileOnDisk,
    saveActiveFile,
    setSettingsOpen,
    setConnectionHubOpen,
    setNotificationsOpen,
  ]);

  useEffect(() => {
    if (!booted) return;
    // Load connections from backend on boot
    loadConnections();
  }, [booted, loadConnections]);

  useEffect(() => {
    if (!booted) return;
    if (!activeConnectionId) return; // Skip if no connection selected
    loadSchema();
    loadERD();
  }, [booted, activeConnectionId, loadSchema, loadERD]);

  return (
    <>
      <AnimatePresence>{!booted && <BootScreen />}</AnimatePresence>

      <div className="h-screen w-screen flex flex-col text-foreground">
        <Toolbar />
        <div className="flex-1 flex min-h-0">
          {!compact && <Sidebar />}
          <ResizablePanelGroup orientation="horizontal" className="flex-1 min-w-0">
            <ResizablePanel defaultSize={erdOpen ? 65 : 100} minSize={30}>
              <ResizablePanelGroup orientation="vertical">
                <ResizablePanel defaultSize={resultsOpen ? 65 : 100} minSize={25}>
                  <EditorArea />
                </ResizablePanel>
                {resultsOpen && (
                  <>
                    <ResizableHandle withHandle />
                    <ResizablePanel defaultSize={35} minSize={15}>
                      <Results />
                    </ResizablePanel>
                  </>
                )}
              </ResizablePanelGroup>
            </ResizablePanel>
            {erdOpen && !compact && (
              <>
                <ResizableHandle withHandle />
                <ResizablePanel defaultSize={35} minSize={20}>
                  <ERDiagram />
                </ResizablePanel>
              </>
            )}
          </ResizablePanelGroup>
        </div>
      </div>

      <CommandPalette />
      <ConnectionHub />
      <SettingsDrawer />
      <NotificationsPanel />
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: "var(--panel-elevated)",
            border: "1px solid var(--border)",
            color: "var(--foreground)",
            fontFamily: "var(--font-mono)",
            fontSize: "11px",
            borderRadius: 0,
          },
        }}
      />
    </>
  );
}
