/**
 * Umuhanga desktop shell.
 *
 * The app window loads the Umuhanga web app (the same build users get in the
 * browser) inside a locked-down Electron window: no Node access in the page,
 * context isolation, a sandboxed renderer, and every outside link opened in
 * the user's browser. Sign-in pages for Google and GitHub are the one
 * exception, so OAuth completes inside the app and the session lands here.
 */
const { app, BrowserWindow, Menu, shell, nativeTheme, screen } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

// Which server the app opens: UMUHANGA_URL at run time, else "appUrl" in package.json (set before building installers).
const APP_URL = process.env.UMUHANGA_URL || require("../package.json").appUrl || "https://umuhanga.com/dashboard";
const APP_ORIGIN = new URL(APP_URL).origin;
const PROTOCOL = "umuhanga";

/** OAuth providers whose sign-in pages may load inside the window. */
const SIGN_IN_HOSTS = new Set(["accounts.google.com", "github.com"]);
const isSignInPage = (url) => {
  try {
    const { hostname, pathname, protocol } = new URL(url);
    if (protocol !== "https:" || !SIGN_IN_HOSTS.has(hostname)) return false;
    return hostname !== "github.com" || pathname.startsWith("/login") || pathname.startsWith("/sessions");
  } catch {
    return false;
  }
};

// Google refuses sign-in from embedded browsers that announce themselves, so the
// window identifies as the Chrome it is built on.
app.userAgentFallback = app.userAgentFallback.replace(/\s?(Electron|Umuhanga|@umuhanga\/desktop)\/[^\s]+/g, "");

let mainWindow = null;
let pendingDeepLink = null;

/* ---------- Window state ---------- */

const statePath = () => path.join(app.getPath("userData"), "window-state.json");

function readState() {
  try {
    const state = JSON.parse(fs.readFileSync(statePath(), "utf8"));
    // Ignore saved bounds that are off every current display.
    const visible = screen.getAllDisplays().some(({ workArea: a }) => state.x >= a.x - 50 && state.y >= a.y - 50 && state.x < a.x + a.width && state.y < a.y + a.height);
    return visible ? state : { width: state.width, height: state.height };
  } catch {
    return { width: 1360, height: 860 };
  }
}

function saveState(win) {
  if (!win || win.isDestroyed()) return;
  try {
    fs.writeFileSync(statePath(), JSON.stringify({ ...win.getNormalBounds(), maximized: win.isMaximized() }));
  } catch {
    /* not fatal */
  }
}

/* ---------- Deep links: umuhanga://projects/<id> ---------- */

function deepLinkToUrl(link) {
  try {
    const url = new URL(link);
    if (url.protocol !== `${PROTOCOL}:`) return null;
    const route = `/${url.host}${url.pathname}`.replace(/\/+$/, "");
    // Only known app routes are allowed through.
    return /^\/(dashboard|settings|projects\/[\w-]+)$/.test(route) ? `${APP_ORIGIN}${route}` : null;
  } catch {
    return null;
  }
}

function openDeepLink(link) {
  const target = deepLinkToUrl(link);
  if (!target) return;
  if (mainWindow) {
    mainWindow.loadURL(target);
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  } else {
    pendingDeepLink = target;
  }
}

/* ---------- Window ---------- */

