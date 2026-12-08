---
name: feature-builder
description: >-
  Enforces strict 6-gate Project-Manager task adherence with optional Phase 0
  Grill Me+ design-tree refinement across any app type (Web, macOS, Windows,
  Linux, iOS/Mobile, and Backend/API/CLI). Use when building features, UI
  changes, refactors, or bug fixes where every clause of the user's request
  must be captured as an atomic benchmark contract, verified live at runtime
  against a pre-change baseline with anti-fake-evidence guardrails, proven free
  of unintended UI/output drift and feature regressions, and cleared by a
  deterministic Layer 2 SAST/SCA security pre-check before sign-off.
---

# Antigravity Feature Builder (`/feature-builder`)

Treat every user request as a **scored acceptance benchmark** across **any platform or app type** (Web/SPA/PWA, macOS/Windows/Linux desktop, iOS/Mobile, or Backend/API/CLI/Library) where **100% of requested items** must be proven complete on the real running software, with **zero unintended UI or output-contract drift**, **zero broken existing features**, and **zero critical/high deterministic security findings** — enforced mechanically from the terminal via zero-dependency Node.js scripts.

> **Core Anti-Failure Rule:** Never mark a requirement `PASS` by reading code, skimming a diff, trusting a clean build, or running mocked unit tests alone. Every `PASS` requires concrete live runtime evidence enforced mechanically by `scripts/adherence-ledger.mjs`.
>
> **Default Multi-Agent Execution (`/swarm`):** For multi-module or multi-requirement tasks with disjoint file ownership, split implementation across parallel workers using `workspace: "share"` paired with an independent read-only runtime verifier (`workspace: "inherit"`). Always preserve the user's exact selected model (`Model: "inherit"` / omit `model`) and NEVER run autonomous `git commit`, `git tag`, or `git push` inside workers.

---

## Tooling Setup (Zero Dependencies)

Resolve the installed skill's `scripts/` directory and choose a ledger location (prefer a scratch path or gitignored `.adherence/` directory so you never pollute `git status`):

```bash
SKILL_SCRIPTS="$( [ -d .agents/skills/feature-builder/scripts ] && echo .agents/skills/feature-builder/scripts || echo "$HOME/.gemini/config/skills/feature-builder/scripts" )"
LEDGER_FILE=".adherence/adherence-contract.json"
REPORT_FILE=".adherence/adherence-report.md"
```

Two zero-dependency Node.js ESM CLIs power the workflow:
- **`"$SKILL_SCRIPTS/adherence-ledger.mjs"`** — Mechanical 6-gate benchmark contract (`G1–G6`), live PM task checklist, and 2-layer anti-fake-evidence validator.
- **`"$SKILL_SCRIPTS/sast-sca-scan.mjs"`** — Read-only, symlink-safe Layer 2 deterministic secret, SAST, path-hygiene, and optional `npm audit` SCA pre-check.

---

## Mandatory 6-Gate Workflow (Phase 0 Refinement + Phases 1–6)

### Phase 0 · Optional "Grill Me+" Task Refinement (Headless in Chat)

Before writing a single line of code, offer structured codebase-grounded refinement so hidden ambiguities, edge cases, and non-goals are locked up front. Read [references/GRILL-ME-REFINEMENT.md](./references/GRILL-ME-REFINEMENT.md) when running Phase 0.

1. **Codebase-First Pre-Scan (Before Asking Anything):**
   - Inspect the exact files, routes, components, types, schemas, styles, or CLI handlers touched by the request.
   - Cite concrete discoveries with exact `file:line` references. **Never ask the user anything the codebase already answers.**
2. **Offer Refinement Depth:**
   - Use `ask_question` (or a concise 3-option prompt in chat) to ask how the user wants to proceed:
     - **Quick (3–5 Questions)** `(Recommended)` — Resolve only the highest-leverage scope, architecture, and UX/API decisions.
     - **Deep Grill (Full Design Tree)** — Walk every dependent branch including edge cases, error/empty states, permissions, compatibility, and protected areas.
     - **Skip & Start Building** — Proceed straight to Phase 1 Baseline & Phase 2 Contract.
