# Editor and registry submission dossiers

The dossiers in this directory are the prepared material for adding
`tree-sitter-selagraph` (grammar `selagraph`) and its model grammar
(`selagraph-model/`, grammar `selagraph_model`) to editor parser registries.
They are **not filed**: every target is a third-party repository outside the
Selagraph organization, so the owner reviews, approves and performs the
submission.

| Target | Dossier | What the owner submits |
|---|---|---|
| GitHub Linguist | `../linguist/README.md` | `languages.yml` entries + samples + vendor/grammar notes |
| nvim-treesitter | `nvim-treesitter.md` | parser entries in `lua/nvim-treesitter/parsers.lua`, filetype map, queries under `runtime/queries/` |
| Helix | `helix.md` | `languages.toml` entries + queries under `runtime/queries/` |
| Zed | `zed.md` | a Zed extension (`extension.toml`, language configs, queries) |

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

## Boundary

No pull request, issue or comment is opened on any of these repositories
from this repository or by automation. The owner approves and files each
submission.
