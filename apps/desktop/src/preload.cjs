/**
 * The only bridge between the web app and the desktop shell. It exposes plain
 * facts, never Node APIs, so the page stays as sandboxed as in a browser.
 */
const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("umuhangaDesktop", {
  isDesktop: true,
  platform: process.platform,
  version: process.env.npm_package_version || "0.1.0",
});
