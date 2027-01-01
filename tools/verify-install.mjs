#!/usr/bin/env node
// Verify that the npm package installs cleanly from its packed tarball in an
// empty project, builds its Node binding and parses both grammars and the
// Linguist samples with the `tree-sitter` peer parser.
//
// Usage: node tools/verify-install.mjs

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function run(command, args, options = {}) {
  return execFileSync(command, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    ...options,
  });
}

const CHECK_SCRIPT = `const fs = require("node:fs");
const path = require("node:path");
const Parser = require("tree-sitter");
const Selagraph = require("tree-sitter-selagraph");

function check(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

check(Selagraph.name === "selagraph", "the selagraph language is exported");
check(
  Selagraph.selagraphModel && Selagraph.selagraphModel.name === "selagraph_model",
  "the selagraph_model language is exported",
);
check(
  Array.isArray(Selagraph.nodeTypeInfo) && Selagraph.nodeTypeInfo.length > 0,
  "the selagraph node types are exported",
);
check(
  Array.isArray(Selagraph.selagraphModel.nodeTypeInfo) &&
    Selagraph.selagraphModel.nodeTypeInfo.length > 0,
  "the selagraph_model node types are exported",
);

const parser = new Parser();
parser.setLanguage(Selagraph);
const document = parser.parse("~~ Scope\\ntype: demo.section\\n");
check(!document.rootNode.hasError, "the selagraph grammar parses a document");
check(document.rootNode.toString().includes("heading"), "the document has a heading");

parser.setLanguage(Selagraph.selagraphModel);
const model = parser.parse(
  'lml "1.0"\\n\\nclass Sample {\\n  id: string\\n}\\n',
);
check(!model.rootNode.hasError, "the selagraph_model grammar parses a model");
check(
  model.rootNode.toString().includes("class_declaration"),
  "the model has a class declaration",
);

const packageRoot = path.dirname(require.resolve("tree-sitter-selagraph/package.json"));
const samples = path.join(packageRoot, "linguist", "samples");
parser.setLanguage(Selagraph);
const sampleDocument = parser.parse(fs.readFileSync(path.join(samples, "sample.sel"), "utf8"));
check(!sampleDocument.rootNode.hasError, "linguist/samples/sample.sel parses without errors");
parser.setLanguage(Selagraph.selagraphModel);
const sampleModel = parser.parse(fs.readFileSync(path.join(samples, "sample.selm"), "utf8"));
check(!sampleModel.rootNode.hasError, "linguist/samples/sample.selm parses without errors");

console.log("clean npm install OK: both grammars build and parse from the packed tarball");
`;

function main() {
  const directory = mkdtempSync(join(tmpdir(), "tree-sitter-selagraph-install-"));
  try {
    const packed = JSON.parse(
      run(
        "npm",
        ["pack", "--json", "--pack-destination", directory, "--ignore-scripts"],
        { cwd: root },
      ),
    );
    const filename = packed[0]?.filename;
    if (!filename) {
      throw new Error("npm pack --json reported no tarball filename");
    }
    const tarball = join(directory, filename);
    const project = join(directory, "project");
    mkdirSync(project, { recursive: true });
    writeFileSync(
      join(project, "package.json"),
      JSON.stringify({ name: "selagraph-install-check", version: "0.0.0", private: true }, null, 2),
    );
    run(
      "npm",
      ["install", "--no-audit", "--no-fund", tarball, "tree-sitter@^0.25.0"],
      { cwd: project },
    );
    writeFileSync(join(project, "check.js"), CHECK_SCRIPT);
    console.log(run(process.execPath, ["check.js"], { cwd: project }).trim());
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

try {
  main();
} catch (error) {
  if (error && typeof error === "object" && "stderr" in error && error.stderr) {
    console.error(String(error.stderr).trim());
  }
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
