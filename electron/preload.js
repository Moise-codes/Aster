const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("asterDesktop", {
  isDesktop: true,
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
  },
  getAppInfo: () => ipcRenderer.invoke("aster:app-info"),
});
