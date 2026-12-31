#!/usr/bin/env node
// Generate the TextMate and Sublime grammars for Selagraph from one rule
// table. The scopes mirror queries/highlights.scm: a change to the highlight
// rules is made here and both grammars are regenerated.
//
// Usage: node tools/generate-syntaxes.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** @type {Array<{match?: string, begin?: string, end?: string, name?: string, contentName?: string, captures?: Record<string, string>, beginCaptures?: Record<string, string>, endCaptures?: Record<string, string>}>} */
const rules = [
  {
    match: "//.*$",
    name: "comment.line.double-slash.selagraph",
  },
  {
    begin: "^\\s*```\\s*([A-Za-z_][A-Za-z0-9_-]*)?\\s*$",
    end: "^\\s*```\\s*$",
    contentName: "markup.raw.block.selagraph",
    beginCaptures: {
      0: "punctuation.definition.raw.begin.selagraph",
      1: "entity.name.type.selagraph",
    },
    endCaptures: {
      0: "punctuation.definition.raw.end.selagraph",
    },
  },
  {
    match: "^\\s*~{7,}.*$",
    name: "invalid.illegal.heading.selagraph",
  },
  {
    match: "^(\\s*)(~{2,6})(?=\\s|$).*$",
    name: "markup.heading.selagraph",
    captures: {
      2: "punctuation.special.heading.selagraph",
    },
  },
  {
    match: "^=\\s+.*$",
    name: "markup.heading.1.selagraph",
  },
  {
    match: "^(\\s*)(\\[\\[)([^\\]]+)(\\]\\])",
    captures: {
      2: "punctuation.definition.anchor.begin.selagraph",
      3: "entity.name.label.selagraph",
      4: "punctuation.definition.anchor.end.selagraph",
    },
  },
  {
    match: "^\\s*\\|.*$",
    name: "markup.table.selagraph",
  },
  {
    match: "^(\\s*)([*+-]|\\d+\\.)(?=\\s)",
    captures: {
      2: "punctuation.definition.list.selagraph",
    },
  },
  {
    match: "^(\\s*)(use|include|data|let|assert|template|view|fn|rule|for|repeat|if|else)\\b",
    captures: {
      2: "keyword.control.selagraph",
    },
  },
  {
    match: "^(\\s*)(type|id|nesting)(\\s*)(:)",
    captures: {
      2: "keyword.other.selagraph",
      4: "punctuation.separator.key-value.selagraph",
    },
  },
  {
    match: "^(\\s*type\\s*:\\s*)([A-Za-z_][A-Za-z0-9_.-]*)",
    captures: {
      1: "keyword.other.selagraph",
      2: "entity.name.type.selagraph",
    },
  },
  {
    match: "^(\\s*)([A-Za-z_][A-Za-z0-9_.-]*)(\\s*)(:)",
    captures: {
      2: "variable.other.property.selagraph",
      4: "punctuation.separator.key-value.selagraph",
    },
  },
  {
    match: "(\\{)(\\s*)(type)(\\s*:)(\\s*)([A-Za-z_][A-Za-z0-9_.-]*)",
    captures: {
      1: "punctuation.section.interpolation.begin.selagraph",
      3: "keyword.other.selagraph",
      5: "punctuation.separator.key-value.selagraph",
      6: "entity.name.type.selagraph",
    },
  },
  {
    match: "(,)(\\s*)([A-Za-z_][A-Za-z0-9_.-]*)(\\s*)(:)",
    captures: {
      1: "punctuation.separator.selagraph",
      3: "variable.other.property.selagraph",
      5: "punctuation.separator.key-value.selagraph",
    },
  },
  {
    match: "(\\{)([^{}\\n]+)(\\})",
    captures: {
      1: "punctuation.definition.interpolation.begin.selagraph",
      2: "variable.other.interpolation.selagraph",
      3: "punctuation.definition.interpolation.end.selagraph",
    },
  },
  {
    match: "\\b(use|include|data|let|assert|template|view|fn|rule|for|repeat|if|else|then|match|where|in|as|from|limit|offset|reversed|not|and|or|mod)\\b",
    name: "keyword.control.selagraph",
  },
  {
    match: "\\b(true|false)\\b",
    name: "constant.language.boolean.selagraph",
  },
  {
    match: "\\bnil\\b",
    name: "constant.language.nil.selagraph",
  },
  {
    match: "\\b\\d{4}-\\d{2}-\\d{2}\\b",
    name: "constant.other.date.selagraph",
  },
  {
    match: "(-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)(\\s*±\\s*-?\\d+(?:\\.\\d+)?)?(\\s*(?:%|°[A-Za-z]?|[A-Za-zµμ][A-Za-z0-9µμ/°%-]*))?",
    name: "constant.numeric.selagraph",
    captures: {
      1: "constant.numeric.selagraph",
      2: "constant.numeric.selagraph",
      3: "entity.name.type.unit.selagraph",
    },
  },
  {
    match: "r?\"[^\"\\n]*\"",
    name: "string.quoted.double.selagraph",
  },
  {
    match: "#[A-Za-z_][A-Za-z0-9_.-]*(?:#[A-Za-z_][A-Za-z0-9_.-]*)?",
    name: "variable.other.reference.selagraph",
  },
  {
    match: "\\|>|==|!=|<=|>=|~=|<:|\\?\\?|->|\\.\\.<|\\.\\.|\\?\\.",
    name: "keyword.operator.selagraph",
  },
  {
    match: "\\\\.",
    name: "constant.character.escape.selagraph",
  },
  {
    match: "[+*/^=<>?]",
    name: "keyword.operator.selagraph",
  },
  {
    match: "\\|",
    name: "punctuation.separator.pipe.selagraph",
  },
  {
    match: "[.,:;]",
    name: "punctuation.separator.selagraph",
  },
  {
    match: "[\\[\\](){}]",
    name: "punctuation.section.selagraph",
  },
];

