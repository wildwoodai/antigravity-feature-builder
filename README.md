# Antigravity Feature Builder (`/feature-builder`)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0%20(Node.js%20ESM)-brightgreen.svg)](#installation--usage)
[![Google Antigravity Skill](https://img.shields.io/badge/Google%20Antigravity-%2Ffeature--builder-blueviolet.svg)](#installation--usage)
[![Companion GUI](https://img.shields.io/badge/Companion%20GUI-Builder%20Suite-orange.svg)](https://github.com/wildwoodai/Builder-Suite-for-Google-Antigravity)

> **A standalone, headless `/feature-builder` skill for Google Antigravity that turns every prompt into a scored 6-gate Project-Manager acceptance contract — with optional Phase 0 Grill Me+ design-tree refinement, mechanical anti-fake-evidence runtime gates, live PM task checklists, and a deterministic Layer 2 SAST/SCA security pre-check.**

Want the interactive **Wildwood v2027.4** visual workspace with clickable refinement cards, Kanban/table task boards, live Before/After screenshot diffs, and all 4 integrated stages (**1. Feature Builder**, **2. Optimizer**, **3. Error Checker**, and **4. Security Audit**)? Check out the companion GUI plugin: **[Builder Suite for Google Antigravity](https://github.com/wildwoodai/Builder-Suite-for-Google-Antigravity)**.

---

## Why Feature Builder Exists

Even frontier coding agents exhibit predictable, recurring **task-adherence failure modes** on real engineering tasks:

1. **Silent Requirement Drops:** In a 5-clause request, the agent nails the 2 largest items and quietly forgets clause #4 (*"also keep exit code 2 on invalid flags"* or *"don't collapse the sidebar when maximizing"*).
2. **Static Self-Grading ("Looks Good in the Diff"):** The agent reads the CSS/TypeScript diff, sees `npm run build` or mocked unit tests pass, and declares *"Verified — works cleanly!"* without ever running the actual software.
3. **Assumption Drift on Underspecified Prompts:** Instead of resolving high-leverage architectural or UX ambiguities upfront, the agent guesses silently — triggering cascading rework three turns later.
4. **"Looks Very Similar" No-Op Changes:** A CSS rule is overridden by specificity, a stale dev server or un-rebuilt desktop binary is inspected, or a layout tweak shifts nothing on screen — yet looks completely plausible in source code.
5. **Collateral UI / Output Drift & Silent Regressions:** Fixing one toolbar breaks narrow-viewport wrapping, breaks keyboard shortcuts, or subtly mutates an unrelated JSON/CLI output schema.
6. **Preventable Security Footguns:** A hurried feature introduces a hardcoded token, `shell: true` command injection, `eval()`, `javascript:` URI, `process.env` dump, or an unguarded path-prefix check.

**Antigravity Feature Builder** eliminates these failure modes mechanically — using **zero external npm packages**, two self-contained Node.js ESM scripts, and a battle-tested Project-Manager verification workflow that works across any stack.

---

## How It Works

```mermaid
flowchart TD
    Start["User invokes /feature-builder with task request"] --> PreScan["Codebase-First Pre-Scan (cite file:line)"]
    PreScan --> ModeChoice{"Phase 0: Grill Me+ Refinement?"}

    ModeChoice -->|"Quick (3-5 Qs) or Deep Grill"| DesignTree["Walk dependency-ordered branches 1 question/turn"]
    DesignTree --> SpecReady["Compile Refined Task Spec (Goal, Decisions, Edge Cases, Non-Goals, Protected Areas, REQ-01..N)"]
    SpecReady --> SpecApprove["User approves Spec -> Seed REQ-01..N & Auto-Clear Gate G2"]
    SpecApprove --> Phase1

    ModeChoice -->|"Skip & Start Building"| Phase1["Phase 1: Run Live Software & Capture Pre-Change Baseline (Gate G1)"]
    Phase1 --> Phase2["Phase 2: Register Atomic Benchmark Contract REQ-01..REQ-N (Gate G3)"]
    Phase2 --> GateCheck{"Gate G2 Alignment Already Approved?"}

    GateCheck -->|"No (Phase 0 skipped)"| Phase3["Phase 3: Resolve Ambiguity / UI-API Options / Feature Impacts (Gate G2)"]
    GateCheck -->|"Yes (Phase 0 approved)"| Phase4
    Phase3 --> Phase4["Phase 4: Implement + Live PM Checklist (update-req IN_PROGRESS + touchedFiles)"]

    Phase4 --> Phase5["Phase 5: Rebuild/Restart & Verify Every REQ-XX Live (Gate G4)"]
    Phase5 --> Validator{"2-Layer Anti-Fake-Evidence Validator + All REQ PASS?"}
    Validator -->|"FAIL / PARTIAL / Static Excuse Rejected"| FixLoop["Diagnose Root Cause -> Fix -> Rebuild -> Fresh Round AFTER Proof"]
    FixLoop --> Phase5

    Validator -->|"100% REQ PASS"| Phase6Drift["Phase 6a: UI/Output Drift (Gate G5) & Feature Regression Audits (Gate G6)"]
    Phase6Drift --> Phase6Sec["Phase 6b: Layer 2 Deterministic SAST/Secret/SCA Scan (sast-sca-scan.mjs)"]
    Phase6Sec --> SecClean{"Critical/High Findings == 0?"}
    SecClean -->|"Findings Detected (Exit 2)"| FixLoop
    SecClean -->|"Clean (Exit 0)"| HardGate["Phase 6c: Hard 6-Gate Sign-Off (adherence-ledger.mjs gate --markdown)"]
    HardGate --> LockLearn["Deliver PM Sign-Off Table + Lock & Learn Permanent Guardrail"]
```

### Step-by-Step Lifecycle

| Phase | Purpose | Mechanical Enforcement |
|---|---|---|
| **Phase 0 · Grill Me+ (Optional)** | Codebase-first pre-scan (`file:line`), then **Quick (3–5 Qs)**, **Deep Grill**, or **Skip**. Walks dependency-ordered branches one question at a time (`2–4` options + `(Recommended)` + *"Why this matters"*), honors immediate early stop, and compiles a **Refined Task Spec** with explicit Non-Goals and Protected Areas. | Approving the spec seeds `REQ-01..REQ-N` and auto-clears Gate `G2` (`set-alignment --status approved`) so Phase 3 never re-interviews you. |
| **Phase 1 · Pre-Change Baseline (`G1`)** | Runs the live software **before any edits**, capturing real BEFORE screenshots (GUI) or exact BEFORE stdout/HTTP/exit-code contracts (Backend/CLI) plus Protected Areas. | `baseline` validates on-disk image files (non-zero bytes + real PNG/JPEG/WebP/GIF magic bytes). |
| **Phase 2 · Atomic Contract (`G3`)** | Breaks every clause of the request into atomic `REQ-01..REQ-N` items with verbatim quote, objective pass criteria, live verify method, priority, category, and `--touched-files`. | Gate `G3` blocks completion if zero requirements exist. |
| **Phase 3 · Alignment Gate (`G2`)** | Auto-cleared if Phase 0 was approved. Otherwise checks ambiguity, unspecified UI/API choices, and impacts on existing features before editing code. | `record-check --status PASS` mechanically refuses to pass while alignment is `unset` or `pending-user`. |
| **Phase 4 · Implementation + Live PM Checklist** | Marks each requirement `IN_PROGRESS` right before editing (`update-req --touched-files ...`) and streams compact live PM checklist updates in chat & terminal. Supports parallel `/swarm` implementation on disjoint files (`workspace: "share"`, strict `Model: "inherit"`, zero autonomous commits). | `update-req` mechanically blocks direct `PASS` transitions. |
| **Phase 5 · Looping PM Runtime Verification (`G4`)** | Rebuilds/restarts the real software, exercises every `REQ-XX` live across real states/viewports/edge cases, compares BEFORE vs fresh round-numbered AFTER proof, and loops **Fix → Rebuild → Re-Capture → Re-Verify** until 100% PASS. | **2-Layer Anti-Fake-Evidence Validator** rejects static code reading, diffs, linters, typechecks, build-only claims, unit-test mocks, and vague filler. |
| **Phase 6 · Drift (`G5`), Regressions (`G6`), SAST/SCA & Lock & Learn** | Verifies zero unintended UI/output drift (`G5`), zero broken baseline features (`G6`), zero critical/high security findings (`sast-sca-scan.mjs`), generates the signed-off Markdown report (`gate --markdown`), and locks lessons into permanent tests or `AGENTS.md`. | `gate` exits `0` **only** when all 6 gates (`G1–G6`) pass with `0` blockers; `sast-sca-scan.mjs` exits `2` on any critical/high finding. |

---

### The 6 Mechanical Gates (`G1–G6`)

| Gate | Name | What `adherence-ledger.mjs gate` Enforces |
|---|---|---|
| **`G1`** | **Baseline Documented** | Pre-change UI/output state and working baseline features are recorded, and every referenced BEFORE screenshot exists on disk as a valid non-empty image. |
| **`G2`** | **Alignment Resolved** | Alignment status is explicitly `clear` or `approved` (auto-approved via Phase 0 Refined Spec or confirmed in Phase 3). |
| **`G3`** | **Requirements Defined** | At least one atomic requirement (`REQ-01..REQ-N`) with verbatim quote, criteria, and live verification method is registered. |
| **`G4`** | **100% Runtime PASS** | Every requirement is `PASS` via `record-check`, passes the 2-layer anti-fake-evidence validator, and has valid BEFORE/AFTER image files whenever screenshots are attached. |
| **`G5`** | **Zero UI / Output Drift** | At least one `ui-drift` regression audit is `PASS` with concrete live runtime evidence (no unrequested visual shifts or CLI/JSON contract drift). |
| **`G6`** | **Zero Feature Regressions** | At least one `feature` regression audit is `PASS` with concrete live runtime evidence confirming existing baseline features still work. |

---

### Anti-Fake-Evidence 2-Layer Validator

`scripts/adherence-ledger.mjs` refuses to let an agent "talk its way" to `PASS`:

- **Layer 1a — Hard Disqualifiers:** Immediately rejects explicit non-runtime admissions and speculation (*"without running"*, *"code inspection confirms"*, *"verified by reading file.ts"*, *"should work"*, *"in theory"*).
- **Layer 1b — Vague Filler Rejection:** Rejects content-free claims (*"Looks good"*, *"Everything is fixed and working"*, *"All tests pass"*).
- **Layer 1c — Clause-Level Taint Analysis:** Splits compound evidence into clauses so static code reading, `git diff`, linters/typecheckers (`tsc --noEmit`, `eslint`, `ruff`, `node -c`, `py_compile`), build commands (`npm run build`, `cargo build`, `xcodebuild`), edit summaries (*"Updated CSS"*), and mocked unit test runners (`jest`, `vitest`, `pytest`, `go test`, `cargo test`) **never** pass as runtime proof — even when disguised next to incidental buzzwords or a bare filename like `"see screenshot.png"`.
- **Layer 2 — Positive Live Proof + Binary Image Magic-Byte Verification:** Requires concrete live execution, interactive user actions (`clicked`, `typed`, `resized`, `sent POST`), live HTTP/CLI output, live before-vs-after visual comparison, or verified on-disk images whose actual file headers match real **PNG, JPEG, WebP, or GIF** magic bytes (0-byte files and renamed `.txt` files are rejected).

---

### Layer 2 Deterministic SAST / Secret / SCA Pre-Check (`sast-sca-scan.mjs`)

Before final gate sign-off, Feature Builder runs a **zero-LLM-cost, read-only, symlink-safe** scanner over touched files:

- **Critical Secret Detection (with Automatic Redaction):** Private key blocks, AWS Access Keys (`AKIA...`), GitHub PATs (`ghp_`, `github_pat_`), Anthropic keys, Stripe live keys, Slack tokens — redacting matched values in output snippets and ignoring documented placeholders (`YOUR_...`, `EXAMPLE`).
- **High-Risk SAST Patterns:** Windows `cmd /c start` shell injection, Node `spawn`/`execFile` with `shell: true`, Python `subprocess(..., shell=True)` and `os.system()`, unvalidated `href="javascript:..."` XSS, dynamic `eval()`, and `process.env` secret dumps.
- **Medium Hygiene Advisories (Non-Blocking):** Flags unguarded `pathVar.startsWith(rootDir)` calls missing a `path.sep` boundary (recommending `path.relative()` canonical containment).
- **Symlink-Safe Canonical Containment:** Refuses to read symlinks resolving outside `--project` root.
- **Optional Read-Only SCA (`--sca`):** Runs `npm audit --omit=dev --json` across discovered `package-lock.json` files (gracefully skipping when offline or when no lockfile exists).

---

## Live Project-Manager Task Checklist

### Terminal CLI View (`adherence-ledger.mjs status`)

```text
Task:      Billing Export & Filter Bar Polish
Target:    Web App · Reports Page & CSV Export API
Phase:     4/6 | Gates: 3/6 | Baseline: DOCUMENTED | Alignment: approved
Progress:  1 Completed | 1 Working Now | 2 Upcoming (25%)

PM Task Checklist:
+-----+--------+-------------+----------+-----------+-----+----------------------------------------+
| St  | ID     | Status      | Priority | Category  | Rnd | Task                                   |
+-----+--------+-------------+----------+-----------+-----+----------------------------------------+
| [✓] | REQ-01 | PASS        | high     | Layout    | R1  | Single-row aligned filter toolbar      |
| [◐] | REQ-02 | IN_PROGRESS | high     | Layout    | R0  | Preserve sidebar when window maximizes |
| [ ] | REQ-03 | PENDING     | critical | API / CLI | R0  | CSV export includes UTC ISO timestamps |
| [ ] | REQ-04 | PENDING     | medium   | UX        | R0  | Empty filter exports headers-only CSV  |
+-----+--------+-------------+----------+-----------+-----+----------------------------------------+

Regressions: 0 ui-drift, 0 feature
Open Blockers (5):
  * G4 [REQ-02]: Status is IN_PROGRESS (must be PASS). ...
```

Status icons at a glance: **`[✓]`** Completed (`PASS`) · **`[◐]`** Working Now (`IN_PROGRESS` / `IN_REVIEW`) · **`[ ]`** Upcoming (`PENDING`) · **`[!]`** Needs Fix (`FAIL` / `PARTIAL`).

### Live Chat Checklist View

During implementation and verification, the agent mirrors concise live progress directly in chat:

```markdown
**Feature Builder Progress:** `1 Completed | 1 Working Now | 2 Upcoming`
- ✅ `REQ-01` — Single-row aligned filter toolbar *(PASS · Round 1)*
- 🔄 `REQ-02` — Preserve sidebar when window maximizes *(Working Now)*
- ⬜ `REQ-03` — CSV export includes UTC ISO timestamps *(Upcoming)*
- ⬜ `REQ-04` — Empty filter exports headers-only CSV *(Upcoming)*
```

---

## Supported Platforms

| Platform / App Type | Baseline & Live Runtime Proof Strategy |
|---|---|
| **Web Apps, SPAs & PWAs** *(React, Next.js, Vue, Svelte, Astro, vanilla)* | Live dev/preview server, desktop (`1440×900`) & narrow/mobile (`900×900`, `390×844`) BEFORE/AFTER PNGs, computed `getBoundingClientRect()` / overflow checks, real clicks/keyboard/reload flows, `0` console/network errors. |
| **macOS Desktop** *(AppKit, SwiftUI, Uno, Avalonia, Electron, Tauri)* | Freshly built `.app`/binary verification, `screencapture -l <CGWindowID>` across windowed/compact/maximized states, tab/sheet switching, `Cmd+Q` relaunch persistence. |
| **Windows Desktop** *(WinUI 3, WPF, WinForms, Win32, Electron, Tauri)* | Fresh binary check, live window capture at **100% and 150%/200% DPI**, windowed/maximized/full-screen, focus & shortcut retention. |
| **Linux Desktop** *(GTK, Qt, Electron, Tauri, Avalonia, Rust)* | Fresh binary under X11/Wayland/Xvfb, `grim`/`import`/Playwright captures, theme & `$XDG_CONFIG_HOME` persistence checks. |
| **iOS & Mobile** *(SwiftUI, UIKit, React Native, Expo, Flutter)* | Explicit `simctl` UDID / `adb` device target, Portrait & Landscape, Light & Dark modes, Dynamic Type (`AX5`), safe areas, background/kill restoration. |
| **Backend, APIs, CLIs, Workers & Libraries** | Real live HTTP server/worker requests or compiled CLI binary executions with realistic & edge-case inputs; BEFORE/AFTER stdout, HTTP status, JSON schema, and exit-code diffs (no screenshots required). |

---

## Installation & Usage

Requires **Node.js 20+** (zero npm install required).

### Option A · Global Install (Recommended — Available in Every Workspace)

**Clone directly into Antigravity's global skills folder:**

```bash
git clone https://github.com/wildwoodai/antigravity-feature-builder.git \
  ~/.gemini/config/skills/feature-builder
```

**Or clone anywhere and run the zero-dependency installer:**

```bash
git clone https://github.com/wildwoodai/antigravity-feature-builder.git
cd antigravity-feature-builder
node scripts/install.mjs --global
```

### Option B · Project / Team Install (Committed Inside One Repository)

```bash
node scripts/install.mjs --project /path/to/your-repo
# Installs cleanly to /path/to/your-repo/.agents/skills/feature-builder
```

### Activate in Google Antigravity

1. Run **`/skills reload`** in Google Antigravity (or open a fresh conversation).
2. Invoke **`/feature-builder <describe your feature, UI polish, refactor, or bug fix>`**.

### CLI Quick Reference

```bash
# Verify both engines with built-in self-tests
node scripts/adherence-ledger.mjs --self-test
node scripts/sast-sca-scan.mjs --self-test

# Lifecycle commands (adherence-ledger.mjs)
node scripts/adherence-ledger.mjs init              --file <json> --title <str> --target <str>
node scripts/adherence-ledger.mjs baseline          --file <json> --ui <str> --functionality <str> [--screenshots <csv>] [--protected <csv>]
node scripts/adherence-ledger.mjs add-req           --file <json> --title <str> --quote <str> --criteria <str> --verify <str> [--priority critical|high|medium|low] [--category <str>] [--before-screenshots <csv>] [--touched-files <csv>]
node scripts/adherence-ledger.mjs set-alignment     --file <json> --status <clear|pending-user|approved> [--questions <str>] [--ui-options <str>] [--feature-impacts <str>] [--user-feedback <str>]
node scripts/adherence-ledger.mjs update-req        --file <json> --id <REQ-XX> [--status PENDING|IN_PROGRESS|IN_REVIEW] [--touched-files <csv>] [--note <str>]
node scripts/adherence-ledger.mjs record-check      --file <json> --id <REQ-XX> --status <PASS|FAIL|PARTIAL> --evidence <str> [--before-vs-after <str>] [--after-screenshots <csv>]
node scripts/adherence-ledger.mjs record-regression --file <json> --kind <ui-drift|feature> --area <str> --status <PASS|FAIL> --evidence <str> [--screenshots <csv>]
node scripts/adherence-ledger.mjs status            --file <json> [--json]
node scripts/adherence-ledger.mjs gate              --file <json> [--markdown <report.md>]

# Layer 2 deterministic security pre-check (sast-sca-scan.mjs)
node scripts/sast-sca-scan.mjs --project <dir> [--files <csv>] [--sca] [--json]
```

---

## The Research Behind Feature Builder

Every gate and guardrail in Feature Builder maps directly to documented failure modes in empirical agentic software engineering research and production developer-tool workflows:

### 1. Specification-First Design-Tree Elicitation (`Grill Me+`)
- **Inspiration & Grounding:** Adapted from **Matt Pocock's `grill-me`** design-tree interview workflow and **Google Antigravity's `/grill-me`** methodology, combined with classic requirements-engineering findings that resolving architectural ambiguity *before* implementation prevents exponential downstream rework.
- **Why It Works:** Dumping 8 unstructured questions overwhelms users and causes partial answers; skipping questions altogether triggers silent assumption drift. By scanning the codebase first (so the agent never asks what `file:line` already answers), ordering decisions along a dependency tree (upstream architecture → downstream UX/edge cases), asking **one decision at a time** with codebase-grounded recommendations, and capturing explicit **Non-Goals** and **Protected Areas**, Feature Builder turns vague prompts into crisp contracts before the first edit.

### 2. The Generator–Verifier Gap & Anti-Self-Grading Execution Gates
- **Inspiration & Grounding:** Grounded in **Anthropic's *"Building Effective Agents"*** (evaluator-optimizer feedback loops and ground-truth environmental feedback) and execution-based benchmark research such as **SWE-bench** (Jimenez et al.), which repeatedly demonstrates that LLM coding agents over-claim completion when allowed to self-grade from static code inspection, diffs, or compile checks alone.
- **Why It Works:** `adherence-ledger.mjs` separates *claiming done* from *proving done*. Its 2-layer validator mechanically blocks static self-grading excuses (code reading, diff review, linters, typechecks, build outputs, mocked unit tests) and forces the agent into a real **Fix → Rebuild → Re-Capture → Re-Verify** loop against live environmental ground truth.

### 3. Atomic Acceptance Contracts & Instruction-Following Decomposition
- **Inspiration & Grounding:** Multi-constraint instruction-following evaluations consistently show degradation as prompt clause count and trajectory length increase — agents satisfy primary objectives while silently dropping secondary constraints.
- **Why It Works:** Phase 2 decomposes every clause into an individually tracked, verbatim-quoted `REQ-01..REQ-N` benchmark item with explicit objective pass criteria. Because Gate `G4` computes a mechanical `100%` pass requirement over every registered item, minor layout details, error states, and exit-code requirements cannot silently vanish during a long coding session.

### 4. Pre-Change Baseline Snapshots & Visual/Contract Regression Protection
- **Inspiration & Grounding:** Draws directly from visual regression engineering (**Microsoft Playwright** visual assertions, **Argos CI**, **BackstopJS**) and **Cursor's *"Closing the Loop"*** artifact-based proof-of-work discipline, alongside **Jesse Vincent's (`obra/superpowers`)** *evidence-before-claims* verification ethos.
- **Why It Works:** Without a recorded **BEFORE** artifact (screenshot or raw API/CLI output), an agent cannot distinguish a genuine visual/behavioral change from a "looks very similar" no-op or unintended collateral drift. Gate `G1` forces baseline capture *before* edits, Gate `G4` validates binary image magic bytes on attached PNG/JPEG/WebP/GIF artifacts, and Gates `G5–G6` enforce explicit drift and existing-feature regression audits against that baseline.

### 5. Zero-LLM Deterministic Layer-2 Security Pre-Checks & "Lock & Learn"
- **Inspiration & Grounding:** LLM self-review reliably misses mechanical security regressions (hardcoded credentials, shell injection flags, unsafe `eval()`/`javascript:` sinks, path-prefix bypasses), whereas deterministic static rules catch them in milliseconds at zero token cost with reproducible exit codes.
- **Why It Works:** Pairing `sast-sca-scan.mjs` (a read-only, symlink-safe deterministic scanner) with the Phase 6 **Lock & Learn** habit ensures that high-severity security footguns are blocked mechanically before sign-off and that every verified blind spot compounds into permanent regression tests, lint checks, or concise `AGENTS.md` guardrails.

---

## Credits & Sources

Feature Builder stands on the shoulders of outstanding open-source work and engineering research. See [`NOTICE`](./NOTICE) for full attributions and non-affiliation disclosures:

- **Google Antigravity & `/grill-me`** — Skill architecture, slash-command workflow conventions, and interactive `/grill-me` design-interview discipline.
- **Matt Pocock (`grill-me`)** — Design-tree interview methodology for relentlessly resolving branches of a plan one focused decision at a time.
- **Anthropic — *"Building Effective Agents"*** — Ground-truth tool feedback, evaluator-optimizer verification loops, and guardrailed agent orchestration patterns.
- **Jesse Vincent (`obra/superpowers`)** — Evidence-before-claims verification ethos for AI coding workflows.
- **Cursor — *"Closing the Loop"*** — Artifact-backed proof-of-work and iterative runtime verification practices.
- **SWE-bench (Jimenez et al.)** — Execution-based evaluation demonstrating why static/compile-only checks diverge from true runtime resolution.
- **Microsoft Playwright, Argos CI & BackstopJS** — Foundational before/after visual regression testing and deterministic browser layout verification techniques.
- **[Wildwood AI — Builder Suite for Google Antigravity](https://github.com/wildwoodai/Builder-Suite-for-Google-Antigravity)** — Parent 4-tool suite (**1. Feature Builder**, **2. Optimizer**, **3. Error Checker**, and **4. Security Audit**) from which this standalone headless `/feature-builder` skill was extracted.

---

## Companion GUI Plugin

Prefer a rich visual control surface right inside Google Antigravity?

**[Builder Suite for Google Antigravity](https://github.com/wildwoodai/Builder-Suite-for-Google-Antigravity)** includes the full **Wildwood v2027.4** interactive GUI experience across all 4 tools: **1. Feature Builder** (clickable Grill Me+ cards, live Kanban/table task tracker, Before/After visual diff viewer), **2. Optimizer** (multi-agent autonomous RL optimization), **3. Error Checker** (4-pillar blind QA + formal TLA+/PBT verification), and **4. Security Audit** (360° OWASP 2025 / ASVS 5.0 static + passive web security auditing).

---

## License

Released under the [MIT License](./LICENSE). Copyright © 2026 Wildwood AI.
