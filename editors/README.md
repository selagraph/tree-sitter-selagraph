# Editor and registry submission dossiers

The dossiers in this directory are the prepared material for adding
`tree-sitter-selagraph` (grammar `selagraph`) and its model grammar
(`selagraph-model/`, grammar `selagraph_model`) to editor parser registries.
They are **not filed**: every target is a third-party repository outside the
Selagraph organization, so the owner reviews, approves and performs the
submission.

| Target | Dossier | What the owner submits | Status |
|---|---|---|---|
| GitHub Linguist | `../linguist/README.md` | `languages.yml` entries + samples + vendor/grammar notes | Not filed — owner-gated |
| nvim-treesitter | `nvim-treesitter.md` | parser entries in `lua/nvim-treesitter/parsers.lua`, filetype map, queries under `runtime/queries/` | Not filed — owner-gated |
| Helix | `helix.md` | `languages.toml` entries + queries under `runtime/queries/` | Not filed — owner-gated |
| Zed | `zed.md` | a Zed extension (`extension.toml`, language configs, queries) | Not filed — owner-gated |

Each dossier pins the grammar source to a released tag of
`https://github.com/selagraph/tree-sitter-selagraph`. Use the commit SHA the
release tag points at (`git rev-parse v0.1.0^{commit}`) as `rev` or
`revision` — or the release tag where the target accepts tags.

Language surface:

| Language | File types | Grammar name | tree-sitter scope | Queries |
|---|---|---|---|---|
| Selagraph | `.sel` | `selagraph` (repo root) | `source.selagraph` | `queries/{highlights,injections,locals}.scm` |
| Selagraph Model | `.selm`, `.lml` | `selagraph_model` (`selagraph-model/`) | `source.selagraph.model` | `selagraph-model/queries/{highlights,locals}.scm` |

The VS Code extension (`selagraph/vscode-selagraph`) already bundles the
matching TextMate grammars (`source.selagraph`,
`source.selagraph.model`) and language ids `selagraph` / `selagraph-model`.

## Owner steps (owner-gated; never run by automation)

1. Publish the grammar release `v0.1.0` (npm/crates.io) — see the Releasing
   section of the root README; the tag is the owner's to push.
2. Resolve the pinned commit: `git rev-parse v0.1.0^{commit}` and substitute
   it for `<v0.1.0 commit sha>` in the dossier being submitted.
3. Review the dossier and submit from the Selagraph maintainers' account,
   following the target repository's contribution guide and the dossier's
   checklist.
4. Record the submission reference (PR/issue URL) and outcome (merged,
   requested changes, declined) in the dossier's **Submission record**
   section so the next submission can cite it.
5. Submit the Linguist entry first when a language id/definition is needed by
   the editor registries.

## Boundary

No pull request, issue or comment is opened on any of these repositories
from this repository or by automation. The owner approves and files each
submission. As of this preparation pass, none of the four targets has been
filed.
