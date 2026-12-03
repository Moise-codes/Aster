/**
 * Runs before paint so the saved theme applies without a flash.
 * Dark is the default; "light" and "system" are opt-in.
 */
const script = `(() => {
  document.documentElement.classList.add("js");
  try {
    const saved = localStorage.getItem("umuhanga-theme") || "dark";
    const theme = saved === "system"
      ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
      : saved;
    document.documentElement.dataset.theme = theme;
  } catch {
    document.documentElement.dataset.theme = "dark";
  }
})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