3. **Walk Dependency-Ordered Branches — One Question at a Time:**
   - Map open decisions into 3–5 dependency-ordered branches (e.g., `Scope & User Flow → UI / UX & Edge Cases → Data / State / APIs → Non-Goals & Protected Areas`) so upstream architectural decisions settle before downstream details.
   - Ask **exactly one focused question per turn** via `ask_question` (never dump a wall of 6 questions into prose):
     - **2–4 concrete options** with `(Recommended)` on the best codebase-grounded default.
     - A brief **"Why this matters"** line citing real `file:line` trade-offs.
   - **Honor Early Stop Immediately:** If the user says *"enough questions"*, *"lock spec now"*, or *"start building"*, stop asking immediately and compile the spec using locked answers plus explicit codebase-grounded defaults for remaining minor branches.
4. **Compile the Concise Refined Task Spec:**
   - Present one crisp spec in chat covering:
     - **Goal** (1–3 sentences)
     - **Locked Decisions**
     - **Edge Cases** (empty, loading, error, resize/DPI, invalid input)
     - **Explicit Non-Goals** ("Out of Scope")
     - **Protected Areas** ("Must Not Break" — feeds Gates `G5` and `G6`)
     - **Proposed `REQ-01..REQ-N`** (atomic title, measurable criteria, live verify method, priority, category, and `touchedFiles`)
5. **Approve & Auto-Clear Alignment Gate (`G2`):**
   - Once the user approves the Refined Task Spec, immediately initialize the contract, register every proposed `REQ-01..REQ-N`, and auto-clear Alignment Gate `G2`:
     ```bash
     node "$SKILL_SCRIPTS/adherence-ledger.mjs" set-alignment \
       --file "$LEDGER_FILE" --status approved \
       --user-feedback "Approved Phase 0 Refined Task Spec"
     ```
   - **Never re-interview or ask redundant alignment questions in Phase 3.** Still execute Phase 1 Pre-Change Baseline (`G1`) BEFORE editing any code.

---

### Phase 1 · Pre-Change Baseline (`G1` — BEFORE Any Code Edits)

1. Initialize the benchmark contract (if not already initialized at the end of Phase 0):
   ```bash
   node "$SKILL_SCRIPTS/adherence-ledger.mjs" init \
     --file "$LEDGER_FILE" \
     --title "<short task title>" \
     --target "<platform + target area>"
   ```
2. **Run and inspect the live software BEFORE editing a single file:**
   - **GUI / Web / Desktop / Mobile apps:** Launch the real running app/preview, capture real **BEFORE screenshots** of every affected screen/viewport/state, and record concrete UI geometry, working functionality, and protected areas.
   - **Backend / API / CLI / Libraries:** Run the real live server, CLI binary, or test harness to capture exact **BEFORE outputs, HTTP status codes, JSON schemas, exit codes, or baseline test pass counts** (`--screenshots` may be omitted).
3. Persist Gate `G1` (carrying forward every item from Phase 0 `Protected Areas`):
   ```bash
   node "$SKILL_SCRIPTS/adherence-ledger.mjs" baseline \
     --file "$LEDGER_FILE" \
     --ui "<observed UI layout or current API/CLI output contract before changes>" \
     --functionality "<working baseline features verified live before changes>" \
     --screenshots "/abs/path/before_view.png" \
     --protected "Left navigation sidebar,Pagination controls,GET /api/reports JSON schema"
   ```

---

### Phase 2 · Atomic Benchmark Contract (`G3`)

Decompose **every single clause** of the user's request — including small layout tweaks, edge cases, and preservation constraints — into atomic, measurable requirements `REQ-01..REQ-N`. See [references/CONTRACT-TEMPLATE.md](./references/CONTRACT-TEMPLATE.md).

Register each requirement with `--touched-files` so the Layer 2 security pre-check knows exact change scope:

```bash
node "$SKILL_SCRIPTS/adherence-ledger.mjs" add-req \
  --file "$LEDGER_FILE" \
  --title "Single-row aligned filter toolbar" \
  --priority high \
  --category Layout \
  --quote "Keep the search input, status dropdown, and Export CSV button on one centered horizontal row with matching heights" \
  --criteria "All 3 controls measure 36px height (<=2px delta) on one row at 1440px and 900px with 0px overflow" \
  --verify "Capture live preview PNGs at 1440x900 & 900x900, inspect computed bounding rects, and compare BEFORE vs AFTER" \
  --before-screenshots "/abs/path/before_toolbar.png" \
  --touched-files "src/components/ReportsToolbar.tsx,src/styles/reports.css"
```

