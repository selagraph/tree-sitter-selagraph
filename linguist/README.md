# GitHub Linguist submission dossier

This directory holds the material for a GitHub Linguist submission of the
Selagraph language. It is a dossier for the Selagraph maintainers to submit
to `github-linguist/linguist`; it is not filed automatically.

## Files

- `languages.yml.fragment` — the entry to add to `lib/linguist/languages.yml`.
- `samples/sample.sel` — the sample document for `samples/Selagraph/`.

## Submission steps

1. Copy `samples/sample.sel` to `samples/Selagraph/sample.sel` in the
   Linguist repository.
2. Add the `languages.yml.fragment` entry to `lib/linguist/languages.yml`
   under `Selagraph`; Linguist assigns the `language_id` at merge time.
3. In `vendor/README.md`, document the grammar: the tree-sitter grammar is
   `selagraph/tree-sitter-selagraph`, with `tm_scope: source.selagraph` and
   the highlight query `queries/highlights.scm`.
4. Add a `.gitattributes` test in `test/test-repository` for the `.sel`
   extension (and the `.selm` and `.lml` extensions, which are the LML model
   surfaces associated with Selagraph).
5. Open the pull request from the Selagraph maintainers' account, per the
   Linguist contributing guidelines.

The TmLanguage grammar bundled with the VS Code extension
(`selagraph/vscode-selagraph`, `syntaxes/selagraph.tmLanguage.json`) is the
canonical `source.selagraph` TextMate grammar.
