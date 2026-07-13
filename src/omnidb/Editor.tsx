import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState, useRef, useEffect } from "react";
import { X, Circle, Plus, Split, GitBranch, Sparkles, FolderOpen, Save } from "lucide-react";
import MonacoEditor, { type Monaco, type EditorProps } from "@monaco-editor/react";
import { useStore, type QueryTab } from "./store";
import { WelcomeScreen } from "./WelcomeScreen";
import { cn } from "@/lib/utils";

// Auto-register completions once globally
let autocompletionsRegistered = false;

type CompletionPositionLike = {
  lineNumber: number;
  column: number;
};

type CompletionModelLike = {
  getWordUntilPosition: (position: CompletionPositionLike) => {
    startColumn: number;
    endColumn: number;
  };
};

function registerAutocompletions(monaco: Monaco) {
  if (autocompletionsRegistered) return;
  autocompletionsRegistered = true;

  // SQL / Postgres / SQLite completions
  monaco.languages.registerCompletionItemProvider("sql", {
    provideCompletionItems: (model: CompletionModelLike, position: CompletionPositionLike) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const suggestions = [
        {
          label: "SELECT",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "SELECT ",
          range,
        },
        {
          label: "FROM",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "FROM ",
          range,
        },
        {
          label: "WHERE",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "WHERE ",
          range,
        },
        {
          label: "INSERT",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "INSERT INTO ",
          range,
        },
        {
          label: "UPDATE",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "UPDATE ",
          range,
        },
        {
          label: "DELETE",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "DELETE FROM ",
          range,
        },
        {
          label: "LIMIT",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "LIMIT ",
          range,
        },
        {
          label: "JOIN",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "JOIN ",
          range,
        },
        {
          label: "LEFT JOIN",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "LEFT JOIN ",
          range,
        },
        {
          label: "GROUP BY",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "GROUP BY ",
          range,
        },
        {
          label: "ORDER BY",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "ORDER BY ",
          range,
        },
        {
          label: "CREATE TABLE",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "CREATE TABLE ",
          range,
        },
        {
          label: "DROP TABLE",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "DROP TABLE ",
          range,
        },
        {
          label: "PRAGMA",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "PRAGMA ",
          range,
        },
      ];

      return { suggestions };
    },
  });

  // MongoDB / Javascript completions
  monaco.languages.registerCompletionItemProvider("javascript", {
    provideCompletionItems: (model: CompletionModelLike, position: CompletionPositionLike) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const suggestions = [
        { label: "db.", kind: monaco.languages.CompletionItemKind.Class, insertText: "db.", range },
        {
          label: "find",
          kind: monaco.languages.CompletionItemKind.Method,
          insertText: "find({${1:}})",
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
        },
        {
          label: "aggregate",
          kind: monaco.languages.CompletionItemKind.Method,
          insertText: "aggregate([${1:}])",
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
        },
        {
          label: "countDocuments",
          kind: monaco.languages.CompletionItemKind.Method,
          insertText: "countDocuments({${1:}})",
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
        },
        {
          label: "insertOne",
          kind: monaco.languages.CompletionItemKind.Method,
          insertText: "insertOne({${1:}})",
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
        },
        {
          label: "updateOne",
          kind: monaco.languages.CompletionItemKind.Method,
          insertText: "updateOne({${1:filter}}, {\\$set: {${2:value}}})",
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
        },
        {
          label: "deleteMany",
          kind: monaco.languages.CompletionItemKind.Method,
          insertText: "deleteMany({${1:}})",
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
        },
      ];

      return { suggestions };
    },
  });
}