const tmGrammar = {
  $schema:
    "https://raw.githubusercontent.com/martinring/tmlanguage/master/tmlanguage.json",
  name: "Selagraph",
  scopeName: "source.selagraph",
  fileTypes: ["sel"],
  patterns: rules.map((rule) => {
    const pattern = { ...rule };
    if (pattern.captures) {
      pattern.captures = Object.fromEntries(
        Object.entries(pattern.captures).map(([index, name]) => [
          index,
          { name },
        ]),
      );
    }
    if (pattern.beginCaptures) {
      pattern.beginCaptures = Object.fromEntries(
        Object.entries(pattern.beginCaptures).map(([index, name]) => [
          index,
          { name },
        ]),
      );
    }
    if (pattern.endCaptures) {
      pattern.endCaptures = Object.fromEntries(
        Object.entries(pattern.endCaptures).map(([index, name]) => [
          index,
          { name },
        ]),
      );
    }
    if (pattern.contentName) {
      pattern.contentName = pattern.contentName;
    }
    return pattern;
  }),
};

function yamlQuote(value) {
  return `'${value.replaceAll("'", "''")}'`;
}

const sublimeLines = [
  "%YAML 1.2",
  "---",
  "name: Selagraph",
  "file_extensions:",
  "  - sel",
  "scope: source.selagraph",
  "",
  "contexts:",
  "  main:",
];

for (const rule of rules) {
  if (rule.begin) {
    sublimeLines.push(`    - begin: ${yamlQuote(rule.begin)}`);
    sublimeLines.push(`      end: ${yamlQuote(rule.end)}`);
    if (rule.contentName) {
      sublimeLines.push(`      contentName: ${rule.contentName}`);
    }
    if (rule.beginCaptures) {
      sublimeLines.push("      beginCaptures:");
      for (const [index, name] of Object.entries(rule.beginCaptures)) {
        sublimeLines.push(`        ${index}: ${name}`);
      }
    }
    if (rule.endCaptures) {
      sublimeLines.push("      endCaptures:");
      for (const [index, name] of Object.entries(rule.endCaptures)) {
        sublimeLines.push(`        ${index}: ${name}`);
      }
    }
  } else {
    sublimeLines.push(`    - match: ${yamlQuote(rule.match)}`);
    if (rule.name) {
      sublimeLines.push(`      scope: ${rule.name}`);
    }
    if (rule.captures) {
      sublimeLines.push("      captures:");
      for (const [index, name] of Object.entries(rule.captures)) {
        sublimeLines.push(`        ${index}: ${name}`);
      }
    }
  }
}

const outDir = join(root, "syntaxes");
mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, "selagraph.tmLanguage.json"),
  `${JSON.stringify(tmGrammar, null, 2)}\n`,
);
writeFileSync(
  join(outDir, "selagraph.sublime-syntax"),
  `${sublimeLines.join("\n")}\n`,
);

console.log(
  `wrote ${rules.length} rules to syntaxes/selagraph.tmLanguage.json and syntaxes/selagraph.sublime-syntax`,
);
