const {
  app,
  BrowserWindow,
  Menu,
  dialog,
  nativeTheme,
  shell,
  ipcMain,
  session,
} = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const http = require("node:http");
const { spawn } = require("node:child_process");

const isDev = !app.isPackaged;
const DEV_URL = process.env.ELECTRON_START_URL || "http://localhost:3000";
const REMOTE_URL = process.env.ASTER_DESKTOP_URL;
const PORT = Number(process.env.ASTER_DESKTOP_PORT || 3137);
const APP_ORIGIN = "aster://";
const PROTOCOL = "aster";

let mainWindow = null;
let serverProcess = null;
let appUrl = null;
let pendingDeepLink = null;

/* ------------------------------------------------------------------ *
 * Window state
 * ------------------------------------------------------------------ */

const statePath = () => path.join(app.getPath("userData"), "window-state.json");

const readWindowState = () => {
  try {
    const raw = fs.readFileSync(statePath(), "utf8");
    const parsed = JSON.parse(raw);
    if (
      typeof parsed.width === "number" &&
      typeof parsed.height === "number" &&
      parsed.width > 480 &&
      parsed.height > 360
    ) {
      return parsed;
    }
  } catch {
    /* first launch */
  }
  return null;
};

const writeWindowState = (window) => {
  if (!window || window.isDestroyed()) return;
  try {
    const bounds = window.getNormalBounds();
    fs.writeFileSync(
      statePath(),
      JSON.stringify({ ...bounds, maximized: window.isMaximized() }, null, 2),
    );
  } catch {
    /* best effort */
  }
};

const waitForServer = (url, timeoutMs = 45000) =>
  new Promise((resolve, reject) => {
    const startedAt = Date.now();

    const attempt = () => {
      const request = http.get(url, (response) => {
        response.resume();
        resolve();
      });

      request.on("error", () => {
        if (Date.now() - startedAt > timeoutMs) {
          reject(new Error(`Timed out waiting for ${url}`));
          return;
        }
        setTimeout(attempt, 350);
      });

      request.setTimeout(2500, () => request.destroy());
    };

    attempt();
  });

const startBundledServer = async () => {
  const appDir = path.join(process.resourcesPath, "app");
  const serverPath = path.join(appDir, "server.js");

  if (!fs.existsSync(serverPath)) {
    return null;
  }

  serverProcess = spawn(process.execPath, [serverPath], {
    cwd: appDir,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_ENV: "production",
      PORT: String(PORT),
      HOSTNAME: "127.0.0.1",
    },
    stdio: "ignore",
  });

  serverProcess.on("exit", () => {
    serverProcess = null;
  });

  const url = `http://127.0.0.1:${PORT}`;
  await waitForServer(url);
  return url;
};

const openExternal = (url) => {
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("mailto:")
  ) {
    shell.openExternal(url);
  }
};

/* ------------------------------------------------------------------ *
 * Deep links — aster://projects/<id>
 * ------------------------------------------------------------------ */

const routeFromDeepLink = (link) => {
  if (!link || !link.startsWith(`${PROTOCOL}://`)) return null;
  const pathname = link.slice(`${PROTOCOL}://`.length).replace(/^\/+/, "");
  if (!pathname) return "/dashboard";
  if (pathname.startsWith("projects/")) return `/${pathname}`;
  return "/dashboard";
};

const handleDeepLink = (link) => {
  const route = routeFromDeepLink(link);
  if (!route) return;
  if (mainWindow && appUrl) {
    mainWindow.loadURL(`${appUrl}${route}`);
    mainWindow.focus();
  } else {
    pendingDeepLink = route;
  }
};

/* ------------------------------------------------------------------ *
 * Menu
 * ------------------------------------------------------------------ */

