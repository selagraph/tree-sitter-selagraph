# Helix submission dossier

Target: `helix-editor/helix` (third-party; owner approval required; not
filed). The change adds two languages and two grammars to `languages.toml`
plus query files under `runtime/queries/`.

Pinned grammar source: `https://github.com/selagraph/tree-sitter-selagraph`,
at the release commit SHA of `v0.1.0` (`git rev-parse v0.1.0^{commit}`).

## 1. `languages.toml`

```toml
[[language]]
name = "selagraph"
scope = "source.selagraph"
injection-regex = "^(selagraph)$"
file-types = ["sel"]
comment-token = "//"
indent = { tab-width = 2, unit = "  " }
grammar = "selagraph"

[[grammar]]
name = "selagraph"
source = { git = "https://github.com/selagraph/tree-sitter-selagraph", rev = "<v0.1.0 commit sha>", subpath = "." }

[[language]]
name = "selagraph_model"
scope = "source.selagraph.model"
injection-regex = "^(selm|selagraph_model|lml)$"
file-types = ["selm", "lml"]
comment-token = "//"
indent = { tab-width = 2, unit = "  " }
grammar = "selagraph_model"

[[grammar]]
name = "selagraph_model"
source = { git = "https://github.com/selagraph/tree-sitter-selagraph", rev = "<v0.1.0 commit sha>", subpath = "selagraph-model" }
```

The grammar names (`selagraph`, `selagraph_model`) match the `name` fields in
the repository's `tree-sitter.json`; the model grammar lives in the
`selagraph-model/` subdirectory (`subpath`). Helix names the language and the
queries directory after the grammar (`runtime/queries/selagraph_model/`).

## 2. Queries

Copy under `runtime/queries/`:

- `runtime/queries/selagraph/highlights.scm` ← `queries/highlights.scm`
- `runtime/queries/selagraph/injections.scm` ← `queries/injections.scm`
- `runtime/queries/selagraph/locals.scm` ← `queries/locals.scm`
- `runtime/queries/selagraph_model/highlights.scm` ← `selagraph-model/queries/highlights.scm`
- `runtime/queries/selagraph_model/locals.scm` ← `selagraph-model/queries/locals.scm`

## 3. Checks before filing

- [ ] `hx --grammar fetch && hx --grammar build` builds both grammars from the
      pinned revision and subpath.
- [ ] `hx --health selagraph` and `hx --health selagraph_model` report OK.
- [ ] Open `linguist/samples/sample.sel` and `linguist/samples/sample.selm`
      from this repository: highlighting, injection (code fences in `.sel`)
      and the language name render as expected.
- [ ] `cargo xtask query-check` (or the repository's current lint for queries)
      passes on the copied query files.
- [ ] PR body links the grammar repository and the release tag.

## Boundary

Do not open the pull request from this repository. The owner files it from
the Selagraph maintainers' account.

## Submission record

- Status: **not filed** — owner approval required.
- Submission reference: _none yet (record the PR/issue URL here after the
  owner files it)_.
- Outcome: _pending_.
