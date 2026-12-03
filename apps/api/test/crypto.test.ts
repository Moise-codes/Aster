import { describe, expect, it } from "vitest";

import { decrypt, encrypt, gitBlobSha, signTicket, verifyTicket } from "../src/lib/crypto";

describe("encryption", () => {
  it("round-trips and never stores the plain text", () => {
    const sealed = encrypt("sk-ant-secret-value");
    expect(sealed).not.toContain("secret");
    expect(decrypt(sealed)).toBe("sk-ant-secret-value");
  });

  it("uses a fresh IV each time", () => {
    expect(encrypt("same")).not.toBe(encrypt("same"));
  });

  it("rejects tampered data", () => {
    const sealed = Buffer.from(encrypt("value"), "base64url");
    sealed[sealed.length - 1] ^= 1;
    expect(() => decrypt(sealed.toString("base64url"))).toThrow();
  });
});

describe("tickets", () => {
  it("verifies a ticket it signed", () => {
    const ticket = signTicket({ k: "term", p: "project" }, 60);
    expect(verifyTicket<{ k: string; p: string }>(ticket)).toMatchObject({ k: "term", p: "project" });
  });

  it("rejects a modified payload", () => {
    const [, sig] = signTicket({ p: "a" }, 60).split(".");
    const forged = `${Buffer.from(JSON.stringify({ p: "b", exp: 9e9 })).toString("base64url")}.${sig}`;
    expect(verifyTicket(forged)).toBeNull();
  });

  it("rejects an expired ticket", () => {
    expect(verifyTicket(signTicket({ p: "a" }, -1))).toBeNull();
  });

  it("rejects garbage", () => {
    expect(verifyTicket("nope")).toBeNull();
    expect(verifyTicket(undefined)).toBeNull();
  });
});

describe("gitBlobSha", () => {
  it("matches git hash-object", () => {
    // printf 'hello\n' | git hash-object --stdin
    expect(gitBlobSha("hello\n")).toBe("ce013625030ba8dba906f756967f9e9ca394464a");
    expect(gitBlobSha("")).toBe("e69de29bb2d1d6434b8b29ae775ad8c2e48c5391");
  });
});
