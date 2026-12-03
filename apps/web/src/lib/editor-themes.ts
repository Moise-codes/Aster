/**
 * Editor themes are token maps over the same variables the product uses.
 * Applying one is setting CSS variables on the workbench root.
 */
export const editorThemes = {
  dark: { name: "Dark", note: "Default", dark: true, vars: {} as Record<string, string> },
  light: {
    name: "Light",
    note: "Daylight",
    dark: false,
    vars: {
      "--background": "oklch(0.985 0.004 85)", "--surface": "oklch(1 0 0)", "--surface-2": "oklch(0.965 0.005 85)", "--surface-3": "oklch(0.935 0.006 85)",
      "--foreground": "oklch(0.2 0.01 80)", "--muted": "oklch(0.44 0.01 80)", "--subtle": "oklch(0.56 0.01 80)", "--faint": "oklch(0.72 0.008 80)",
      "--border": "oklch(0.2 0.01 80 / 0.09)", "--border-strong": "oklch(0.2 0.01 80 / 0.16)",
      "--accent": "oklch(0.82 0.16 82)", "--accent-soft": "oklch(0.82 0.16 82 / 0.18)", "--accent-text": "oklch(0.55 0.13 70)", "--accent-line": "oklch(0.7 0.15 78 / 0.45)",
      "--code-keyword": "oklch(0.55 0.13 65)", "--code-string": "oklch(0.5 0.11 145)", "--code-fn": "oklch(0.48 0.11 250)",
      "--code-type": "oklch(0.52 0.12 45)", "--code-comment": "oklch(0.6 0.01 80)", "--code-punct": "oklch(0.45 0.01 80)", "--code-plain": "oklch(0.25 0.01 80)",
    },
  },
  midnight: {
    name: "Midnight",
    note: "Cool night",
    dark: true,
    vars: {
      "--background": "oklch(0.15 0.018 250)", "--surface": "oklch(0.18 0.02 250)", "--surface-2": "oklch(0.21 0.022 250)", "--surface-3": "oklch(0.25 0.024 250)",
      "--foreground": "oklch(0.95 0.01 240)", "--muted": "oklch(0.72 0.02 240)", "--subtle": "oklch(0.55 0.02 240)", "--faint": "oklch(0.4 0.02 240)",
      "--border": "oklch(1 0 0 / 0.08)", "--border-strong": "oklch(1 0 0 / 0.14)",
      "--code-keyword": "oklch(0.8 0.12 300)", "--code-string": "oklch(0.82 0.1 170)", "--code-fn": "oklch(0.84 0.1 230)",
      "--code-type": "oklch(0.84 0.155 84)", "--code-comment": "oklch(0.52 0.02 240)", "--code-punct": "oklch(0.68 0.02 240)", "--code-plain": "oklch(0.9 0.01 240)",
    },
  },
  contrast: {
    name: "High Contrast",
    note: "Maximum legibility",
    dark: true,
    vars: {
      "--background": "oklch(0.05 0 0)", "--surface": "oklch(0.08 0 0)", "--surface-2": "oklch(0.12 0 0)", "--surface-3": "oklch(0.17 0 0)",
      "--foreground": "oklch(1 0 0)", "--muted": "oklch(0.85 0 0)", "--subtle": "oklch(0.7 0 0)", "--faint": "oklch(0.5 0 0)",
      "--border": "oklch(1 0 0 / 0.22)", "--border-strong": "oklch(1 0 0 / 0.32)",
      "--accent": "oklch(0.68 0.16 40)", "--accent-soft": "oklch(0.68 0.16 40 / 0.2)", "--accent-text": "oklch(0.75 0.16 40)", "--accent-line": "oklch(0.68 0.16 40 / 0.5)",
      "--code-keyword": "oklch(0.75 0.16 40)", "--code-string": "oklch(0.95 0 0)", "--code-fn": "oklch(0.88 0.1 85)",
      "--code-type": "oklch(0.75 0.16 40)", "--code-comment": "oklch(0.6 0 0)", "--code-punct": "oklch(0.8 0 0)", "--code-plain": "oklch(1 0 0)",
    },
  },
} as const;

export type EditorThemeId = keyof typeof editorThemes;
