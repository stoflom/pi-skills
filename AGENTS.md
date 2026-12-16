# AGENTS.md — pi-skills

Instructions for coding agents working in this repository.

## What this repo is

This repo holds the **canonical, sanitized sources** of the Pi skills that are
installed on this machine.

- **Sanitized** means generic and shareable: no usernames, home/absolute paths,
  hostnames, tokens, real repo/org names, or personal metadata. Machine-specific
  values are written as placeholders: `<user>`, `<skill directory>`, `<repo>`, ...
- The **installed copies** live in `~/.pi/agent/skills/<name>/`. They are
  machine-specific (de-sanitized) and are what Pi actually loads. They are
  **plain copies, not symlinks** — edits to one side do not propagate.

## Hard rules

1. **Edit only in this repo.** Never edit files under `~/.pi/agent/skills/`
   directly. The installed copies are derived artifacts; edits there drift from
   the source and get overwritten on the next sync.
2. **Keep the repo sanitized.** Before committing, check that no personal
   identifiers leaked in, e.g.:
   ```bash
   grep -rn "$USER" . ; grep -rn "/home/" . --include='*.md'
   ```
   Use placeholders (`<user>`, ...) where the machine-specific value would go.
3. **Syncing = copy + de-sanitize.** After changing a skill in the repo:
   1. Copy the changed files to `~/.pi/agent/skills/<name>/` (mirror the
      directory structure 1:1).
   2. De-sanitize the installed copy: replace placeholders with this machine's
      real values (`<user>` → the actual username, etc.). If a skill contains no
      placeholders, de-sanitizing is a no-op — just a plain copy.
4. **Verify the sync:**
   ```bash
   diff -qr ~/Workspace/pi-skills/<name> ~/.pi/agent/skills/<name>
   ```
   The only differences should be the intentional de-sanitized substitutions.
5. **Reload:** in a running Pi session, `/reload` (or restart) for Pi to pick up
   the changed skill.

## Workflow

```bash
# 1. edit in the repo (sanitized, placeholders intact)
$EDITOR <skill>/SKILL.md

# 2. commit
git add <skill> && git commit -m "<skill>: <what changed>"

# 3. copy to the installed location and de-sanitize there
cp -r <skill>/ ~/.pi/agent/skills/<skill>/
# then replace placeholders in the installed copy, e.g.:
#   sed -i "s|<user>|$USER|g" ~/.pi/agent/skills/<skill>/SKILL.md

# 4. verify: diff should show only de-sanitized substitutions
diff -qr <skill> ~/.pi/agent/skills/<skill>
```

## Layout

One directory per skill, each with a `SKILL.md` (plus optional scripts/READMEs):

- `darktable/` — raw photo development pipeline (includes a sanitized example XMP)
- `firefox-testing/` — automated web testing via Marionette/Selenium
- `gh/` — GitHub CLI usage
- `llama-local-classify/` — local classifier tasks via codemode `models.classify()`
- `meld-compare/` — visual file comparison with Meld