const buildMenu = () => {
  const go = (pathname) => {
    if (mainWindow && appUrl) {
      mainWindow.loadURL(`${appUrl}${pathname}`);
    }
  };

  const themeItem = (label, source) => ({
    label,
    type: "radio",
    checked: nativeTheme.themeSource === source,
    click: () => {
      nativeTheme.themeSource = source;
    },
  });

  const template = [
    ...(process.platform === "darwin"
      ? [
          {
            label: app.name,
            submenu: [
              { role: "about" },
              { type: "separator" },
              {
                label: "Preferences…",
                accelerator: "CmdOrCtrl+,",
                click: () => go("/dashboard"),
              },
              { type: "separator" },
              { role: "services" },
              { type: "separator" },
              { role: "hide" },
              { role: "hideOthers" },
              { role: "unhide" },
              { type: "separator" },
              { role: "quit" },
            ],
          },
        ]
      : []),
    {
      label: "File",
      submenu: [
        {
          label: "New Project",
          accelerator: "CmdOrCtrl+N",
          click: () => go("/dashboard"),
        },
        {
          label: "Open Studio",
          accelerator: "CmdOrCtrl+O",
          click: () => go("/dashboard"),
        },
        { type: "separator" },
        ...(process.platform === "darwin"
          ? [{ role: "close" }]
          : [{ role: "quit" }]),
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        ...(isDev ? [{ role: "toggleDevTools" }] : []),
        { type: "separator" },
        {
          label: "Appearance",
          submenu: [
            themeItem("Match system", "system"),
            themeItem("Light", "light"),
            themeItem("Dark", "dark"),
          ],
        },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    {
      label: "Go",
      submenu: [
        { label: "Dashboard", accelerator: "CmdOrCtrl+1", click: () => go("/dashboard") },
        { label: "Pricing", click: () => go("/pricing") },
        { label: "Changelog", click: () => go("/changelog") },
      ],
    },
    {
      label: "Window",
      submenu: [
        { role: "minimize" },
        { role: "zoom" },
        ...(process.platform === "darwin"
          ? [{ type: "separator" }, { role: "front" }]
          : []),
      ],
    },
    {
      role: "help",
      submenu: [
        {
          label: "Aster Changelog",
          click: () => shell.openExternal("https://aster.dev/changelog"),
        },
        {
          label: "Documentation",
          click: () => shell.openExternal("https://aster.dev"),
        },
        { type: "separator" },
        {
          label: "Report an Issue",
          click: () => shell.openExternal("https://aster.dev/contact"),
        },
      ],
    },
  ];

  return Menu.buildFromTemplate(template);
};

nativeTheme.on("updated", () => {
  Menu.setApplicationMenu(buildMenu());
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setBackgroundColor(
      nativeTheme.shouldUseDarkColors ? "#0b0c0c" : "#f7f8f4",
    );
  }
});

/* ------------------------------------------------------------------ *
 * Window
 * ------------------------------------------------------------------ */

const createWindow = (url) => {
  const saved = readWindowState();

  mainWindow = new BrowserWindow({
    width: saved?.width ?? 1440,
    height: saved?.height ?? 900,
    x: saved?.x,
    y: saved?.y,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    backgroundColor: nativeTheme.shouldUseDarkColors ? "#0b0c0c" : "#f7f8f4",
    title: "Aster",
    autoHideMenuBar: process.platform !== "darwin",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true,
    },
  });

  if (saved?.maximized) {
    mainWindow.maximize();
  }

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    if (isDev && process.env.ASTER_DEVTOOLS === "1") {
      mainWindow.webContents.openDevTools({ mode: "detach" });
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    try {
      if (new URL(target).origin !== new URL(appUrl).origin) {
        openExternal(target);
        return { action: "deny" };
      }
    } catch {
      return { action: "deny" };
    }
    return { action: "allow" };
  });

  mainWindow.webContents.on("will-navigate", (event, target) => {
    try {
      if (new URL(target).origin !== new URL(appUrl).origin) {
        event.preventDefault();
        openExternal(target);
      }
    } catch {
      event.preventDefault();
    }
  });

  mainWindow.webContents.on("will-attach-webview", (event) => {
    event.preventDefault();
  });

  mainWindow.on("resize", () => writeWindowState(mainWindow));
  mainWindow.on("move", () => writeWindowState(mainWindow));
  mainWindow.on("close", () => writeWindowState(mainWindow));

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  mainWindow.loadURL(url);
};

const resolveAppUrl = async () => {
  if (REMOTE_URL) return REMOTE_URL;
  if (isDev) return DEV_URL;

  try {
    const bundled = await startBundledServer();
    if (bundled) return bundled;
  } catch (error) {
    console.error("[aster] Failed to start bundled server:", error);
  }

  return null;
};

/* ------------------------------------------------------------------ *
 * App lifecycle
 * ------------------------------------------------------------------ */

app.setAboutPanelOptions({
  applicationName: "Aster",
  applicationVersion: app.getVersion(),
  copyright: "Copyright © 2026 Aster Labs, Inc.",
  credits: "The AI-native code studio.",
});

if (app.isPackaged) {
  app.setAsDefaultProtocolClient(PROTOCOL);
} else {
  app.setAsDefaultProtocolClient(PROTOCOL, process.execPath, [
    path.resolve(process.argv[1] || "."),
  ]);
}

// Deep links on macOS and cold-start links on Windows/Linux.
app.on("open-url", (event, url) => {
  event.preventDefault();
  handleDeepLink(url);
});

const gotLock = app.requestSingleInstanceLock();

if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, argv) => {
    const deepLink = argv.find((arg) => arg.startsWith(`${PROTOCOL}://`));
    if (deepLink) handleDeepLink(deepLink);

    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    session.defaultSession.setPermissionRequestHandler(
      (_webContents, permission, callback) => {
        const allowed = ["clipboard-read", "clipboard-sanitized-write", "fullscreen"];
        callback(allowed.includes(permission));
      },
    );

    ipcMain.handle("aster:app-info", () => ({
      version: app.getVersion(),
      platform: process.platform,
      isPackaged: app.isPackaged,
      electron: process.versions.electron,
    }));

    Menu.setApplicationMenu(buildMenu());

    const coldStartLink = process.argv.find((arg) => arg.startsWith(`${PROTOCOL}://`));
    appUrl = await resolveAppUrl();

    if (!appUrl) {
      dialog.showErrorBox(
        "Aster could not start",
        "No studio URL was available. Build the web app with `npm run build`, or set ASTER_DESKTOP_URL to your deployed Aster instance.",
      );
      app.quit();
      return;
    }

    createWindow(appUrl);

    const initialRoute = pendingDeepLink || routeFromDeepLink(coldStartLink);
    if (initialRoute && mainWindow) {
      mainWindow.webContents.once("did-finish-load", () => {
        mainWindow.loadURL(`${appUrl}${initialRoute}`);
      });
    }

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0 && appUrl) {
        createWindow(appUrl);
      }
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
      app.quit();
    }
  });

  app.on("before-quit", () => {
    if (mainWindow) writeWindowState(mainWindow);
    if (serverProcess) {
      serverProcess.kill();
      serverProcess = null;
    }
  });
}

module.exports = { APP_ORIGIN };
