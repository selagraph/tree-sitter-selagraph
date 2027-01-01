# GitHub Linguist submission dossier

This directory holds the material for a GitHub Linguist submission of
Selagraph (`.sel`) and the Selagraph model language (`.selm`). It is a dossier
for the Selagraph maintainers to submit to `github-linguist/linguist`; it is
not filed automatically and the repository makes no upstream filing.

## Files

- `languages.yml.fragment` — the two entries to add to
  `lib/linguist/languages.yml`: `Selagraph` (`.sel`) and `Selagraph Model`
  (`.selm`).
- `samples/sample.sel` — the sample document for `samples/Selagraph/`.
- `samples/sample.selm` — the sample model for `samples/Selagraph Model/`.

`.lml` is LutaML model schema syntax, shared with the LutaML ecosystem, and is
deliberately not claimed by the Selagraph entries. A `.lml` entry belongs to
the lutaml organization (`lutaml/tree-sitter-lutaml` is their grammar); if the
maintainers want it in Linguist, that is a separate submission by the LutaML
maintainers.

## Submission steps

1. Copy `samples/sample.sel` to `samples/Selagraph/sample.sel` in the Linguist
   repository.
2. Copy `samples/sample.selm` to `samples/Selagraph Model/sample.selm`.
3. Add the two `languages.yml.fragment` entries to `lib/linguist/languages.yml`
   in alphabetical position; Linguist assigns the `language_id` at merge time
   and requires `language_id` to be absent or null in a new language entry.
4. In `vendor/README.md`, document the grammars: the tree-sitter grammar is
   `selagraph/tree-sitter-selagraph` (`grammar.js` at the repository root) with
   `tm_scope: source.selagraph` and `queries/highlights.scm`, and its model
   grammar is in the `selagraph-model/` subdirectory of the same repository
   (grammar name `selagraph_model`, `scope: source.selagraph.model`,
   `queries/highlights.scm`).
5. Add `.gitattributes` tests in `test/test-repository` for the `.sel`
   extension (Selagraph) and the `.selm` extension (Selagraph Model).
6. Check the Linguist contributing guidelines (new-language checklist, sample
   syntax, `bundle exec rake test`), then open the pull request from the
   Selagraph maintainers' account.

The TmLanguage grammar bundled with the VS Code extension
(`selagraph/vscode-selagraph`) is the canonical TextMate grammar for
`source.selagraph` (`syntaxes/selagraph.tmLanguage.json`) and for the model
language (`syntaxes/selagraph-model.tmLanguage.json`); it mirrors the tree-sitter
grammar's highlight queries.

## Boundary

Filing to `github-linguist/linguist` is an external action outside the
Selagraph organization. The owner approves and performs the filing; this
dossier is the prepared material only.

## Submission record

- Status: **not filed** — owner approval required.
- Submission reference: _none yet (record the PR/issue URL here after the
  owner files it)_.
- Outcome: _pending_.

The owner resolves the pinned grammar commit (`git rev-parse v0.1.0^{commit}`)
after the `v0.1.0` release is published and records the result here; see
`editors/README.md` for the shared owner steps.
