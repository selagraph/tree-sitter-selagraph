# tree-sitter-selagraph

[![CI](https://github.com/selagraph/tree-sitter-selagraph/actions/workflows/ci.yml/badge.svg)](https://github.com/selagraph/tree-sitter-selagraph/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/tree-sitter-selagraph?logo=npm)](https://www.npmjs.com/package/tree-sitter-selagraph)
[![crates.io](https://img.shields.io/crates/v/tree-sitter-selagraph?logo=rust)](https://crates.io/crates/tree-sitter-selagraph)

Tree-sitter grammars for [Selagraph](https://www.selagraph.org):

- **`selagraph`** (repository root, `.sel`) — Selagraph syntax v2
  (Selagraph Core I, edition 5): headings and title delegation, declarations
  and their value forms, typed blocks, component groups, inline constructs and
  interpolations, the expression language, code fences, tables, lists, anchors
  and `use` / `include` / `data` / `let` / `assert` statements.
- **`selagraph_model`** (`selagraph-model/`, `.selm` and `.lml`) — the
  Selagraph model language: LutaML LML model files plus the document profile
  (`lml "1.0"`, `namespace`, `models`, `class`, `enum`, `mapping`,
  `attribute`, `profile`, `region`, `projection`, `surface`, `fn`, `template`,
  `view`, `shorthand`, `config`, `meta`, `///` documentation comments and
  `@since` / `@deprecated` annotations).

Both grammars ship highlight, injection and local queries and are covered by
corpus tests (32 cases for `.sel`, 6 for `.selm` / `.lml`).

## Use

### npm

```sh
npm install tree-sitter tree-sitter-selagraph
```

```js
const Parser = require("tree-sitter");
const Selagraph = require("tree-sitter-selagraph");

const parser = new Parser();

parser.setLanguage(Selagraph);
const document = parser.parse("~~ Scope\ntype: demo.section\n");

parser.setLanguage(Selagraph.selagraphModel);
const model = parser.parse('lml "1.0"\n\nclass Sample {\n  id: string\n}\n');
```

The package exports the Selagraph syntax v2 language as the default export
(`require("tree-sitter-selagraph")`), with the model language on
`Selagraph.selagraphModel`. `Selagraph.nodeTypeInfo` and
`Selagraph.selagraphModel.nodeTypeInfo` carry the node types. Installing the
package builds the bindings with `node-gyp` (a C compiler is required) or
uses a prebuild from `node-gyp-build`. The Node binding carries the
tree-sitter 0.25 language type tag, so both language objects work directly
with `tree-sitter` 0.25's `Parser.setLanguage`; `bindings/node/binding_test.js`
parses both grammars with `tree-sitter` to check it.

### Rust

```toml
[dependencies]
tree-sitter = "0.25"
tree-sitter-selagraph = "0.1"
```

```rust
let mut parser = tree_sitter::Parser::new();

parser
    .set_language(&tree_sitter_selagraph::LANGUAGE.into())
    .expect("Selagraph grammar");
let tree = parser.parse("~~ Scope\ntype: demo.section\n", None).unwrap();

parser
    .set_language(&tree_sitter_selagraph::MODEL_LANGUAGE.into())
    .expect("Selagraph model grammar");
let model = parser
    .parse("lml \"1.0\"\n\nclass Sample {\n  id: string\n}\n", None)
    .unwrap();
```

The crate exports `LANGUAGE`, `MODEL_LANGUAGE`, `HIGHLIGHTS_QUERY`,
`INJECTIONS_QUERY`, `LOCALS_QUERY`, `NODE_TYPES`, `MODEL_HIGHLIGHTS_QUERY`,
`MODEL_LOCALS_QUERY` and `MODEL_NODE_TYPES`.

### tree-sitter CLI

```sh
npm install --no-save tree-sitter-cli
npx tree-sitter parse path/to/document.sel
npx tree-sitter highlight path/to/document.sel
(cd selagraph-model && npx tree-sitter parse path/to/model.selm)
```

From a checkout run `npm run build` (regenerates both grammars) and
`npm test` (runs both corpus suites).

### Model language (`.selm`, `.lml`)

The model grammar lives in `selagraph-model/`:

| Property | Value |
|---|---|
| Grammar name | `selagraph_model` |
| tree-sitter scope | `source.selagraph.model` |
| File types | `selm`, `lml` |
| Queries | `selagraph-model/queries/highlights.scm`, `locals.scm` |
| Corpus tests | `selagraph-model/test/corpus/` |
| Node export | `require("tree-sitter-selagraph").selagraphModel` |
| Rust export | `tree_sitter_selagraph::MODEL_LANGUAGE` |

`tree-sitter.json` registers both grammars: `selagraph` at the repository root
(`file-types: ["sel"]`) and `selagraph_model` at `selagraph-model/`
(`file-types: ["selm", "lml"]`). The VS Code extension's language ids are
`selagraph` and `selagraph-model` with the same scopes
(`source.selagraph`, `source.selagraph.model`).

### Neovim, Helix, Zed and other tree-sitter editors

The parser names are `selagraph` (at the repository root) and
`selagraph_model` (subdirectory `selagraph-model`). Load
`queries/highlights.scm`, `queries/injections.scm`, `queries/locals.scm` for
Selagraph documents and `selagraph-model/queries/highlights.scm`,
`selagraph-model/queries/locals.scm` for model files. Submission dossiers
with exact configuration snippets are in `editors/`:

- `editors/nvim-treesitter.md`
- `editors/helix.md`
- `editors/zed.md`

They are prepared material for owner-approved submissions, not upstream
filings.

### VS Code

The [`selagraph/vscode-selagraph`](https://github.com/selagraph/vscode-selagraph)
extension bundles the TextMate grammar for `.sel`
(`syntaxes/selagraph.tmLanguage.json`, generated from this repository's rule
table) and for `.selm` / `.lml`
(`syntaxes/selagraph-model.tmLanguage.json`), and connects to the
`selagraph lsp` language server for diagnostics, formatting, hover,
definition, completion, symbols, rename and code actions.

### TextMate and Sublime

`syntaxes/selagraph.tmLanguage.json` is the TextMate grammar used by VS Code
and other TextMate-compatible editors; `syntaxes/selagraph.sublime-syntax` is
the Sublime Text grammar. Both are generated from one rule table by:

```sh
npm run syntaxes
```

### GitHub Linguist

`linguist/` contains the GitHub Linguist submission dossier for Selagraph
(`.sel`) and the Selagraph model language (`.selm`): the `languages.yml`
fragment, samples and the submission notes. It is a dossier for the
maintainers to submit to `github-linguist/linguist`, not an upstream filing.
`.lml` belongs to the LutaML model schema ecosystem and is not claimed by
these entries.

## Grammar layout

The block layer is line oriented: every line-level construct consumes its own
line ending. A typed block is `{` alone on its line, a body, and `}` alone on
its line; a component group is `name {` … `}`; a one-line group
`designation { text: paddy, locale: "en" }` shares the group rule. The inline
layer parses inline constructs (`{ type: … | … }`), interpolations (`{ expr }`)
and prose within a line.

The model grammar (`selagraph-model/grammar.js`) is keyword- and
block-oriented: declarations end at the end of their value, `///` comments and
`@since` / `@deprecated` annotations are first-class nodes, `definition { … }`
keeps free definition text, and `profile` / `region` / `fn` / `mapping` /
`enum` / `class` bodies share one brace-block item grammar.

`grammar.js` and `selagraph-model/grammar.js` are the sources;
`src/parser.c`, `src/grammar.json`, `src/node-types.json`,
`src/tree_sitter/parser.h` and the `selagraph-model/src/` equivalents are
generated by `tree-sitter generate` and committed as tree-sitter convention
requires. Do not edit generated files by hand.

## Development

```sh
npm install
npm run build      # tree-sitter generate for both grammars
npm test           # tree-sitter test for both grammars
npm run syntaxes   # regenerate TextMate and Sublime grammars
npm run verify:package  # check npm and crates.io package contents
npm run verify:install  # install the packed tarball in an empty project and parse
cargo test         # Rust binding tests for both grammars
cargo package --allow-dirty  # verify the crate package builds
```

CI runs the version agreement check (`tools/check-release-tag.mjs`),
`tree-sitter generate` for both grammars (checking that `src/` and
`selagraph-model/src/` are in sync), both corpus suites, query validation, the
syntax generator check, the Node binding parse test, the npm package content
and clean-install checks, `cargo test`, the crate package build and the
crates.io package content check.

## Releasing

The version is the owner's decision. The version lives in `package.json`,
`Cargo.toml` and `tree-sitter.json` (`metadata.version`) and must agree; no
automation bumps it or creates a tag.

A release is a tag push `v<major>.<minor>.<patch>` (or a manual run of the
release workflow with the tag). `.github/workflows/release.yml`:

1. checks the tag matches all three declared versions
   (`node tools/check-release-tag.mjs vX.Y.Z`);
2. regenerates both grammars and fails if the committed generated sources are
   stale, runs both corpus suites, validates all queries, regenerates the
   syntaxes, builds the Node binding and runs its parse test, verifies the npm
   package contents and a clean install from the packed tarball;
3. runs `cargo test`, verifies the crate package builds (`cargo package`) and
   checks the crates.io package contents;
4. publishes `tree-sitter-selagraph` to crates.io and npm.

Publishing authentication is configured by the owner:

- **crates.io** — trusted publishing (OIDC) registered for this repository and
  workflow at <https://crates.io/crates/tree-sitter-selagraph/settings>, or
  the `CARGO_REGISTRY_TOKEN` secret. The workflow exchanges the GitHub OIDC
  token through `rust-lang/crates-io-auth-action`.
- **npm** — trusted publishing (OIDC) registered for this repository and
  workflow at <https://www.npmjs.com/package/tree-sitter-selagraph/access>
  (the publish job runs Node 24 because trusted publishing needs npm 11.21+),
  or the `NPM_TOKEN` secret.

Without credentials the publish job stops with an error before uploading to
the registry whose credentials are missing: configure both registries before
tagging so a partial publication cannot occur. Tags are created only by the
owner; the workflow never pushes tags and never merges.

### Release status and owner checklist

Neither package has been published yet: the first registry publication is
`v0.1.0`, and it is owner-gated (no repository automation creates the tag or
publishes). The workflow is ready; the owner completes these steps:

1. **Configure trusted publishing or tokens** (one-time, on the registry
   sites):
   - crates.io — add a trusted publisher for repository
     `selagraph/tree-sitter-selagraph`, workflow `release.yml`, at
     <https://crates.io/crates/tree-sitter-selagraph/settings>. The crate is
     not published yet: for the very first publish either register the
     pending trusted publisher offered for a new crate, or set the
     `CARGO_REGISTRY_TOKEN` repository secret to a crates.io API token and
     switch to trusted publishing after the crate exists (then remove the
     secret). The workflow exchanges the GitHub OIDC token through
     `rust-lang/crates-io-auth-action` and falls back to
     `CARGO_REGISTRY_TOKEN`;
   - npm — add a trusted publisher for repository
     `selagraph/tree-sitter-selagraph`, workflow `release.yml`, at
     <https://www.npmjs.com/package/tree-sitter-selagraph/access> (or use a
     pending trusted publisher for the unpublished package), or add the
     `NPM_TOKEN` repository secret for the first publish. Trusted publishing
     needs npm 11.21+ (the publish job uses Node 24) and `id-token: write`.
2. **Check the three manifests agree** (`package.json`, `Cargo.toml`,
   `tree-sitter.json` are all `0.1.0`):

   ```sh
   node tools/check-release-tag.mjs v0.1.0
   ```

   If the owner chooses another version, change all three through a reviewed
   PR first (no automation bumps versions).
3. **Run the local preflight** (the same gates as CI/release):

   ```sh
   npm ci
   npx tree-sitter generate
   (cd selagraph-model && npx tree-sitter generate)
   git diff --exit-code -- src/grammar.json src/parser.c src/node-types.json \
     selagraph-model/src/grammar.json selagraph-model/src/parser.c selagraph-model/src/node-types.json
   npm test
   npm run syntaxes && git diff --exit-code -- syntaxes/
   npx node-gyp rebuild && node bindings/node/binding_test.js
   npm run verify:package
   npm run verify:install
   cargo test
   cargo package --allow-dirty
   ```
4. **Push the tag** `v0.1.0` (owner) or run the **release** workflow
   manually with the tag as input. The workflow never creates the tag.
5. **Verify the publication** from the registries:
   - `npm view tree-sitter-selagraph@0.1.0 version` and a clean install in an
     empty project (`npm install tree-sitter tree-sitter-selagraph`, then
     `require("tree-sitter-selagraph")` and parse both grammars);
   - `cargo info tree-sitter-selagraph@0.1.0` (or the crates.io page) and a
     fresh crate depending on `tree-sitter-selagraph = "0.1.0"` that parses
     both languages.
6. **Update README/site links** once the registries serve the packages (the
   badges and install snippets in this README already point at the registry
   names; the site/docs pages are owner-gated in the docs/site repository).

### Editor and registry submissions

The dossiers under `editors/` and `linguist/` are prepared material for
third-party repositories (GitHub Linguist, nvim-treesitter, Helix, Zed). They
are **not filed** and are owner-gated: the owner reviews, approves and submits
each from the Selagraph maintainers' account after `v0.1.0` is tagged and the
commit SHA is resolved. No issue, PR or comment is opened from this repository.
See `editors/README.md` for the current status and the owner steps.

## License

MIT. See [LICENSE](LICENSE).
