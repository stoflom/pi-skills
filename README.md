# pi-skills

Custom Pi coding agent skills.

## Layout

This repo holds the **generic, canonical sources** of the installed skills
(sanitized — no usernames/paths/tokens; see [AGENTS.md](AGENTS.md) for the
edit → copy → de-sanitize workflow).
The installed copies live in `~/.pi/agent/skills/<name>/` and are the
machine-specific versions Pi actually loads (real paths, machine config).
When changing a skill:

1. Edit here (keeping placeholders — `<user>`, `<skill directory>`, ... — where the
   machine-specific value would go).
2. Copy the changed files into `~/.pi/agent/skills/<name>/`.
3. In a running Pi session, `/reload` (or restart) for the new skill to load.

The installed copies are not symlinks; keep the two in sync by hand (or with
a sync script — the check is simply `diff -qr`).

## Skills

| Skill | Description |
|-------|-------------|
| [firefox-testing](firefox-testing/) | Automated web testing using Firefox and the Marionette protocol via Selenium and GeckoDriver. |
| [meld-compare](meld-compare/) | Visual file comparison using the Meld GUI tool. |
| [darktable](darktable/) | Develop raw images headlessly via darktable-mcp (MCP tools) or `darktable-cli`: standard 7-step pipeline, XMP sidecar auto-import, masked AI sharpening, tonal stats, and export. Includes a **sanitized** example XMP file (personal metadata removed). Requires the `pi-mcp-extension` and a `darktable-mcp` server — see [darktable/README.md](darktable/README.md). |
| [llama-local-classify](llama-local-classify/) | Run simple classification and triage tasks with the local llama.cpp router models through codemode's `models.classify()`. Live-roster snapshot included — re-check `/models` at runtime. |
| [gh](gh/) | Use the GitHub CLI (`gh`) to manage issues, PRs, repos, releases, labels, and Actions — with correct flags, JSON output, and common gotchas. |
