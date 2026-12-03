"use client";

import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { python } from "@codemirror/lang-python";
import {
  bracketMatching,
  foldGutter,
  foldKeymap,
  HighlightStyle,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from "@codemirror/language";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { Compartment, EditorState, type Extension } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  rectangularSelection,
} from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { vim } from "@replit/codemirror-vim";
import { useEffect, useRef } from "react";

function languageFor(path: string): Extension {
  const ext = path.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "ts":
      return javascript({ typescript: true });
    case "tsx":
      return javascript({ typescript: true, jsx: true });
    case "js":
    case "mjs":
      return javascript();
    case "jsx":
      return javascript({ jsx: true });
    case "json":
      return json();
    case "md":
      return markdown();
    case "css":
      return css();
    case "html":
      return html();
    case "py":
      return python();
    default:
      return [];
  }
}

/** Colors come from CSS variables, so editor themes are just token swaps. */
const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword, t.definitionKeyword], color: "var(--code-keyword)" },
  { tag: [t.string, t.special(t.string), t.regexp], color: "var(--code-string)" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "var(--code-fn)" },
  { tag: [t.typeName, t.className, t.number, t.bool, t.atom, t.tagName], color: "var(--code-type)" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "var(--code-comment)", fontStyle: "italic" },
  { tag: [t.punctuation, t.bracket, t.operator, t.separator], color: "var(--code-punct)" },
  { tag: [t.propertyName, t.attributeName], color: "var(--code-plain)" },
  { tag: [t.heading], color: "var(--code-keyword)", fontWeight: "600" },
  { tag: [t.link, t.url], color: "var(--code-fn)", textDecoration: "underline" },
]);

const baseTheme = EditorView.theme({
  "&": { height: "100%", backgroundColor: "var(--surface)", color: "var(--code-plain)" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.7" },
  ".cm-content": { caretColor: "var(--accent)", padding: "8px 0" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--accent)", borderLeftWidth: "2px" },
  "&.cm-focused": { outline: "none" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "var(--accent-soft) !important" },
  ".cm-activeLine": { backgroundColor: "color-mix(in oklch, var(--foreground) 4%, transparent)" },
  ".cm-gutters": { backgroundColor: "var(--surface)", color: "var(--faint)", border: "none" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--muted)" },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 12px 0 16px" },
  ".cm-foldGutter .cm-gutterElement": { color: "var(--subtle)" },
  ".cm-matchingBracket": { backgroundColor: "var(--accent-soft)", outline: "1px solid var(--accent-line)" },
  ".cm-selectionMatch": { backgroundColor: "color-mix(in oklch, var(--accent) 10%, transparent)" },
  ".cm-searchMatch": { backgroundColor: "var(--accent-soft)", outline: "1px solid var(--accent-line)" },
  ".cm-panels": { backgroundColor: "var(--surface-2)", color: "var(--foreground)", borderColor: "var(--border)" },
  ".cm-tooltip": { backgroundColor: "var(--surface-2)", border: "1px solid var(--border-strong)", borderRadius: "10px", overflow: "hidden" },
  ".cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "var(--accent-soft)", color: "var(--foreground)" },
});

export type EditorOptions = { fontSize: number; tabSize: number; wordWrap: boolean; lineNumbers: boolean; vim: boolean };

export function CodeEditor({
  path,
  value,
  options,
  onChange,
  onCursor,
  onSave,
  onAskAgent,
}: {
  path: string;
  value: string;
  options: EditorOptions;
  onChange: (value: string) => void;
  onCursor?: (pos: { line: number; col: number }) => void;
  onSave?: () => void;
  /** Sends the selection (or the current line) to the agent. */
  onAskAgent?: (selection: { startLine: number; endLine: number; text: string }) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const settings = useRef(new Compartment());
  const callbacks = useRef({ onChange, onCursor, onSave, onAskAgent });
  /** Set while we apply a change that came from outside, so it isn't reported back as typing. */
  const external = useRef(false);

  useEffect(() => {
    callbacks.current = { onChange, onCursor, onSave, onAskAgent };
  });

  // Vim sits first in the settings compartment so its keys win over the default keymap.
  const settingsFor = (o: EditorOptions): Extension => [
    o.vim ? vim({ status: true }) : [],
    EditorView.theme({ "&": { fontSize: `${o.fontSize}px` } }),
    EditorState.tabSize.of(o.tabSize),
    indentUnit.of(" ".repeat(o.tabSize)),
    o.wordWrap ? EditorView.lineWrapping : [],
    o.lineNumbers ? [lineNumbers(), highlightActiveLineGutter()] : [],
  ];

  // Create a fresh editor per file so undo history never leaks between files.
  useEffect(() => {
    if (!host.current) return;
    const state = EditorState.create({
      doc: value,
      extensions: [
        settings.current.of(settingsFor(options)),
        history(),
        foldGutter(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        rectangularSelection(),
        highlightActiveLine(),
        highlightSelectionMatches(),
        syntaxHighlighting(highlight),
        baseTheme,
        languageFor(path),
        keymap.of([
          { key: "Mod-s", preventDefault: true, run: () => (callbacks.current.onSave?.(), true) },
          {
            key: "Mod-l",
            preventDefault: true,
            run: (editor) => {
              const { from, to } = editor.state.selection.main;
              const startLine = editor.state.doc.lineAt(from);
              const endLine = editor.state.doc.lineAt(to);
              const text = from === to ? startLine.text : editor.state.sliceDoc(from, to);
              callbacks.current.onAskAgent?.({ startLine: startLine.number, endLine: endLine.number, text });
              return true;
            },
          },
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...searchKeymap,
          ...historyKeymap,
          ...foldKeymap,
          ...completionKeymap,
          indentWithTab,
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !external.current) callbacks.current.onChange(update.state.doc.toString());
          if (update.selectionSet || update.docChanged) {
            const head = update.state.selection.main.head;
            const line = update.state.doc.lineAt(head);
            callbacks.current.onCursor?.({ line: line.number, col: head - line.from + 1 });
          }
        }),
      ],
    });
    view.current = new EditorView({ state, parent: host.current });
    view.current.focus();
    return () => {
      view.current?.destroy();
      view.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recreate only when the file changes
  }, [path]);

  // The file changed elsewhere (a terminal command, a pull, a kept proposal): show the new text.
  useEffect(() => {
    const current = view.current;
    if (!current || current.state.doc.toString() === value) return;
    external.current = true;
    const head = Math.min(current.state.selection.main.head, value.length);
    current.dispatch({ changes: { from: 0, to: current.state.doc.length, insert: value }, selection: { anchor: head } });
    external.current = false;
  }, [value]);

  useEffect(() => {
    view.current?.dispatch({ effects: settings.current.reconfigure(settingsFor(options)) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.fontSize, options.tabSize, options.wordWrap, options.lineNumbers, options.vim]);

  return <div ref={host} className="h-full min-h-0 overflow-hidden" />;
}
