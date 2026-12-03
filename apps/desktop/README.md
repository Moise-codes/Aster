# Umuhanga desktop

An Electron shell around the Umuhanga web app, hardened like a browser tab:
context isolation, a sandboxed renderer, no Node access in the page, and every
outside link opened in the system browser.

```bash
npm run dev -w @umuhanga/desktop    # opens http://localhost:3000/dashboard (run the web app first)
npm run dist -w @umuhanga/desktop   # builds installers into apps/desktop/dist
```

- Set `UMUHANGA_URL` to point the shell at another deployment.
- `umuhanga://projects/<id>` deep links open a project in the app.
- Installers: `Umuhanga-macOS-universal.dmg`, `Umuhanga-Windows-x64-setup.exe`,
  `Umuhanga-Linux-x64.AppImage` (also `.deb` and `.rpm`).
- Before public release: add a 1024×1024 `build/icon.png`, and sign the builds
  (Apple Developer ID + notarization, a Windows code-signing certificate).
