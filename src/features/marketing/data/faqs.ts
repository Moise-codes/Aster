export interface FaqItem {
  question: string;
  answer: string;
}

export const defaultFaqs: FaqItem[] = [
  {
    question: "Is my code safe with Aster?",
    answer:
      "Agent requests include your message and relevant project files, which are sent to the model provider configured for Aster. See the Privacy Policy for details about data handling.",
  },
  {
    question: "Do I need to install anything?",
    answer:
      "You can use the browser studio without installing a desktop app. Aster also has a desktop build for macOS, Windows and Linux.",
  },
  {
    question: "Which AI models power the agent?",
    answer:
      "Aster can use Anthropic Claude or Google Gemini. The server uses Claude when its API key is configured; otherwise it uses Gemini when that key is configured.",
  },
  {
    question: "Can I import an existing repository?",
    answer:
      "Connect GitHub to import a public repository or one your account can access. The agent can inspect and edit project files through its workspace tools.",
  },
  {
    question: "How does billing work?",
    answer:
      "The Pricing page lists the current plans and included features. For billing questions, contact the Aster team.",
  },
  {
    question: "Can I use Aster with my team?",
    answer:
      "The Atelier plan adds shared workspaces, roles and permissions, SSO, audit logs, usage analytics and a dedicated success manager. Collaborative live editing is on the roadmap for early next year.",
  },
];
