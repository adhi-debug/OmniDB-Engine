const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("omnidbDesktop", {
  isDesktop: true,
  createFile: (options) => ipcRenderer.invoke("file:create", options),
  openFile: () => ipcRenderer.invoke("file:open"),
  saveFile: (options) => ipcRenderer.invoke("file:save", options),
});
