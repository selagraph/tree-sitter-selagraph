const assert = require("node:assert");
const Parser = require("tree-sitter");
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

// The language objects are real tree-sitter languages: node-tree-sitter 0.25+
// accepts them in `Parser.setLanguage` (the External carries the language
// type tag) and parses both grammars.
const parser = new Parser();

parser.setLanguage(language);
const document = parser.parse("~~ Scope\ntype: demo.section\n");
assert.strictEqual(document.rootNode.hasError, false);
assert.strictEqual(document.rootNode.type, "source_file");
assert.ok(
  document.rootNode.toString().includes("heading"),
  "the document parses a heading",
);

parser.setLanguage(language.selagraphModel);
const model = parser.parse(
  'lml "1.0"\n\nclass Sample {\n  id: string\n}\n\nprofile rice {\n  projection html { target: "html" }\n}\n',
);
assert.strictEqual(model.rootNode.hasError, false);
assert.strictEqual(model.rootNode.type, "source_file");
assert.ok(
  model.rootNode.toString().includes("class_declaration"),
  "the model parses a class declaration",
);

console.log("tree-sitter-selagraph node binding OK");
