import { describe, expect, it } from "vitest";

import { detectPort } from "../src/runtime/sandbox";
import { isIgnored } from "../src/runtime/workspace";

describe("detectPort", () => {
  it("finds the port dev servers print", () => {
    expect(detectPort("  ➜  Local:   http://localhost:5173/")).toBe(5173);
    expect(detectPort("ready - started server on 0.0.0.0:3000")).toBe(3000);
    expect(detectPort("\x1b[36mhttp://127.0.0.1:8000\x1b[0m")).toBe(8000);
  });

  it("ignores text without an address and privileged ports", () => {
    expect(detectPort("compiled successfully")).toBeNull();
    expect(detectPort("http://localhost:80")).toBeNull();
  });
});

describe("isIgnored", () => {
  it("skips dependencies and build output", () => {
    expect(isIgnored("node_modules/react/index.js")).toBe(true);
    expect(isIgnored("apps/web/.next/server.js")).toBe(true);
    expect(isIgnored("src/__pycache__/a.pyc")).toBe(true);
  });

  it("keeps source files", () => {
    expect(isIgnored("src/build-tools.ts")).toBe(false);
    expect(isIgnored("README.md")).toBe(false);
  });
});
