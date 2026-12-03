export type TreeNode = { name: string; path: string; type: "file" | "folder"; children: TreeNode[] };

/** Build a sorted tree (folders first) from flat file paths. */
export function buildTree(paths: string[]): TreeNode[] {
  const root: TreeNode = { name: "", path: "", type: "folder", children: [] };
  for (const path of paths) {
    const parts = path.split("/");
    let node = root;
    parts.forEach((part, i) => {
      const isFile = i === parts.length - 1;
      const childPath = parts.slice(0, i + 1).join("/");
      let child = node.children.find((c) => c.name === part && c.type === (isFile ? "file" : "folder"));
      if (!child) {
        child = { name: part, path: childPath, type: isFile ? "file" : "folder", children: [] };
        node.children.push(child);
      }
      node = child;
    });
  }
  const sort = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1));
    nodes.forEach((n) => sort(n.children));
  };
  sort(root.children);
  return root.children;
}

export function languageOf(path: string) {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    ts: "TypeScript", tsx: "TypeScript JSX", js: "JavaScript", jsx: "JavaScript JSX", mjs: "JavaScript",
    json: "JSON", md: "Markdown", css: "CSS", html: "HTML", py: "Python",
  };
  return map[ext] ?? "Plain text";
}

/** Valid relative paths: no leading slash, no empty or dot segments. */
export function isValidPath(path: string) {
  return /^[\w.-]+(\/[\w.-]+)*$/.test(path) && !path.split("/").some((s) => s === "." || s === "..");
}
