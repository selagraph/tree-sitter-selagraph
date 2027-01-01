#!/usr/bin/env node
// Verify the npm and crates.io release artifacts carry both grammars (the
// Selagraph syntax v2 grammar and the Selagraph model grammar), their
// generated sources, queries, bindings and metadata.
//
// Usage: node tools/verify-package.mjs [npm|cargo]

import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function run(command, args) {
  return execFileSync(command, args, {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function npmPackFiles() {
  const output = run("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"]);
  const parsed = JSON.parse(output);
  const files = parsed[0]?.files?.map((entry) => entry.path) ?? [];
  if (files.length === 0) {
    throw new Error("npm pack --dry-run --json reported no files");
  }
  return files;
}

function cargoPackageFiles() {
  const output = run("cargo", ["package", "--list", "--allow-dirty"]);
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const requiredNpm = [
  "package.json",
  "README.md",
  "LICENSE",
  "binding.gyp",
  "grammar.js",
  "tree-sitter.json",
  "queries/highlights.scm",
  "queries/injections.scm",
  "queries/locals.scm",
  "src/grammar.json",
  "src/node-types.json",
  "src/parser.c",
  "src/tree_sitter/parser.h",
  "selagraph-model/grammar.js",
  "selagraph-model/src/grammar.json",
  "selagraph-model/src/node-types.json",
  "selagraph-model/src/parser.c",
  "selagraph-model/src/tree_sitter/parser.h",
  "selagraph-model/queries/highlights.scm",
  "selagraph-model/queries/locals.scm",
  "bindings/node/binding.cc",
  "bindings/node/binding_test.js",
  "bindings/node/index.js",
  "bindings/node/index.d.ts",
  "bindings/rust/build.rs",
  "bindings/rust/lib.rs",
  "syntaxes/selagraph.tmLanguage.json",
  "syntaxes/selagraph.sublime-syntax",
];

const requiredCargo = [
  "Cargo.toml",
  "README.md",
  "LICENSE",
  "grammar.js",
  "tree-sitter.json",
  "queries/highlights.scm",
  "src/grammar.json",
  "src/parser.c",
  "src/tree_sitter/parser.h",
  "selagraph-model/grammar.js",
  "selagraph-model/src/grammar.json",
  "selagraph-model/src/parser.c",
  "selagraph-model/src/tree_sitter/parser.h",
  "selagraph-model/queries/highlights.scm",
  "selagraph-model/queries/locals.scm",
  "bindings/rust/build.rs",
  "bindings/rust/lib.rs",
];

const modes = new Set(process.argv.slice(2));
for (const mode of modes) {
  if (mode !== "npm" && mode !== "cargo") {
    console.error(`unknown package selector: ${mode} (expected npm or cargo)`);
    process.exit(2);
  }
}
const checkNpm = modes.size === 0 || modes.has("npm");
const checkCargo = modes.size === 0 || modes.has("cargo");

const failures = [];
const counts = [];
if (checkNpm) {
  const npmFiles = new Set(npmPackFiles());
  for (const path of requiredNpm) {
    if (!npmFiles.has(path)) {
      failures.push(`npm package is missing ${path}`);
    }
  }
  for (const path of npmFiles) {
    if (
      path.startsWith("node_modules/") ||
      path.startsWith("build/") ||
      path.startsWith("target/") ||
      path.startsWith(".claude/") ||
      path === "Cargo.lock"
    ) {
      failures.push(`npm package must not include ${path}`);
    }
  }
  counts.push(`${npmFiles.size} npm files`);
}
if (checkCargo) {
  const cargoFiles = new Set(cargoPackageFiles());
  for (const path of requiredCargo) {
    if (!cargoFiles.has(path)) {
      failures.push(`crates.io package is missing ${path}`);
    }
  }
  for (const path of cargoFiles) {
    if (
      path.startsWith("node_modules/") ||
      path.startsWith("build/") ||
      path.startsWith("target/") ||
      path.startsWith(".claude/")
    ) {
      failures.push(`crates.io package must not include ${path}`);
    }
  }
  counts.push(`${cargoFiles.size} cargo files`);
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure);
  }
  process.exit(1);
}

console.log(
  `package contents OK: ${counts.join(", ")}; both grammars and their queries are included`,
);
