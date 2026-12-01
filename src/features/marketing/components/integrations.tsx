import type { ComponentType, SVGProps } from "react";
import { DatabaseIcon } from "lucide-react";
import {
  SiClerk,
  SiGithub,
  SiNextdotjs,
  SiNpm,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";

import { cn } from "@/lib/utils";

type Integration = {
  name: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  detail: string;
};

const integrations: Integration[] = [
  { name: "GitHub", icon: SiGithub, detail: "Import & export" },
  { name: "Next.js", icon: SiNextdotjs, detail: "App router" },
  { name: "React", icon: SiReact, detail: "19 + RSC" },
  { name: "TypeScript", icon: SiTypescript, detail: "Strict by default" },
  { name: "Tailwind CSS", icon: SiTailwindcss, detail: "v4" },
  { name: "npm", icon: SiNpm, detail: "In-browser install" },
  { name: "Clerk", icon: SiClerk, detail: "Auth" },
  { name: "Convex", icon: DatabaseIcon, detail: "Database" },
];

export const Integrations = ({ className }: { className?: string }) => (
  <div
    className={cn(
      "grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4",
      className,
    )}
  >
    {integrations.map((integration) => (
      <div
        key={integration.name}
        className="group flex flex-col justify-between gap-4 bg-background p-3.5 transition-colors hover:bg-card"
      >
        <integration.icon className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
        <div>
          <p className="text-[12px] text-foreground/80">{integration.name}</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground/70">
            {integration.detail}
          </p>
        </div>
      </div>
    ))}
  </div>
);