function createWindow() {
  const state = readState();
  mainWindow = new BrowserWindow({
    ...state,
    minWidth: 900,
    minHeight: 600,
    show: false,
    title: "Umuhanga",
    backgroundColor: nativeTheme.shouldUseDarkColors ? "#0b0b0a" : "#fbfaf7",
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default",
    autoHideMenuBar: process.platform !== "darwin",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true,
    },
  });
  if (state.maximized) mainWindow.maximize();

  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("close", () => saveState(mainWindow));
  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // Anything outside the app opens in the user's browser, never inside the shell.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) void shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (new URL(url).origin !== APP_ORIGIN && !isSignInPage(url)) {
      event.preventDefault();
      if (/^https?:/.test(url)) void shell.openExternal(url);
    }
  });

  mainWindow.webContents.on("did-fail-load", (_e, code, description, url, isMainFrame) => {
    if (!isMainFrame || code === -3) return; // -3: navigation aborted by a redirect
    const page = `<!doctype html><meta charset="utf-8"><title>Umuhanga</title>
      <body style="margin:0;display:grid;place-items:center;height:100vh;background:#0b0b0a;color:#f4f1ea;font:15px system-ui">
      <div style="text-align:center;max-width:420px">
        <h1 style="font-weight:600;letter-spacing:-.02em">Can't reach Umuhanga</h1>
        <p style="color:#a8a397">Check your internet connection, then try again.</p>
        <button onclick="location.href='${APP_URL}'" style="margin-top:12px;padding:10px 18px;border:0;border-radius:999px;background:#f2c230;color:#1a1608;font-weight:600;cursor:pointer">Try again</button>
      </div></body>`;
    void mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(page)}`);
    console.error(`Failed to load ${url}: ${description}`);
  });

  void mainWindow.loadURL(pendingDeepLink || APP_URL);
  pendingDeepLink = null;
}

/* ---------- Menu ---------- */

function buildMenu() {
  const isMac = process.platform === "darwin";
  const go = (route) => () => mainWindow?.loadURL(`${APP_ORIGIN}${route}`);
  const template = [
    ...(isMac ? [{ role: "appMenu" }] : []),
    {
      label: "File",
      submenu: [
        { label: "Projects", accelerator: "CmdOrCtrl+Shift+H", click: go("/dashboard") },
        { label: "Settings", accelerator: "CmdOrCtrl+,", click: go("/settings") },
        { type: "separator" },
        isMac ? { role: "close" } : { role: "quit" },
      ],
    },
    { role: "editMenu" },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
        ...(app.isPackaged ? [] : [{ role: "toggleDevTools" }]),
      ],
    },
    { role: "windowMenu" },
    {
      role: "help",
      submenu: [
        { label: "Changelog", click: () => shell.openExternal(`${APP_ORIGIN}/changelog`) },
        { label: "Send feedback", click: () => shell.openExternal(`${APP_ORIGIN}/contact?topic=feedback`) },
        ...(app.isPackaged
          ? [{ label: "Check for updates", click: () => require("electron-updater").autoUpdater.checkForUpdatesAndNotify() }]
          : []),
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

/* ---------- Updates ---------- */

/** Installed builds check GitHub Releases for updates and install them on the next restart. */
function checkForUpdates() {
  if (!app.isPackaged) return;
  try {
    const { autoUpdater } = require("electron-updater");
    autoUpdater.autoDownload = true;
    autoUpdater.on("error", (error) => console.error("Update check failed:", error?.message ?? error));
    void autoUpdater.checkForUpdatesAndNotify();
    setInterval(() => void autoUpdater.checkForUpdatesAndNotify(), 6 * 60 * 60 * 1000).unref();
  } catch (error) {
    console.error("Updater unavailable:", error);
  }
}

/* ---------- Lifecycle ---------- */

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  if (process.defaultApp && process.argv.length >= 2) {
    app.setAsDefaultProtocolClient(PROTOCOL, process.execPath, [path.resolve(process.argv[1])]);
  } else {
    app.setAsDefaultProtocolClient(PROTOCOL);
  }

  // Windows and Linux deliver deep links to the running instance through argv.
  app.on("second-instance", (_event, argv) => {
    const link = argv.find((arg) => arg.startsWith(`${PROTOCOL}://`));
    if (link) openDeepLink(link);
    else if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
  // macOS delivers them here.
  app.on("open-url", (event, link) => {
    event.preventDefault();
    openDeepLink(link);
  });

  app.whenReady().then(() => {
    const initial = process.argv.find((arg) => arg.startsWith(`${PROTOCOL}://`));
    if (initial) pendingDeepLink = deepLinkToUrl(initial);
    buildMenu();
    createWindow();
    checkForUpdates();
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
