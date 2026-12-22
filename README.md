# pi-skills

Custom Pi coding agent skills.

## Layout

`~/.pi/agent/skills` is a **symlink to this repo**, so this repo *is* the
installed skills directory: edit here and Pi picks it up (`/reload` or restart
for a running session). All skills are machine-agnostic — `~`/`$HOME`/`$USER`,
no usernames or absolute home paths; truly machine-specific values go in an
untracked `.env`. See [AGENTS.md](AGENTS.md) for the full rules.

## Skills

| Skill | Description |
|-------|-------------|
| [firefox-testing](firefox-testing/) | Automated web testing using Firefox and the Marionette protocol via Selenium and GeckoDriver. |
| [meld-compare](meld-compare/) | Visual file comparison using the Meld GUI tool. |
| [darktable](darktable/) | Develop raw images headlessly via darktable-mcp (MCP tools) or `darktable-cli`: standard 7-step pipeline, XMP sidecar auto-import, masked AI sharpening, tonal stats, and export. Includes a **sanitized** example XMP file (personal metadata removed). Requires the `pi-mcp-extension` and a `darktable-mcp` server — see [darktable/README.md](darktable/README.md). |
| [llama-local-classify](llama-local-classify/) | Run simple classification and triage tasks with the local llama.cpp router models through codemode's `models.classify()`. Live-roster snapshot included — re-check `/models` at runtime. |
| [gh](gh/) | Use the GitHub CLI (`gh`) to manage issues, PRs, repos, releases, labels, and Actions — with correct flags, JSON output, and common gotchas. |
| [tauri-event-capture](tauri-event-capture/) | Capture DOM input events, state mutations and IPC calls from a running Tauri/React app to diagnose click-misfire, race and cache-poisoning bugs that code review and JS `.click()` repros cannot reproduce. |
