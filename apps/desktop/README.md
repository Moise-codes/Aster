# Umuhanga desktop

An Electron shell around the Umuhanga web app, hardened like a browser tab:
context isolation, a sandboxed renderer, no Node access in the page, and every
outside link opened in the system browser. Google and GitHub sign-in pages are
the only outside pages allowed in the window, so OAuth finishes inside the app.

```bash
npm run dev -w @umuhanga/desktop       # opens http://localhost:3000/dashboard (start the web app first)
npm run dist -w @umuhanga/desktop      # builds installers into apps/desktop/dist
npm run release -w @umuhanga/desktop   # builds and uploads them to a GitHub release (needs GH_TOKEN)
```

## Which server it opens

`appUrl` in `package.json` is the address packaged builds open. Set it to your
deployment before building installers. `UMUHANGA_URL` overrides it at run time.

## Releases and updates

Pushing a tag such as `v0.4.0` runs `.github/workflows/desktop-release.yml`,
which builds the installers on macOS, Windows and Linux and attaches them to a
GitHub release. Installed apps check that release feed every six hours and
install updates on the next restart. Bump `version` in `package.json` to match
the tag.

Installers: `Umuhanga-macOS-universal.dmg`, `Umuhanga-Windows-x64-setup.exe`,
`Umuhanga-Linux-x64.AppImage`, `.deb` and `.rpm`. The download page links to
the latest release.

## Signing

Builds work unsigned, but macOS and Windows warn people before opening them.
To sign, add these repository secrets and the release workflow picks them up:

| Secret | Purpose |
| --- | --- |
| `CSC_LINK`, `CSC_KEY_PASSWORD` | Code-signing certificate (base64 .p12) and its password, for macOS or Windows |
| `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | Apple notarization |

## Icon

`build/icon.png` (1024 by 1024) is rendered from `build/icon-1024.svg`.
electron-builder generates the platform icon formats from it.

## Deep links

`umuhanga://projects/<id>`, `umuhanga://dashboard` and `umuhanga://settings`
open in the app.
