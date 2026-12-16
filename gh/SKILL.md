---
name: gh
description: "Use the GitHub CLI (gh) to manage issues, PRs, repos, releases, labels and Actions - with correct flags, JSON output and common gotchas. Use when a task involves GitHub issues, pull requests, repositories, CI runs, labels or API calls."
---

# GitHub CLI (`gh`)

## Purpose

`gh` is the GitHub CLI — authenticated GitHub access from the terminal. Prefer it over
web UI or raw API calls for everyday GitHub operations. It works from any repo; commands
default to the repository in the current directory (or `$GH_REPO`), and every repo-scoped
command accepts `-R, --repo [HOST/]OWNER/REPO` to target a different repo.

## Authentication

- Check auth state first in new sessions: `gh auth status`.
- Token scopes and account are reported by `gh auth status`; do not print or paste tokens.
- Exit code 4 means a command requires authentication — surface this instead of retrying.

## Output formatting (the key to scripting)

By default output is plain line-based text. For parsing/filtering:

- Pass `--json <fields>` to get JSON. **Omit the field list** (`--json` with no value) to
  discover which fields a command supports.
- After `--json`, add `--jq '<query>'` (jq syntax, no jq install needed) or
  `--template '<go template>'` to select/reshape/transform data.
- `--jq`/`--template` require `--json` with an explicit field list on list/view commands.
- `gh api` accepts `--jq`/`--template` on its own (no `--json` needed), plus
  `--paginate` / `--slurp` for multi-page results.

Example:

```bash
gh issue list --json number,title,labels --jq '.[].title'
gh pr list --json number,title,reviewDecision --template '{{range .}}#{{.number}} {{.title}}{{"\n"}}{{end}}'
```

## Exit codes

- `0` success · `1` failure · `2` cancelled · `4` requires authentication
- A command's own help may add more codes; a command failing with exit 1 often means the
  destructive flag was missing (e.g. `close` needs confirmation) — see the command's help.

## Core command groups

- **Issues** — `gh issue list|view|create|edit|close|reopen|comment|delete|lock|pin|transfer|develop`
  (`gh issue --help` lists subcommands). Create non-interactively: `gh issue create --title "..." --body "..." --label bug`.
- **PRs** — `gh pr list|view|create|edit|checkout|checks|comment|diff|merge|review|ready|update-branch|revert`.
  Non-interactive create: `gh pr create --title "..." --body "..."` (`--web` opens the browser;
  omit interactive prompts by passing all relevant flags).
- **CI** — `gh run list|view|watch|rerun|cancel`, `gh workflow list|view`, `gh pr checks`.
- **Labels** — `gh label list|create|edit|delete|clone`. Note `gh label` exists; it is not
  `gh issue edit --add-label` for bulk editing (that's fine, but prefer `label` for label management).
- **Repos & releases** — `gh repo view|clone|create`, `gh release list|create|edit|view`.
- **Search** — `gh search issues|prs|repos|code|commits`. Use `--` before the query
  when the query contains leading hyphens (e.g. `gh search issues -- "repo:owner/name -label:bug"`).
- **API fallback** — `gh api <endpoint>` for anything not covered by a wrapper command
  (custom v3 paths, GraphQL via `gh api graphql`). Endpoint placeholders `{owner}`, `{repo}`,
  `{branch}` are replaced from the current repo. See `gh api --help` for field/pagination flags.
- **Misc** — `gh status` (cross-repo digest of assigned issues/PRs, review requests),
  `gh gist`, `gh project`, `gh secret`, `gh variable`, `gh ruleset`, `gh status`.

## Preview features

Some commands are preview and may change without notice: `gh skill`, `gh discussion`,
`gh agent-task`, `gh attestation`. Do not rely on them in scripts.

## Common gotchas

- **Interactivity**: commands like `issue create`, `pr create`, `pr merge` prompt without flags.
  In automation pass all flags (`--title`, `--body`, `--label`, `--head`, `--base`) and add
  `--yes`/`--confirm` or `--admin` only when appropriate — read the command's help first.
- **Body quoting**: `-b "..."` is expanded by the shell before gh sees it — `!` triggers
  history expansion in interactive bash, `$`/backticks substitute, and unquoted `*` globs.
  For multi-line or special-character bodies use `--body-file <path>`, or `--body-file -`
  with a heredoc/stdin.
- **Repo context**: without `-R`, everything targets the cwd repo. In scripts, set
  `GH_REPO` or pass `-R owner/repo` explicitly.
- **`--json` fields**: omitting the field list is the discovery mechanism; an unknown field
  errors out, so list fields before reshaping with `--jq`/`--template`.
- **`gh api` writes**: any extra `-f/-F` field switches GET→POST. Use `--method GET` to force
  query-string parameters with GET. Boolean/null/integer fields via `-F` get converted.
- **`gh search` qualifier hyphens**: need `--` (see above).
- **Destructive commands** (`delete`, `close`, `merge`) ask for confirmation; in scripts pass the
  explicit flag (e.g. `--confirm`) rather than piping `y`.
- **What it can't do**: `gh` is a wrapper over the GitHub API. Anything not covered by a wrapper
  (rare web actions, exhaustive GraphQL mutations, enterprise-only features) falls back to
  `gh api` — check the top-level `gh --help` topic list and `gh <cmd> --help` before concluding
  a task is impossible.

## Quick reference

```bash
gh auth status
gh status
gh issue list --json number,title,labels --state open
gh issue view 123
gh issue comment 123 --body "..."
gh pr list --json number,title,headRefName
gh pr diff 123
gh pr checks 123
gh pr merge 123 --squash --delete-branch   # confirm flags via gh pr merge --help first
gh run list --limit 5
gh api repos/{owner}/{repo} --jq '.full_name'
```