*(If Phase 0 approval already seeded `REQ-01..REQ-N`, inspect them after Phase 1 baseline and attach any `--before-screenshots` via `update-req` or add extra requirements surfaced by live inspection.)*

---

### Phase 3 · Clarification, UI/API Options & Feature-Impact Alignment Gate (`G2`)

- **Auto-Cleared Fast-Path:** If Phase 0's Refined Task Spec was approved (`alignment.status === "approved"`), Gate `G2` is **already satisfied** — skip straight to Phase 4!
- **When Phase 0 Was Skipped:** Check three triggers before editing code:
  1. Any ambiguity or underspecified behavior in the user's prompt.
  2. Any unrequested UI or public API/CLI design choice (present 2–3 concrete options with a recommendation).
  3. Any modification, relocation, or impact on an existing feature.
- If **none** of the three triggers apply, fast-path Gate `G2`:
  ```bash
  node "$SKILL_SCRIPTS/adherence-ledger.mjs" set-alignment \
    --file "$LEDGER_FILE" --status clear
  ```
- Otherwise, record `pending-user`, align with the user (prefer `ask_question` for discrete options, or use the Alignment Brief template in [references/CONTRACT-TEMPLATE.md](./references/CONTRACT-TEMPLATE.md)), wait for confirmation, and then record `--status approved --user-feedback "<summary>"`.

---

### Phase 4 · Implementation & Live PM Task Checklist

Work systematically through `REQ-01..REQ-N` while keeping both the ledger and the user informed in real time:

1. **Before editing code for any requirement**, mark it `IN_PROGRESS` and keep `--touched-files` accurate:
   ```bash
   node "$SKILL_SCRIPTS/adherence-ledger.mjs" update-req \
     --file "$LEDGER_FILE" --id REQ-01 --status IN_PROGRESS \
     --touched-files "src/components/ReportsToolbar.tsx,src/styles/reports.css"
   ```
2. **Print concise live Markdown PM task checklist updates in chat** at meaningful milestones (e.g., starting a task, finishing implementation, verifying a round):
   ```markdown
   **Feature Builder Progress:** `1 Completed | 1 Working Now | 1 Upcoming`
   - ✅ `REQ-01` — Single-row aligned filter toolbar *(PASS · Round 1)*
   - 🔄 `REQ-02` — Preserve sidebar when window maximizes *(Working Now)*
   - ⬜ `REQ-03` — CSV export includes UTC ISO timestamps *(Upcoming)*
   ```
   *(Use `⚠️` for any `FAIL` or `PARTIAL` item needing a fix loop.)*
3. Inspect the live CLI checklist table anytime with:
   ```bash
   node "$SKILL_SCRIPTS/adherence-ledger.mjs" status --file "$LEDGER_FILE"
   ```
4. Once implementation for a requirement is ready for runtime verification, optionally mark it `IN_REVIEW`. **Never** attempt to set `PASS` via `update-req` — the script blocks it mechanically.

---

### Phase 5 · Looping PM Runtime Verification (`G4`)

Switch out of Developer mode into **skeptical Project-Manager Verification Mode**. Read [references/PM-VERIFICATION-PLAYBOOK.md](./references/PM-VERIFICATION-PLAYBOOK.md) before verifying.

1. **Rebuild and restart the real software** (fresh binary, restarted server/worker, hard-reloaded browser tab — verify PID/build timestamp so you never test a stale artifact).
2. **Exercise every `REQ-XX` end-to-end** on the live software across all relevant states (desktop + narrow/mobile viewports, maximized/resized windows, dark/light themes, empty/error/loading states, edge-case inputs).
3. **Capture fresh round-numbered AFTER proof:**
   - **GUI apps:** Save round-numbered PNGs (`after_r1_*.png`, `after_r2_*.png`) and inspect **every screenshot** directly with `read_file` alongside the Phase 1 BEFORE screenshot. Measure actual rendered geometry (`getBoundingClientRect()`, logical `pt`/`epx`) whenever spacing, alignment, or sizing is part of the ask.
   - **Backend / API / CLI:** Capture exact live HTTP responses, status codes, headers, stdout/stderr, and exit codes.
