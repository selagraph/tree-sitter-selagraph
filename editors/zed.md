# Zed submission dossier

Target: a Zed extension (published through `zed-industries/extensions`, a
third-party repository; owner approval required; not filed). The extension
itself can live in a Selagraph-owned repository (for example
`selagraph/zed-selagraph`) and point at `tree-sitter-selagraph` at a pinned
revision.

Pinned grammar source: `https://github.com/selagraph/tree-sitter-selagraph`,
at the release commit SHA of `v0.1.0` (`git rev-parse v0.1.0^{commit}`).

## 1. `extension.toml`

Zed's grammar manifest entry accepts `repository`, `rev` and an optional
`path` into the repository, so both grammars come from one repository:

```toml
[grammars.selagraph]
repository = "https://github.com/selagraph/tree-sitter-selagraph"
rev = "<v0.1.0 commit sha>"

[grammars.selagraph_model]
repository = "https://github.com/selagraph/tree-sitter-selagraph"
rev = "<v0.1.0 commit sha>"
path = "selagraph-model"
```

## 2. Language configuration

`languages/selagraph/config.toml`:

```toml
name = "Selagraph"
grammar = "selagraph"
path_suffixes = ["sel"]
line_comments = ["//"]
tab_size = 2
```

`languages/selagraph-model/config.toml`:

```toml
name = "Selagraph Model"
grammar = "selagraph_model"
path_suffixes = ["selm", "lml"]
line_comments = ["//"]
tab_size = 2
```

## 3. Queries

Copy the query files into the language directories:

- `languages/selagraph/highlights.scm` ← `queries/highlights.scm`
- `languages/selagraph/injections.scm` ← `queries/injections.scm`
- `languages/selagraph/locals.scm` ← `queries/locals.scm`
- `languages/selagraph-model/highlights.scm` ← `selagraph-model/queries/highlights.scm`
- `languages/selagraph-model/locals.scm` ← `selagraph-model/queries/locals.scm`

`outline.scm` and `indent.scm` are optional follow-ups; the grammar's
`locals.scm` feeds Zed's symbol outline where supplied.

## 4. Checks before filing

- [ ] Install the extension as a dev extension in Zed (`zed: install dev
      extension` on the extension directory) and confirm both grammars build
      against the pinned revision.
- [ ] Open `linguist/samples/sample.sel` and `linguist/samples/sample.selm`:
      highlighting works, the language labels are "Selagraph" and "Selagraph
      Model", and code fences in `.sel` inject their fence language.
- [ ] When the extension repository has a release tag, open the PR to
      `zed-industries/extensions` adding the extension as a git submodule
      (per Zed's extension publishing guide).

## Boundary

Do not open the PR to `zed-industries/extensions` from this repository. The
owner files it from the Selagraph maintainers' account after creating the
extension repository.

## Submission record

- Status: **not filed** — owner approval required. The extension repository
  (`selagraph/zed-selagraph`) and the `zed-industries/extensions` submodule
  PR are both owner actions.
- Submission reference: _none yet (record the PR/issue URL here after the
  owner files it)_.
- Outcome: _pending_.
