"use client";

import { motion } from "framer-motion";
import {
  Plus,
  Database,
  FileCode,
  Zap,
  BookOpen,
  Settings,
  HelpCircle,
  Leaf,
  Radio,
} from "lucide-react";
import { useStore } from "./store";
import { Logo } from "./BootScreen";

export function WelcomeScreen() {
  const setConnectionHubOpen = useStore((s) => s.setConnectionHubOpen);
  const setSettingsOpen = useStore((s) => s.setSettingsOpen);
  const setSidebarSection = useStore((s) => s.setSidebarSection);
  const loadSchema = useStore((s) => s.loadSchema);
  const notify = useStore((s) => s.notify);
  const newTab = useStore((s) => s.newTab);
  const newFileOnDisk = useStore((s) => s.newFileOnDisk);

  const browseSchema = async () => {
    setSidebarSection("explorer");
    await loadSchema();
    notify({
      kind: "info",
      title: "Schema refreshed",
      detail: "Explorer is showing the active connection schema.",
    });
  };

  const fileTypes = [
    {
      icon: FileCode,
      label: "SQL Query",
      desc: "PostgreSQL",
      color: "text-cyan",
      action: () => newFileOnDisk("sql"),
    },
    {
      icon: Leaf,
      label: "MongoDB",
      desc: "Aggregation pipelines, find",
      color: "text-emerald",
      action: () => newFileOnDisk("mongo"),
    },
  ];

  const quickActions = [
    {
      icon: Zap,
      label: "Open connection",
      hotkey: "Cmd+Shift+C",
      action: () => setConnectionHubOpen(true),
    },
    {
      icon: BookOpen,
      label: "Browse schema",
      hotkey: "Cmd+Shift+S",
      action: browseSchema,
    },
    {
      icon: Settings,
      label: "Settings",
      hotkey: "Cmd+,",
      action: () => setSettingsOpen(true),
    },
    {
      icon: HelpCircle,
      label: "Help & docs",
      hotkey: "Cmd+?",
      action: () => window.open("http://127.0.0.1:8000/docs", "_blank", "noopener,noreferrer"),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col h-full w-full items-center justify-center bg-gradient-to-b from-background to-secondary/10 p-8"
    >
      <div className="max-w-2xl w-full space-y-12">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-center space-y-4"
        >
          <div className="flex justify-center mb-6">
            <Logo size={48} />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber to-cyan bg-clip-text text-transparent">
            Database IDE
          </h1>
          <p className="text-muted-foreground text-lg">
            Write queries, explore schemas, and analyze data across all your databases
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <h2 className="text-sm font-mono uppercase tracking-widest text-muted-foreground px-2">
            Start by creating a file
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {fileTypes.map((ft) => (
              <motion.button
                key={ft.label}
                whileHover={{ x: 4 }}
                onClick={ft.action}
                className="group flex items-start gap-4 p-4 rounded-lg border border-border hover:border-amber/50 hover:bg-amber/5 transition-all text-left"
              >
                <div className={`${ft.color} mt-1`}>
                  <ft.icon className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-foreground group-hover:text-amber transition-colors">
                    {ft.label}
                  </div>
                  <div className="text-xs text-muted-foreground">{ft.desc}</div>
                </div>
                <Plus className="size-4 text-muted-foreground group-hover:text-amber transition-colors opacity-0 group-hover:opacity-100" />
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-4 pt-4 border-t border-border"
        >
          <h2 className="text-sm font-mono uppercase tracking-widest text-muted-foreground px-2">
            Quick actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((qa) => (
              <motion.button
                key={qa.label}
                whileHover={{ scale: 1.02 }}
                onClick={qa.action}
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-cyan/50 hover:bg-cyan/5 transition-all group"
              >
                <qa.icon className="size-4 text-muted-foreground group-hover:text-cyan transition-colors" />
                <div className="text-left flex-1">
                  <div className="text-sm font-medium">{qa.label}</div>
                </div>
                <span className="text-xs text-muted-foreground font-mono group-hover:text-cyan transition-colors">
                  {qa.hotkey}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="p-4 rounded-lg bg-cyan/5 border border-cyan/20"
        >
          <div className="flex gap-3">
            <Database className="size-5 text-cyan flex-shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm">
              <p className="font-medium">Tip: connect a database first</p>
              <p className="text-muted-foreground">
                Use <span className="font-mono text-cyan">Cmd+Shift+C</span> to open the connection
                hub and add your database. Then create a new query file to get started.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="text-center text-xs text-muted-foreground/50 font-mono">
          omnidb engine v4.21.0
        </div>
      </div>
    </motion.div>
  );
}