4. **Log each verification check:**
   ```bash
   node "$SKILL_SCRIPTS/adherence-ledger.mjs" record-check \
     --file "$LEDGER_FILE" --id REQ-01 --status PASS \
     --evidence "Launched live preview at 1440x900 and 900x900; clicked filter controls and measured 36px computed height on all 3 controls with 0px overflow vs 58px wrapped baseline." \
     --before-vs-after "58px 2-row wrapped bar -> 36px single-row aligned toolbar" \
     --after-screenshots "/abs/path/after_r1_toolbar.png"
   ```
   - `adherence-ledger.mjs` **mechanically rejects** static code reading, diff review, lint/typecheck/build-only claims, mocked unit-test-only claims, vague filler ("looks good"), 0-byte files, and non-image magic bytes.
5. **Mandatory Fix → Rebuild → Re-Capture → Re-Verify Loop:**
   - If **any** `REQ-XX` is `FAIL` or `PARTIAL`, diagnose the root cause (never guess), apply a targeted fix, rebuild/restart, capture **fresh round-numbered AFTER evidence**, and re-verify until **100% of `REQ-01..REQ-N` are `PASS`**.

---

### Phase 6 · Drift Audits (`G5`), Feature Regressions (`G6`), Layer 2 Security Pre-Check, Hard Gate Sign-Off & Lock & Learn

1. **Audit Unintended UI / Output-Contract Drift (`G5`):**
   - Compare adjacent views/screens against Phase 1 BEFORE screenshots (for GUI) or verify unchanged CLI outputs, JSON schemas, and public API signatures (for Backend/CLI).
   - Record live evidence:
     ```bash
     node "$SKILL_SCRIPTS/adherence-ledger.mjs" record-regression \
       --file "$LEDGER_FILE" --kind ui-drift \
       --area "Left sidebar & pagination bar" --status PASS \
       --evidence "Compared live BEFORE vs AFTER screenshots at 1440x900 and 900x900; zero unintended shifts, clipping, or overflow." \
       --screenshots "/abs/path/after_r1_fullpage.png"
     ```
2. **Audit Existing Feature Integrity (`G6`):**
   - Re-exercise every baseline working feature from Phase 1 live (shortcuts, navigation, persistence, existing endpoints/commands).
   - Record live evidence:
     ```bash
     node "$SKILL_SCRIPTS/adherence-ledger.mjs" record-regression \
       --file "$LEDGER_FILE" --kind feature \
       --area "Date picker, pagination, Cmd/Ctrl+K search" --status PASS \
       --evidence "Exercised date picker, page-2 navigation, and Cmd+K search interactively in live Chrome; all worked with 0 console errors."
     ```
3. **Layer 2 Deterministic SAST / Secret / SCA Security Pre-Check (Zero LLM Cost):**
   - Run the deterministic scanner across all touched files (add `--sca` whenever dependencies or lockfiles changed):
     ```bash
     node "$SKILL_SCRIPTS/sast-sca-scan.mjs" \
       --project "<project_root>" \
       --files "<comma_separated_touched_files>" \
       --json
     ```
   - If exit code is `2` (`critical` or `high` findings — hardcoded secrets, shell injection, `eval()`, `javascript:` href, `process.env` dumps, or high/critical production `npm audit` advisories), **fix every finding**, re-run the affected runtime verification, and re-scan until exit code is `0`.
4. **Hard 6-Gate Mechanical Sign-Off:**
   ```bash
   node "$SKILL_SCRIPTS/adherence-ledger.mjs" gate \
     --file "$LEDGER_FILE" \
     --markdown "$REPORT_FILE"
   ```
   - You are **ONLY** allowed to present the task as complete when `gate` exits **`0`** (`6/6 Gates PASS`, `0` blockers).
   - Include the **Final PM Benchmark Sign-Off** table (from [references/CONTRACT-TEMPLATE.md](./references/CONTRACT-TEMPLATE.md)) in your final reply to the user.
5. **Lock & Learn:**
   - Whenever Gates `G4–G6` or `sast-sca-scan.mjs` catch a recurring blind spot, regression, or fragile assumption, lock in a permanent guardrail — a targeted regression test, lint/CI rule, or concise `AGENTS.md` / `/learn` note — so the same bug class cannot recur in future tasks.
