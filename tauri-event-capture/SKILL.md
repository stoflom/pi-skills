---
name: tauri-event-capture
description: "Capture DOM input events, state mutations and IPC calls from a running Tauri/React app to diagnose click-misfire, race and cache-poisoning bugs that code review and JS .click() repros cannot reproduce. Use when a UI symptom is intermittent, speed-dependent, or looks like the wrong action fired; when instrumentation of a running app is needed; or when deciding whether a misfire is a handler bug, click retargeting, or a rendering/cache desync."
---

# Tauri event capture

Observation-only instrumentation of a running Tauri/React app: log what the
user did, what the DOM/state did next, and what the backend was asked to do —
then prove which layer diverged. Learned the hard way on whot #492 (a
"wrong action" that was actually a poisoned preview cache; the bar state was
correct the whole time).

## When to use

- Symptom is intermittent or only at human click speeds (fast consecutive
  clicks, mode switches). JS `.click()` is instant and **cannot** reproduce
  human-speed races — use real WebDriver clicks or the human.
- Code review says the wiring is correct, yet the symptom persists.
- The symptom could be (a) wrong handler fired, (b) click retargeting after
  a mid-click re-render, or (c) right action, wrong rendering (cache desync).
  Capture distinguishes these; guessing does not.

## Principles (in order)

1. **Observation only.** Inject a capture module that listens and beacons;
   never edit app logic to "see". If the symptom changes when capture is
   attached, capture is suspect.
2. **Capture both sides of every action.** Input events (pointerdown/up,
   click, with coordinates + `document.elementFromPoint` hit target) AND
   state mutations (MutationObserver on the relevant container, each entry
   carrying a `STATE_SUMMARY` of the discriminating fields) AND backend
   calls (IPC wrapper — best-effort, see pitfalls).
3. **Design a discriminator before capturing.** Pick a state field that
   separates "wrong action fired" from "right action, wrong rendering"
   (e.g. a position counter vs. a rotation tooltip). Pair each click with
   the next mutation and compare before/after.
4. **Ground truth independently.** Read-only DB query / server log — never
   trust the UI alone. A bar that says image B while pixels show image A is
   a rendering desync, not a state bug.
5. **Preserve sessions.** Copy the log to `sessionN.log` before clearing;
   every line carries wall-clock + monotonic timestamps. Note HMR reloads
   in the timeline — a fresh reload resets in-memory caches and can make a
   bug "disappear" spuriously.
6. **Cleanup is part of the task.** Remove the capture module and its
   wiring, revert any CSP change, kill the beacon server, re-run
   `tsc --noEmit` + tests. Leave no debug files in the repo tree (scratch/
   is fine if gitignored).

## Setup

1. Start the beacon server (`beacon_server.py` template; port 8125,
   truncates the log on start, CORS-enabled POST `/log` → 204).
   Verify with `curl -X POST -d TEST http://127.0.0.1:8125/log`.
2. Relax CSP temporarily: add the beacon origin to `connect-src` in
   `tauri.conf.json` (restart required — expect the app to go dark once).
3. Import the capture module from `main.tsx` (`startCapture()`), with a
   visible "active" indicator (e.g. a corner badge) so the user can confirm
   it is live. Use the `capture_template.ts` skeleton: **install the
   MutationObserver and the "active" beacon BEFORE wrapping invoke** — a
   throw in the wrapper must never skip them.
4. Rebuild (`npm run build` / `tsc --noEmit`); confirm with a scripted
   WebDriver run against the gui-mock harness first, then the real app.

## Pitfalls (all hit in practice)

- **`__TAURI_INTERNALS__` may be frozen/non-writable in the real app.**
  Assignment throws in strict-mode ES modules. Try direct assignment,
  fall back to a `Proxy` over the window property, and beacon which path
  worked (`IPC-wrap ok (direct|proxy)`) or the failure reason. Harness
  mocks are plain writable objects, so this only shows in the real app.
  If the log has events but no IPC lines, the wrapper never attached.
- **Silent log ≠ idle app.** If the log goes quiet while the app still
  responds, instrumentation died. Verify the server with a curl POST and
  check for the "active" beacon first.
- **Encode/preview work can finish in <30 ms** — faster than an
  effect-phase state update re-rendering. Never assume React flush order;
  instrument the actual completion (live flag, cache key, source id).
- **Click retargeting:** the browser dispatches `click` on the common
  ancestor of the pointerdown/pointerup targets when the DOM re-renders
  mid-click. Log both targets plus any intervening mutation to prove or
  disprove it; buttons only ~7 px apart are a red flag.
- **Rapid-click state corruption:** if the bug "appears after a burst,
  then happens all the time", suspect accumulated in-memory state
  (cache/LRU), not a per-click race. Restart resets it — consistent with
  cache poisoning.

## Analysis recipes

- **Retarget scan:** pair each `pointerdown` with the next `click`; flag
  target mismatches.
- **Click→mutation pairing:** for each button click, take the next
  mutation entry; did the counter change (step fired) or only the tooltip
  (rotation fired)? Mismatched target + changed counter = retargeting;
  matching target + correct state = rendering desync.
- **Cache/preview trace:** log every cache write with `(key, source
  identity, live flag)` and every hit. A hit serving a URL encoded from a
  different source id is the poison, timestamped.
- **Stale-base window:** log `(id, base owner id)` at every effect run.
  `id != base.owner` at effect start is the window; whether the encode
  completed before cleanup is what the `live` flag at completion tells.

## Cleanup checklist

- [ ] `rm` capture module; remove import/call from `main.tsx`
- [ ] `git checkout -- tauri.conf.json` (CSP back to `'self' ipc: http://ipc.localhost`)
- [ ] Kill beacon server; keep session logs in gitignored `scratch/`
- [ ] `tsc --noEmit`, full test suite, build — all green before commit