function formatQuery(query: string, language: string) {
  if (language === "sql") {
    const keywords = [
      "select",
      "from",
      "where",
      "and",
      "or",
      "join",
      "left join",
      "right join",
      "inner join",
      "on",
      "group by",
      "order by",
      "limit",
      "having",
      "insert into",
      "values",
      "update",
      "set",
      "delete from",
      "create table",
      "drop table",
      "pragma",
    ];
    let formatted = query.replace(/\s+/g, " ");
    keywords.forEach((kw) => {
      const regex = new RegExp(`\\b${kw}\\b`, "gi");
      formatted = formatted.replace(regex, `\n${kw.toUpperCase()}`);
    });
    return formatted.trim();
  } else if (language === "javascript") {
    const cleaned = query.trim();
    if (cleaned.startsWith("db.")) {
      return cleaned.replace(
        /\.(find|aggregate|countDocuments|insertOne|updateOne|deleteMany)\(/g,
        ".\n$1(",
      );
    }
    try {
      const parsed = new Function(`return (${query})`)();
      return JSON.stringify(parsed, null, 2);
    } catch {
      return query;
    }
  }
  return query;
}

function getStatementAtOffset(text: string, offset: number) {
  const statements = splitSqlRanges(text);
  const current =
    statements.find(({ start, end }) => offset >= start && offset <= end + 1) ??
    statements[statements.length - 1];
  return current ? text.slice(current.start, current.end).trim() : "";
}

function splitSqlRanges(text: string) {
  const ranges: Array<{ start: number; end: number }> = [];
  let start = 0;
  let inSingle = false;
  let inDouble = false;
  let inLineComment = false;
  let inBlockComment = false;
  let dollarTag = "";

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1] ?? "";
    if (inLineComment) {
      if (char === "\n") inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (char === "*" && next === "/") {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (dollarTag) {
      if (text.startsWith(dollarTag, i)) {
        i += dollarTag.length - 1;
        dollarTag = "";
      }
      continue;
    }
    if (!inSingle && !inDouble && char === "-" && next === "-") {
      inLineComment = true;
      i++;
      continue;
    }
    if (!inSingle && !inDouble && char === "/" && next === "*") {
      inBlockComment = true;
      i++;
      continue;
    }
    if (!inSingle && !inDouble && char === "$") {
      const tag = text.slice(i).match(/^(\$[A-Za-z_][A-Za-z0-9_]*\$|\$\$)/)?.[0];
      if (tag) {
        dollarTag = tag;
        i += tag.length - 1;
        continue;
      }
    }
    if (char === "'" && !inDouble) {
      if (inSingle && next === "'") {
        i++;
        continue;
      }
      inSingle = !inSingle;
    } else if (char === '"' && !inSingle) {
      if (inDouble && next === '"') {
        i++;
        continue;
      }
      inDouble = !inDouble;
    } else if (char === ";" && !inSingle && !inDouble) {
      if (text.slice(start, i).trim()) ranges.push({ start, end: i });
      start = i + 1;
    }
  }
  if (text.slice(start).trim()) ranges.push({ start, end: text.length });
  return ranges;
}

export function EditorArea() {
  const { tabs, activeTabId, setActiveTab, closeTab, newFileOnDisk, splitView } = useStore();
  const active = tabs.find((t) => t.id === activeTabId);

  const secondaryTab = useMemo(() => {
    return tabs.find((t) => t.id !== activeTabId) || active;
  }, [tabs, activeTabId, active]);

  if (tabs.length === 0) {
    return (
      <div className="flex flex-col h-full panel">
        <EditorHeader />
        <div className="flex-1 overflow-auto">
          <WelcomeScreen />
        </div>
        <StatusBar active={active} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full panel">
      <div className="h-9 border-b border-border flex items-stretch panel-elevated">
        <div className="flex items-stretch overflow-x-auto">
          {tabs.map((t) => (
            <Tab
              key={t.id}
              tab={t}
              active={t.id === activeTabId}
              onClick={() => setActiveTab(t.id)}
              onClose={() => closeTab(t.id)}
            />
          ))}
          <button
            onClick={() => newFileOnDisk("sql")}
            className="px-3 text-muted-foreground hover:text-foreground border-r border-border"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
        <EditorTools active={active} />
      </div>

      <div className="flex-1 relative overflow-hidden">
        {splitView ? (
          <div className="absolute inset-0 flex divide-x divide-border">
            <div className="flex-1 h-full relative">
              <AnimatePresence mode="wait">
                {active && (
                  <motion.div
                    key={`left-${active.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0"
                  >
                    <EditorBody tab={active} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="flex-1 h-full relative bg-panel/20">
              <AnimatePresence mode="wait">
                {secondaryTab && (
                  <motion.div
                    key={`right-${secondaryTab.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0"
                  >
                    <EditorBody tab={secondaryTab} isSecondary={true} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {active && (
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="absolute inset-0"
              >
                <EditorBody tab={active} />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      <StatusBar active={active} />
    </div>
  );
}

function EditorHeader() {
  return (
    <div className="h-9 border-b border-border flex items-stretch panel-elevated">
      <div className="flex-1" />
      <EditorTools />
    </div>
  );
}

function EditorTools({ active }: { active?: QueryTab }) {
  const {
    toggleSplitView,
    newTab,
    updateTabContent,
    newFileOnDisk,
    openFileFromDisk,
    saveActiveFile,
  } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFormat = () => {
    if (!active) return;
    const formatted = formatQuery(
      active.content,
      active.language === "mongo" ? "javascript" : "sql",
    );
    updateTabContent(active.id, formatted);
  };

  const handleClone = () => {
    if (!active) return;
    const ext = active.language === "mongo" ? "js" : "sql";
    newTab(active.language, active.content, `${active.title.replace(`.${ext}`, "")}-clone.${ext}`);
  };

  const handleFileOpenClick = async () => {
    if ("showOpenFilePicker" in window) {
      await openFileFromDisk();
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      newTab(file.name.endsWith(".js") ? "mongo" : "sql", content, file.name);
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = "";
  };

  const handleFileSave = async () => {
    await saveActiveFile();
  };

  return (
    <div className="ml-auto flex items-center gap-1 px-2 text-muted-foreground">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileImport}
        className="hidden"
        accept=".sql,.js,.txt,.json"
      />
      <button
        onClick={() => newFileOnDisk(active?.language ?? "sql")}
        title="New File"
        className="size-7 grid place-items-center hover:text-foreground"
      >
        <Plus className="size-3.5" />
      </button>
      <button
        onClick={handleFileOpenClick}
        title="Open File"
        className="size-7 grid place-items-center hover:text-foreground"
      >
        <FolderOpen className="size-3.5" />
      </button>
      <button
        onClick={handleFileSave}
        title="Save File"
        className="size-7 grid place-items-center hover:text-foreground"
      >
        <Save className="size-3.5" />
      </button>
      <div className="h-4 w-[1px] bg-border mx-1" />
      <button
        onClick={handleFormat}
        title="Format Code"
        className="size-7 grid place-items-center hover:text-foreground"
      >
        <Sparkles className="size-3.5" />
      </button>
      <button
        onClick={toggleSplitView}
        title="Split Editor (Side-by-Side)"
        className="size-7 grid place-items-center hover:text-foreground"
      >
        <Split className="size-3.5" />
      </button>
      <button
        onClick={handleClone}
        title="Clone Active Tab"
        className="size-7 grid place-items-center hover:text-foreground"
      >
        <GitBranch className="size-3.5" />
      </button>
    </div>
  );
}

function StatusBar({ active }: { active?: QueryTab }) {
  const lineCount = active?.content.split("\n").length ?? 1;
  const isSelected = useStore((s) => s.selectedText.trim().length > 0);

  return (
    <div className="h-6 border-t border-border px-3 flex items-center gap-3 font-mono text-[10px] text-muted-foreground select-none">
      <span>
        <span className="text-amber">{lineCount}</span> lines
      </span>
      <span>{active?.language.toUpperCase() ?? "SQL"}</span>
      <span>UTF-8 · LF</span>
      <span className="flex items-center gap-1">
        <span className="size-1.5 rounded-full bg-success" /> idle
      </span>
      {isSelected && (
        <span className="text-amber font-semibold border border-amber/40 px-1 bg-amber/5">
          SELECTION ACTIVE (Run Selection only)
        </span>
      )}
      <span className="ml-auto">
        {active?.lastRunMs ? `last run ${active.lastRunMs}ms` : "ready"}
      </span>
      <span>Ctrl/Cmd+Enter to run</span>
    </div>
  );
}

function Tab({
  tab,
  active,
  onClick,
  onClose,
}: {
  tab: QueryTab;
  active: boolean;
  onClick: () => void;
  onClose: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative h-9 pl-3 pr-2 flex items-center gap-2 border-r border-border cursor-pointer min-w-[140px] max-w-[220px] select-none",
        active ? "bg-panel text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {active && (
        <motion.div
          layoutId="tab-underline"
          className="absolute inset-x-0 top-0 h-[2px] bg-amber"
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
      )}
      <span
        className={cn(
          "size-1.5 rounded-full",
          tab.status === "running" && "bg-amber pulse-dot",
          tab.status === "ok" && "bg-success",
          tab.status === "error" && "bg-destructive",
          tab.status === "idle" && "bg-muted-foreground/40",
        )}
      />
      <span className="font-mono text-[11px] truncate">{tab.title}</span>
      {tab.dirty && <Circle className="size-1.5 fill-amber text-amber" />}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="ml-auto opacity-0 group-hover:opacity-100 hover:bg-secondary p-0.5"
      >
        <X className="size-3" />
      </button>
    </div>
  );
}

function EditorBody({ tab, isSecondary = false }: { tab: QueryTab; isSecondary?: boolean }) {
  const updateTabContent = useStore((s) => s.updateTabContent);
  const setSelectedText = useStore((s) => s.setSelectedText);
  const setActiveStatementText = useStore((s) => s.setActiveStatementText);
  const editorFontSize = useStore((s) => s.editorFontSize);
  const activeConnection = useStore((s) =>
    s.connections.find((c) => c.id === s.activeConnectionId),
  );
  const editorRef = useRef<unknown>(null);

  useEffect(() => {
    return () => {
      // Clear selection text when closing/unmounting editor
      if (!isSecondary) {
        setSelectedText("");
        setActiveStatementText("");
      }
    };
  }, [setSelectedText, setActiveStatementText, isSecondary]);

  // Map database engine to monaco language
  const language = useMemo(() => {
    if (tab.language === "mongo") return "javascript";
    return "sql";
  }, [tab.language]);

  const handleEditorWillMount = (monaco: Monaco) => {
    monaco.editor.defineTheme("cyberpunk", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "7a8080", fontStyle: "italic" },
        { token: "keyword", foreground: "ff9f0a", fontStyle: "bold" },
        { token: "string", foreground: "00d1ff" },
        { token: "number", foreground: "ff3b30" },
      ],
      colors: {
        "editor.background": "#00000000", // Transparent container background for terminal grid
        "editor.foreground": "#e1e4e8",
        "editorCursor.foreground": "#ff9f0a",
        "editor.lineHighlightBackground": "#ff9f0a15",
        "editorLineNumber.foreground": "#505a60",
        "editorLineNumber.activeForeground": "#ff9f0a",
      },
    });
  };

  const handleEditorDidMount = (
    editor: Parameters<NonNullable<EditorProps["onMount"]>>[0],
    monaco: Monaco,
  ) => {
    editorRef.current = editor;

    // Apply custom theme
    monaco.editor.setTheme("cyberpunk");

    // Load custom autocomplete suggestions
    registerAutocompletions(monaco);

    const syncCursorContext = () => {
      const model = editor.getModel();
      if (model && !isSecondary) {
        const selection = editor.getSelection();
        const text = selection && !selection.isEmpty() ? model.getValueInRange(selection) : "";
        setSelectedText(text);
        const position = editor.getPosition();
        const offset = position ? model.getOffsetAt(position) : model.getValueLength();
        setActiveStatementText(getStatementAtOffset(model.getValue(), offset));
      }
    };

    syncCursorContext();
    editor.onDidChangeCursorSelection(syncCursorContext);
    editor.onDidChangeModelContent(syncCursorContext);
  };

  return (
    <div className="relative h-full w-full overflow-hidden grid-bg flex flex-col">
      <div className="absolute inset-0 pointer-events-none scanlines z-10" />
      <div className="flex-1 w-full relative">
        <MonacoEditor
          height="100%"
          language={language}
          value={tab.content}
          onChange={(val) => updateTabContent(tab.id, val ?? "")}
          beforeMount={handleEditorWillMount}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: false },
            fontSize: editorFontSize,
            lineHeight: 22,
            fontFamily: "var(--font-mono)",
            automaticLayout: true,
            cursorBlinking: "smooth",
            scrollbar: {
              vertical: "auto",
              horizontal: "auto",
            },
            lineNumbersMinChars: 3,
            renderLineHighlight: "all",
            selectionHighlight: true,
            quickSuggestions: { other: true, comments: false, strings: false },
            suggestOnTriggerCharacters: true,
            wordWrap: "on",
          }}
        />
      </div>
    </div>
  );
}
