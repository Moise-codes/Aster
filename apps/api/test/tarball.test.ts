import { gzipSync } from "node:zlib";

import { describe, expect, it } from "vitest";

import { readTarball } from "../src/lib/github";

/** Writes a minimal ustar archive, the way GitHub lays out repository tarballs. */
function tarball(entries: { name: string; content: string | Buffer; type?: string }[]) {
  const blocks: Buffer[] = [];
  for (const entry of entries) {
    const data = Buffer.isBuffer(entry.content) ? entry.content : Buffer.from(entry.content);
    const header = Buffer.alloc(512);
    header.write(entry.name, 0, 100);
    header.write("0000644\0", 100);
    header.write(data.length.toString(8).padStart(11, "0") + "\0", 124);
    header.write((entry.type ?? "0"), 156);
    header.write("ustar\u000000", 257);
    header.fill(" ", 148, 156);
    let sum = 0;
    for (const byte of header) sum += byte;
    header.write(sum.toString(8).padStart(6, "0") + "\0 ", 148);
    blocks.push(header, data, Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  blocks.push(Buffer.alloc(1024));
  const gz = gzipSync(Buffer.concat(blocks));
  return gz.buffer.slice(gz.byteOffset, gz.byteOffset + gz.byteLength) as ArrayBuffer;
}

describe("readTarball", () => {
  it("strips the top folder and keeps text files", () => {
    const { files, skipped } = readTarball(
      tarball([
        { name: "owner-repo-abc123/", content: "", type: "5" },
        { name: "owner-repo-abc123/README.md", content: "# Hi\n" },
        { name: "owner-repo-abc123/src/index.ts", content: "export {};\n" },
      ]),
    );
    expect(files).toEqual({ "README.md": "# Hi\n", "src/index.ts": "export {};\n" });
    expect(skipped).toBe(0);
  });

  it("skips binaries and dependency folders", () => {
    const { files, skipped } = readTarball(
      tarball([
        { name: "r/logo.png", content: Buffer.from([0x89, 0x50, 0x00, 0x01]) },
        { name: "r/node_modules/x/index.js", content: "x" },
        { name: "r/ok.txt", content: "ok" },
      ]),
    );
    expect(Object.keys(files)).toEqual(["ok.txt"]);
    expect(skipped).toBe(2);
  });

  it("uses long paths from pax headers", () => {
    const long = `r/${"deep/".repeat(30)}file.ts`;
    const record = ` path=${long}\n`;
    const pax = `${record.length + String(record.length).length}${record}`;
    const { files } = readTarball(
      tarball([
        { name: "r/PaxHeader", content: pax, type: "x" },
        { name: "r/truncated-name", content: "long\n" },
      ]),
    );
    expect(files[long.slice(2)]).toBe("long\n");
  });
});
