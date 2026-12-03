export const faqs = [
  {
    q: "Is Umuhanga available today?",
    a: "Yes, in early access. The editor runs in any modern browser, and desktop apps are available for macOS, Windows and Linux. The roadmap shows what comes next.",
  },
  {
    q: "Is it a VS Code extension?",
    a: "No. Umuhanga is its own editor, designed around an AI agent from the start. It still feels familiar: a sidebar, tabs, a terminal, a command palette, and VS Code or Vim keys.",
  },
  {
    q: "Does the agent change my code without asking?",
    a: "No. The agent proposes each change as a diff, and you keep or discard it. Nothing is written to your files until you keep it.",
  },
  {
    q: "Where does my code go?",
    a: "Projects are stored on Umuhanga's servers so they open anywhere. Only the context a request needs is sent to the model, and we do not train models on your code. You can delete your account and every project at any time.",
  },
  {
    q: "Can I use my own model API key?",
    a: "Yes. Add your Anthropic key in Settings, and requests made with it are billed by Anthropic, not by us. The key is encrypted before it is stored.",
  },
];
