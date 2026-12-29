const assert = require("node:assert");
const language = require("./index.js");

assert.strictEqual(language.name, "selagraph");
assert.ok(language.language, "the language binding is exported");
console.log("tree-sitter-selagraph node binding OK");
