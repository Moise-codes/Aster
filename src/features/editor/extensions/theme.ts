import { EditorView } from "@codemirror/view";

export const customTheme = EditorView.theme(
  {
    "&": {
      outline: "none !important",
      height: "100%",
      backgroundColor: "#0b0d0c",
      color: "#dfe6e1",
    },
    ".cm-content": {
      fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
      fontSize: "13px",
      lineHeight: "1.7",
      padding: "10px 0 40px",
      caretColor: "#7eea9b",
    },
    ".cm-scroller": {
      scrollbarWidth: "thin",
      scrollbarColor: "rgba(255,255,255,0.14) transparent",
    },
    ".cm-gutters": {
      backgroundColor: "#0b0d0c",
      color: "#3d4540",
      border: "none",
      paddingRight: "6px",
    },
    ".cm-lineNumbers .cm-gutterElement": {
      padding: "0 8px 0 16px",
      fontSize: "11px",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(255, 255, 255, 0.028)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "transparent",
      color: "#9aa39d",
    },
    ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, .cm-content ::selection":
      {
        backgroundColor: "rgba(126, 234, 155, 0.16) !important",
      },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "#7eea9b",
      borderLeftWidth: "2px",
    },
    "&.cm-focused .cm-matchingBracket, &.cm-focused .cm-nonmatchingBracket": {
      backgroundColor: "rgba(126, 234, 155, 0.14)",
      outline: "1px solid rgba(126, 234, 155, 0.25)",
    },
    ".cm-tooltip": {
      backgroundColor: "#131615",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "8px",
      color: "#f3f5f1",
      overflow: "hidden",
    },
    ".cm-panels": {
      backgroundColor: "#0f1110",
      color: "#f3f5f1",
    },
    ".cm-foldPlaceholder": {
      backgroundColor: "rgba(255,255,255,0.06)",
      border: "none",
      color: "#9aa39d",
    },
  },
  { dark: true },
);
