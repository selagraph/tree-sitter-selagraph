const assert = require("node:assert");
const language = require("./index.js");

assert.strictEqual(language.name, "selagraph");
assert.ok(language.language, "the selagraph language binding is exported");
assert.ok(Array.isArray(language.nodeTypeInfo), "selagraph node types are exported");

assert.strictEqual(language.selagraphModel.name, "selagraph_model");
assert.ok(language.selagraphModel.language, "the selagraph_model language binding is exported");
assert.ok(
  Array.isArray(language.selagraphModel.nodeTypeInfo),
  "selagraph_model node types are exported",
);

console.log("tree-sitter-selagraph node binding OK");
