---
name: llama-local-classify
description: Run simple classification and triage tasks with the local llama.cpp router models through codemode's models.classify(). Use when a script needs a free local classifier (bool/choice/score questions over JSON state), when asked to use a local model for a quick task, or when the router's model roster or health needs checking.
---

# Local llama.cpp classifiers via codemode

The local llama.cpp server runs in **router mode** at `http://127.0.0.1:8080`.
Registered chat models double as classifiers; unloaded models load on first
request.

```bash
curl -s -m 3 http://127.0.0.1:8080/health   # expect {"status":"ok"}
curl -s http://127.0.0.1:8080/models        # registered models + status
```

## Use in a codemode script

Every registered chat model is also a classifier: provider `llama.cpp`,
same ID, api `llama-cpp-classify`. Discover the live roster at runtime —
it is the source of truth, not this file:

```js
const available = await models.getAvailableOfType("classifier");
// keep entries with provider === "llama.cpp"
```

Template:

```js
// @options: {"timeout_ms": 120000}
const m = await models.getModelOfType("classifier", "llama.cpp", "<id>");
const r = await models.classify(m, {
  state: { /* the JSON data to judge */ },
  questions: {
    ok: { type: "bool", instructions: "...", criteria: { true: "...", false: "..." } },
    kind: { type: "choice", instructions: "...", criteria: { label: "meaning", ... } },
    score: { type: "score", instructions: "...", criteria: ["low", ..., "high"] },
  },
});
if (r.stopReason !== "stop") return r.errorMessage;
return r.answers;
```

`classify()` does **not** throw on provider errors — always check
`stopReason` / `errorMessage`. Answers: choice → `choice` + `probabilities`
+ `confidence`; score → expected `score` (0-based) + `confidence`;
bool → `probability` of true.

## Which model to pick

Live roster as of writing (re-check `/models` — this is a snapshot, not a contract):

| ID | Repo | Input (classifier) | Status | Use for |
|---|---|---|---|---|
| `Inkling2m` | unsloth/Inkling-2-Mini-GGUF (UD-Q4_K_XL) | text | **loaded** | **Default** — already resident; the session's main chat model |
| `swift15` | ukisai/Swift-1.5-Qwen3.8-27B-GSQ-RCO-GGUF (IQ3_S) | text | unloaded | Alternative high tier; first call pays load time |
| `qwen38` | unsloth/Qwen3.8-27B-GGUF (UD-Q4_K_XL) | text | unloaded | Harder judgment calls; alternative high tier |
| `LightOn` | staghado/LightOnOCR-2-1B-Q8_0-GGUF | text | unloaded | Small (1B) OCR/vision-flavoured option for simple text-only triage |

When unsure, `Inkling2m` first (already resident, no load time); escalate
only if confidence is low. All classifier inputs are text-only — even though
the router reports an `mmproj` sidecar for some models, `classify()`'s
`images` parameter only accepts models whose `input` includes `image`,
which these do not (verified via `getAvailableOfType("classifier")`).

## Gotchas

- **First call pays the model-load time** — unloaded models (`swift15`,
  `qwen38`, `LightOn`) pay a real load on first use. `Inkling2m` is already
  loaded. Set a generous `timeout_ms` on first use.
- **Chat models cannot be called from codemode scripts** — only
  `classify()` and `generateImages()` run models. "Do a quick task with the
  local model" means framing it as typed questions over JSON state.
- Questions run **sequentially**, sharing a cached prompt prefix; the state
  is included twice, so budget twice its size in context.
- **Keep `instructions` outside `state`.** Small models may follow
  instructions embedded in the state; state must be data.
- Raw label probabilities are usually overconfident; the per-request
  `temperature` option (>1) softens them.
- Hybrid/MoE models in the roster can't rewind a partially cached prompt
  reliably — if each question reprocesses the whole state, the router may
  need `--ctx-checkpoints 32 --checkpoint-min-step 0`.
- Classifier usage is added to the codemode tool result and counts toward
  session cost reporting (local models: no API cost).

Full reference: pi docs `llama-cpp.md` (§ Classification), `models.md`
(§ Use classifier models), `codemode.md` (§ Classify).
