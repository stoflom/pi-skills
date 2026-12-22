// Capture skeleton for tauri-event-capture — copy into src/ (e.g.
// src/captureDebug.ts), fill in the marked placeholders, import once
// from main.tsx, and DELETE after diagnosis. Observation only:
// this module never calls app handlers or mutates app state.
//
// Order matters: the MutationObserver + "active" beacon install FIRST,
// so a failure in the IPC wrap can never skip them.

const LOG_URL = "http://127.0.0.1:8125/log";
// PLACEHOLDER: the container whose mutations carry the discriminating
// state (e.g. ".full-image-bar").
const ROOT_SELECTOR = ".full-image-bar";
// PLACEHOLDER: one-line state summary for every event/mutation entry,
// e.g. `pos=2/2 path=…/file.PEF rot=180` — fields that distinguish
// "wrong action fired" from "right action, wrong rendering".
const stateSummary = (): string => "TODO";

let overlay: HTMLDivElement | null = null;
let eventCount = 0;

function now(): string {
  return `t=${performance.now().toFixed(1)}`;
}

export function beacon(line: string): void {
  eventCount += 1;
  try {
    if (overlay) overlay.textContent = `DBG · ${eventCount} · ${line.slice(0, 60)}`;
  } catch { /* cosmetic */ }
  try {
    if (!navigator.sendBeacon(LOG_URL, line)) {
      void fetch(LOG_URL, { method: "POST", body: line, keepalive: true }).catch(() => {});
    }
  } catch { /* the log must never break the app */ }
}

function desc(el: Element | null): string {
  if (!el) return "null";
  const tag = el.tagName.toLowerCase();
  const title = el.getAttribute("title") ?? "";
  const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 24);
  const cls = (el.getAttribute("class") ?? "").slice(0, 30);
  return `${tag}[t="${title}"]{${text}}.${cls}`;
}

function hitAt(x: number, y: number): string {
  return desc(document.elementFromPoint(x, y));
}

export function startCapture(): void {
  // visible "active" indicator (bottom-left, non-interactive)
  try {
    overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;left:8px;bottom:8px;z-index:9999;background:#063;color:#cfc;" +
      "font:11px monospace;padding:4px 8px;border-radius:4px;pointer-events:none";
    overlay.textContent = "DBG · capture active";
    document.body.appendChild(overlay);
  } catch { /* cosmetic */ }

  // 1) input events — pointerdown/pointerup/click with coordinates
  //    and hit-test target (retargeting shows as down != click target)
  for (const type of ["pointerdown", "pointerup", "mousedown", "mouseup", "click"]) {
    window.addEventListener(type, (e: Event) => {
      const ev = e as MouseEvent;
      const t = ev.target as Element | null;
      if (!t?.closest?.(ROOT_SELECTOR)) return;
      beacon(`${now()} EVT ${type} tgt=${desc(t)} at=${ev.clientX},${ev.clientY} hit=${hitAt(ev.clientX, ev.clientY)} ${stateSummary()}`);
    }, true);
  }

  // 2) state mutations inside the root container
  const mo = new MutationObserver((records) => {
    for (const rec of records) {
      if (rec.type !== "attributes" && rec.type !== "childList") continue;
      beacon(`${now()} BAR-MUT ${rec.type} on=${desc(rec.target as Element)} ${stateSummary()}`);
    }
  });
  const attach = () => {
    const root = document.querySelector(ROOT_SELECTOR);
    if (root) mo.observe(root, { attributes: true, childList: true, subtree: true, characterData: true });
  };
  attach();
  const watch = new MutationObserver(attach);
  watch.observe(document.documentElement, { childList: true, subtree: true });

  beacon(`${now()} DBG active (capture loaded)`);

  // 3) IPC wrap — BEST EFFORT, after everything else. Real Tauri may
  //    have __TAURI_INTERNALS__ frozen: try direct, fall back to Proxy,
  //    beacon which path worked or the failure reason.
  const attachInvoke = (): boolean => {
    const w = window as unknown as Record<string, any>;
    const internals = w.__TAURI_INTERNALS__;
    if (!internals || typeof internals.invoke !== "function") return false;
    const orig = internals.invoke.bind(internals);
    const wrapped = async (cmd: string, args?: unknown) => {
      beacon(`${now()} IPC ${cmd} args=${JSON.stringify(args ?? {}).slice(0, 120)}`);
      try {
        const r = await orig(cmd, args);
        beacon(`${now()} IPC-OK ${cmd}`);
        return r;
      } catch (err) {
        beacon(`${now()} IPC-ERR ${cmd} ${String(err).slice(0, 80)}`);
        throw err;
      }
    };
    try {
      internals.invoke = wrapped;
      beacon(`${now()} IPC-wrap ok (direct)`);
      return true;
    } catch { /* frozen — try the Proxy */ }
    try {
      w.__TAURI_INTERNALS__ = new Proxy(internals, {
        get: (t, k, r) => (k === "invoke" ? wrapped : Reflect.get(t, k, r)),
      });
      beacon(`${now()} IPC-wrap ok (proxy)`);
      return true;
    } catch (e) {
      beacon(`${now()} IPC-wrap FAILED ${String(e).slice(0, 80)}`);
      return false;
    }
  };
  if (!attachInvoke()) {
    let tries = 0;
    const retry = window.setInterval(() => {
      try {
        if (attachInvoke() || ++tries > 50) window.clearInterval(retry);
      } catch { /* keep retrying */ }
    }, 100);
  }
}
