import type { TemplateId } from "@umuhanga/shared";

/** Server copy of the starter templates (the web app shows the same choices). */
export const templateFiles: Record<TemplateId, Record<string, string>> = {
  blank: { "README.md": "# New project\n\nStart writing, or ask the agent to scaffold something.\n" },
  nextjs: {
    "package.json": JSON.stringify({ name: "my-app", private: true, scripts: { dev: "next dev", build: "next build" }, dependencies: { next: "16.1.1", react: "19.2.3", "react-dom": "19.2.3" } }, null, 2) + "\n",
    "app/layout.tsx": "export default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang=\"en\">\n      <body>{children}</body>\n    </html>\n  );\n}\n",
    "app/page.tsx": "export default function Home() {\n  return (\n    <main>\n      <h1>Hello from Umuhanga</h1>\n      <p>Edit app/page.tsx to get started.</p>\n    </main>\n  );\n}\n",
    "README.md": "# my-app\n\nA Next.js project created in Umuhanga.\n",
  },
  python: {
    "main.py": "from greet import greet\n\n\nif __name__ == \"__main__\":\n    print(greet(\"world\"))\n",
    "greet.py": "def greet(name: str) -> str:\n    \"\"\"Return a friendly greeting.\"\"\"\n    return f\"Hello, {name}!\"\n",
    "README.md": "# python-starter\n\nRun `python main.py`.\n",
  },
  static: {
    "index.html": "<!doctype html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"utf-8\" />\n    <title>My site</title>\n    <link rel=\"stylesheet\" href=\"styles.css\" />\n  </head>\n  <body>\n    <h1>Hello</h1>\n  </body>\n</html>\n",
    "styles.css": "body {\n  font-family: system-ui, sans-serif;\n  margin: 4rem auto;\n  max-width: 40rem;\n}\n",
  },
};
