#!/usr/bin/env node
// Check that a release tag matches the versions declared in package.json,
// Cargo.toml and tree-sitter.json. Prints the version on success.
//
// Usage: node tools/check-release-tag.mjs v0.1.0

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function fail(message) {
  console.error(message);
  process.exit(1);
}

const tag = process.argv[2];
if (!tag) {
  fail("usage: node tools/check-release-tag.mjs <tag>");
}
if (!/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(tag)) {
  fail(`release tag must look like v<major>.<minor>.<patch> (got ${tag})`);
}
const version = tag.slice(1);

const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
if (manifest.version !== version) {
  fail(
    `package.json version ${manifest.version} does not match tag ${tag} (expected ${version})`,
  );
}

const cargoToml = readFileSync(join(root, "Cargo.toml"), "utf8");
const cargoMatch = /^\[package\][\s\S]*?^version\s*=\s*"([^"]+)"/m.exec(cargoToml);
if (!cargoMatch) {
  fail("Cargo.toml has no [package] version");
}
if (cargoMatch[1] !== version) {
  fail(
    `Cargo.toml version ${cargoMatch[1]} does not match tag ${tag} (expected ${version})`,
  );
}

const treeSitter = JSON.parse(readFileSync(join(root, "tree-sitter.json"), "utf8"));
if (treeSitter.metadata?.version !== version) {
  fail(
    `tree-sitter.json metadata.version ${treeSitter.metadata?.version} does not match tag ${tag} (expected ${version})`,
  );
}

console.log(version);
