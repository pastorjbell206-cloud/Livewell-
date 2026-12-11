#!/usr/bin/env node
/**
 * The closed set of dynamic addresses (scripts/lib/slug-guard.mjs).
 *
 *   node scripts/build-known-paths.mjs          write client/public/known-paths.json
 *   node scripts/build-known-paths.mjs --check  fail if the file drifted
 */
import fs from "node:fs";
import { collectKnownPaths, KNOWN_PATHS_FILE } from "./lib/slug-guard.mjs";

const paths = collectKnownPaths();
const next = `${JSON.stringify({ paths }, null, 0)}\n`;

if (process.argv.includes("--check")) {
  const have = fs.existsSync(KNOWN_PATHS_FILE) ? fs.readFileSync(KNOWN_PATHS_FILE, "utf8") : "";
  if (have !== next) {
    console.error(`[known-paths] ${KNOWN_PATHS_FILE} is stale. Run: node scripts/build-known-paths.mjs`);
    process.exit(1);
  }
  console.log(`[known-paths] ${paths.length} paths`);
} else {
  fs.writeFileSync(KNOWN_PATHS_FILE, next);
  console.log(`[known-paths] wrote ${paths.length} paths`);
}
