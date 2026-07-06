const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const { spawn } = require("child_process");
const fs = require("fs");
const http = require("http");
const path = require("path");

const isDev = !app.isPackaged;
const rootDir = path.resolve(__dirname, "..");
const backendUrl = "http://127.0.0.1:8000/health";
const children = [];

function waitForUrl(url, timeoutMs = 45000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    function attempt() {
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - started > timeoutMs) {
          reject(new Error(`Timed out waiting for ${url}`));
          return;
        }
        setTimeout(attempt, 400);
      });
      req.setTimeout(1000, () => req.destroy());
    }
    attempt();
  });
}

function startProcess(label, file, args, cwd, env = {}) {
  const child = spawn(file, args, {
    cwd,
    env: { ...process.env, ...env },
    shell: false,
    windowsHide: true,
    stdio: isDev ? "inherit" : "ignore",
  });
  child.on("exit", (code) => {
    if (code && !app.isQuitting) console.error(`${label} exited with code ${code}`);
  });
  children.push(child);
}

async function startServices() {
  if (isDev) {
    const backendDir = path.join(rootDir, "backend");
    startProcess(
      "FastAPI",
      path.join(backendDir, "venv", "Scripts", "python.exe"),
      ["run.py"],
      backendDir,
      { DEBUG: "false" },
    );
    startProcess(
      "Vite",
      path.join(rootDir, "node_modules", ".bin", "vite.cmd"),
      ["--host", "127.0.0.1", "--port", "8080"],
      rootDir,
    );
    await Promise.all([
      waitForUrl(backendUrl),
      waitForUrl("http://127.0.0.1:8080"),
    ]);
    return;
  }

  const dataDir = app.getPath("userData");
  fs.mkdirSync(path.join(dataDir, "logs"), { recursive: true });
  const backendExe = path.join(process.resourcesPath, "backend", "omnidb-backend.exe");
  startProcess("FastAPI", backendExe, [], dataDir, {
    DEBUG: "false",
    ENVIRONMENT: "production",
    SQLITE_PATH: path.join(dataDir, "workspace.db"),
  });
  await waitForUrl(backendUrl);
}

function registerFileHandlers() {
  ipcMain.handle("file:create", async (_event, options) => {
    const result = await dialog.showSaveDialog({
      title: "Create query file",
      defaultPath: options.suggestedName,
      filters: options.language === "mongo"
        ? [{ name: "MongoDB queries", extensions: ["js", "json"] }]
        : [{ name: "SQL queries", extensions: ["sql"] }],
    });
    if (result.canceled || !result.filePath) return null;
    await fs.promises.writeFile(result.filePath, options.contents, "utf8");
    return { path: result.filePath, name: path.basename(result.filePath) };
  });

  ipcMain.handle("file:open", async () => {
    const result = await dialog.showOpenDialog({
      title: "Open query file",
      properties: ["openFile"],
      filters: [{ name: "Query files", extensions: ["sql", "js", "json", "txt"] }],
    });
    if (result.canceled || !result.filePaths[0]) return null;
    const filePath = result.filePaths[0];
    return {
      path: filePath,
      name: path.basename(filePath),
      contents: await fs.promises.readFile(filePath, "utf8"),
    };
  });

  ipcMain.handle("file:save", async (_event, options) => {
    let filePath = options.path;
    if (!filePath) {
      const result = await dialog.showSaveDialog({
        title: "Save query file",
        defaultPath: options.suggestedName,
        filters: options.language === "mongo"
          ? [{ name: "MongoDB queries", extensions: ["js", "json"] }]
          : [{ name: "SQL queries", extensions: ["sql"] }],
      });
      if (result.canceled || !result.filePath) return null;
      filePath = result.filePath;
    }
    await fs.promises.writeFile(filePath, options.contents, "utf8");
    return { path: filePath, name: path.basename(filePath) };
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 760,
    minHeight: 600,
    title: "OmniDB Engine",
    icon: isDev
      ? path.join(rootDir, "resources", "logo.ico")
      : path.join(process.resourcesPath, "logo.ico"),
    backgroundColor: "#050505",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.removeMenu();
  win.once("ready-to-show", () => win.show());
  if (isDev) {
    win.loadURL("http://127.0.0.1:8080");
  } else {
    win.loadFile(path.join(rootDir, "desktop-dist", "desktop.html"));
  }
}

app.whenReady().then(async () => {
  registerFileHandlers();
  try {
    await startServices();
    createWindow();
  } catch (error) {
    dialog.showErrorBox("OmniDB failed to start", String(error));
    app.quit();
  }

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("before-quit", () => {
  app.isQuitting = true;
  for (const child of children) child.kill();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
