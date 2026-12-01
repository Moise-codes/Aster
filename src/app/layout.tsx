import type { Metadata, Viewport } from "next";

import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";

import "allotment/dist/style.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://aster.dev"),
  title: {
    default: "Aster — The AI-native code studio",
    template: "%s — Aster",
  },
  description:
    "Aster is a cloud IDE with an AI engineer built in. Describe what you want, watch it get built, run a real dev environment in your browser, and ship anywhere.",
  keywords: [
    "AI IDE",
    "AI code editor",
    "cloud IDE",
    "AI coding agent",
    "Cursor alternative",
    "browser IDE",
  ],
  openGraph: {
    title: "Aster — The AI-native code studio",
    description:
      "Describe it. Build it. Ship it. A cloud IDE with an AI engineer built in — in the browser and on the desktop.",
    type: "website",
    siteName: "Aster",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aster — The AI-native code studio",
    description: "Describe it. Build it. Ship it.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0c0c" },
    { media: "(prefers-color-scheme: light)", color: "#f7f8f4" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
