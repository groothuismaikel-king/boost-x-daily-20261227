// Boost X entry program, round boost-x-daily-20261227-2000.
//
// The scored artefact is the set of four X quote posts listed in
// POSTS.json, each answering a different @makefunai pool post that
// the same account liked. This program is the deterministic hand-in:
// it validates the list shape, then copies POSTS.json byte for byte
// into the output folder so both grader runs emit identical bytes.
// It opens no sockets, reads no clock, and touches nothing else.
// The posts and their likes stay public until the results are out.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const rawBytes = readFileSync(join(sourceDir, "POSTS.json"));
const decoded: unknown = JSON.parse(rawBytes.toString("utf8"));

function fail(message: string): never {
  console.error(`POSTS.json rejected: ${message}`);
  process.exit(1);
}

if (typeof decoded !== "object" || decoded === null) {
  fail("top level must be an object");
}

const entries = (decoded as { posts?: unknown }).posts;
if (!Array.isArray(entries)) {
  fail("posts must be an array");
}
if (entries.length < 1 || entries.length > 4) {
  fail(`expected 1 to 4 posts, saw ${entries.length}`);
}

const statusPattern =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
for (const entry of entries) {
  if (typeof entry !== "string" || !statusPattern.test(entry)) {
    fail(`not an X status address: ${String(entry)}`);
  }
}
if (new Set(entries).size !== entries.length) {
  fail("post addresses must be distinct");
}

mkdirSync(targetDir, { recursive: true });
writeFileSync(join(targetDir, "POSTS.json"), rawBytes);
