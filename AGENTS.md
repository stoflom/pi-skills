# AGENTS.md — pi-skills

Instructions for coding agents working in this repository.

## What this repo is

The canonical source of the Pi skills installed on this machine. Every skill
here is **machine-agnostic**: no usernames, no absolute home paths, no
hostnames, no tokens, no real repo/org names, no personal metadata.

Use machine-agnostic forms instead of specific values:

- `~`, `$HOME`, `$USER` in shell snippets and prose (never `/home/<name>`).
- Generic phrasing: "your local darktable checkout", "the current user", ...
- Upstream URLs rather than local checkouts where possible.

## Install mechanism: symlink, no copies

`~/.pi/agent/skills` is a **symlink to this repo**, so this repo *is* the
installed skills directory. Editing a skill here takes effect for new Pi
sessions immediately; a running session needs `/reload` (or restart).

Consequences:

- There is **no copy step and no de-sanitization step** — do not copy skill
  files into `~/.pi/agent/skills/` and do not create per-machine variants.
- Pi's skill discovery skips dot-entries (`.git`, `.env`, `.gitignore`, ...)
  and follows symlinked directories, so repo metadata is invisible to it.
- Root `README.md` / `AGENTS.md` carry no skill frontmatter, so discovery
  ignores them.

## Hard rules

1. **Edit only in this repo.** It is live via the symlink; edits elsewhere
   would drift and be lost.
2. **Keep skills machine-agnostic.** Never commit a username, absolute home
   path, hostname, or token. Before committing, check:
   ```bash
   grep -rn "$USER" . --exclude-dir=.git
   grep -rnE '/home/|/Users/' . --exclude-dir=.git
   ```
3. **Truly machine-specific values go in an untracked `.env`.** If a skill
   genuinely needs a value that cannot be generalized (e.g. a private server
   URL), keep it out of tracked files: put it in `.env` (gitignored; never
   scanned by Pi) and reference it generically from the skill (e.g. "see
   `.env` in the skills repo"). Placeholders like `<user>` are a last resort —
   the goal is zero per-machine edits.
4. **One directory per skill** (`SKILL.md` plus optional scripts/READMEs).
   Keep them real directories here; do not nest symlinks inside the repo.

## Workflow

```bash
$EDITOR <skill>/SKILL.md          # edit (machine-agnostic)
grep -rn "$USER" . --exclude-dir=.git   # leak check
git add <skill> && git commit -m "<skill>: <what changed>"
# live immediately; /reload in a running Pi session to pick it up
```

## Layout

- `darktable/` — raw photo development pipeline (includes a sanitized example XMP)
- `firefox-testing/` — automated web testing via Marionette/Selenium
- `gh/` — GitHub CLI usage
- `llama-local-classify/` — local classifier tasks via codemode `models.classify()`
- `meld-compare/` — visual file comparison with Meld
- `tauri-event-capture/` — DOM/IPC event capture from a running Tauri/React app