# nvim-treesitter submission dossier

Target: `nvim-treesitter/nvim-treesitter` (third-party; owner approval
required; not filed).

Pinned grammar source: `https://github.com/selagraph/tree-sitter-selagraph`,
at the release commit SHA of `v0.1.0` (`git rev-parse v0.1.0^{commit}`).

## 1. Parser entries — `lua/nvim-treesitter/parsers.lua`

```lua
selagraph = {
  install_info = {
    url = 'https://github.com/selagraph/tree-sitter-selagraph',
    revision = '<v0.1.0 commit sha>',
  },
  tier = 2,
},
selagraph_model = {
  install_info = {
    url = 'https://github.com/selagraph/tree-sitter-selagraph',
    revision = '<v0.1.0 commit sha>',
    location = 'selagraph-model',
  },
  tier = 2,
},
```

`tier = 2` is the truthful tier at first submission: `tier = 1` needs regular
semver releases (the release workflow publishes on `v*` tags) and WASM release
artifacts. Promote to tier 1 once WASM artifacts are attached to the release.

## 2. File types — `plugin/filetypes.lua`

Add the parser-to-filetype mapping:

```lua
selagraph = { 'sel' },
selagraph_model = { 'selm', 'lml' },
```

If `selm` / `lml` are not yet Neovim filetypes, Neovim's runtime
`filetype.lua` needs detection for `.selm` and `.lml` (a separate Neovim
runtime submission, also owner-approved). `.sel` maps to filetype `selagraph`.

## 3. Queries

Copy the grammar's queries under `runtime/queries/<parser-name>/`:

- `runtime/queries/selagraph/highlights.scm` ← `queries/highlights.scm`
- `runtime/queries/selagraph/injections.scm` ← `queries/injections.scm`
- `runtime/queries/selagraph/locals.scm` ← `queries/locals.scm`
- `runtime/queries/selagraph_model/highlights.scm` ← `selagraph-model/queries/highlights.scm`
- `runtime/queries/selagraph_model/locals.scm` ← `selagraph-model/queries/locals.scm`

`folds.scm` and `indents.scm` are optional; add them if a follow-up supplies
model/document folding queries.

## 4. PR checklist

Follow `CONTRIBUTING.md` and the `new_language.md` PR template:

- [ ] `./scripts/install-parsers.lua selagraph` and
      `./scripts/install-parsers.lua selagraph_model` work without warnings
      (the second uses the `location` subdirectory).
- [ ] `./scripts/install-parsers.lua --generate selagraph` and
      `--generate selagraph_model` work without warnings.
- [ ] `make query` passes (queries compile against the generated parsers).
- [ ] `make docs` updates the supported-languages list.
- [ ] PR body carries a representative code sample and parsed tree
      (`tree-sitter parse`) for each language, and screenshots for the queries.

## Boundary

Do not open the pull request from this repository. The owner files it from
the Selagraph maintainers' account.

## Submission record

- Status: **not filed** — owner approval required.
- Submission reference: _none yet (record the PR/issue URL here after the
  owner files it)_.
- Outcome: _pending_.
