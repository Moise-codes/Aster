export type TemplateId = "blank" | "nextjs" | "python" | "static";

export const templates: { id: TemplateId; name: string; description: string; files: Record<string, string> }[] = [
  {
    id: "blank",
    name: "Blank",
    description: "An empty project with a README.",
    files: { "README.md": "# New project\n\nStart writing, or ask the agent to scaffold something.\n" },
  },
  {
    id: "nextjs",
    name: "Next.js",
    description: "App Router, TypeScript and a first page.",
    files: {
      "package.json": JSON.stringify(
        { name: "my-app", private: true, scripts: { dev: "next dev", build: "next build" }, dependencies: { next: "16.1.1", react: "19.2.3", "react-dom": "19.2.3" } },
        null,
        2,
      ) + "\n",
      "app/layout.tsx": `export default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  );\n}\n`,
      "app/page.tsx": `export default function Home() {\n  return (\n    <main>\n      <h1>Hello from Umuhanga</h1>\n      <p>Edit app/page.tsx to get started.</p>\n    </main>\n  );\n}\n`,
      "lib/format.ts": `// Format an amount in minor units as currency.\nexport function formatPrice(cents: number, currency = "RWF") {\n  return new Intl.NumberFormat("en-RW", { style: "currency", currency }).format(cents / 100);\n}\n`,
      "README.md": "# my-app\n\nA Next.js project created in Umuhanga.\n",
    },
  },
  {
    id: "python",
    name: "Python",
    description: "A small script with tests.",
    files: {
      "main.py": `from greet import greet\n\n\nif __name__ == "__main__":\n    print(greet("Kigali"))\n`,
      "greet.py": `def greet(name: str) -> str:\n    """Return a friendly greeting."""\n    return f"Muraho, {name}!"\n`,
      "tests/test_greet.py": `from greet import greet\n\n\ndef test_greet():\n    assert greet("Kigali") == "Muraho, Kigali!"\n`,
      "README.md": "# python-starter\n\nRun `python main.py`.\n",
    },
  },
  {
    id: "static",
    name: "Static site",
    description: "HTML, CSS and a little JavaScript.",
    files: {
      "index.html": `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8" />\n    <title>My site</title>\n    <link rel="stylesheet" href="styles.css" />\n  </head>\n  <body>\n    <h1>Hello</h1>\n    <script src="main.js"></script>\n  </body>\n</html>\n`,
      "styles.css": `body {\n  font-family: system-ui, sans-serif;\n  margin: 4rem auto;\n  max-width: 40rem;\n}\n`,
      "main.js": `document.querySelector("h1").textContent = "Hello from Umuhanga";\n`,
    },
  },
];
