# Feature Builder Contract, Checklist & Alignment Templates

Use these CLI commands and chat templates when documenting the baseline, decomposing atomic requirements, asking alignment questions, printing live PM checklists, or presenting the final PM Benchmark Sign-Off across any app type (Web, Desktop, Mobile, or Backend/API/CLI).

---

## 1. Phase 1–2 · Initialize Contract, Capture Baseline & Register Atomic Requirements

Resolve the skill's `scripts/` directory once per session:

```bash
SKILL_SCRIPTS="$( [ -d .agents/skills/feature-builder/scripts ] && echo .agents/skills/feature-builder/scripts || echo "$HOME/.gemini/config/skills/feature-builder/scripts" )"
LEDGER_FILE=".adherence/adherence-contract.json"
REPORT_FILE=".adherence/adherence-report.md"
```

Initialize the ledger and record the pre-change baseline **BEFORE editing any source file**:

```bash
node "$SKILL_SCRIPTS/adherence-ledger.mjs" init \
  --file "$LEDGER_FILE" \
  --title "Billing Export & Filter Bar Polish" \
  --target "Web App · Reports Page & CSV Export API"

node "$SKILL_SCRIPTS/adherence-ledger.mjs" baseline \
  --file "$LEDGER_FILE" \
  --ui "Filter bar wraps onto 2 rows at 900px width; Export button sits misaligned 14px below the search input (or for CLI/API: current JSON schema and exit codes)" \
  --functionality "Date picker, pagination, CSV download, and Cmd/Ctrl+K search work cleanly" \
  --screenshots "/abs/path/before_reports_bar.png" \
  --protected "Left navigation sidebar,Pagination controls,GET /api/reports JSON schema"
```

*(For headless Backend/API/CLI/Library projects without UI views, omit `--screenshots` and document exact baseline stdout, HTTP responses, schemas, and exit codes in `--ui` and `--functionality`.)*

---

## 2. Phase 3 · Pre-Implementation Alignment Brief (Use ONLY When Phase 0 Was Skipped & Triggers Apply)

Trigger this brief BEFORE editing code whenever **any** of the three conditions holds:
1. Something in the user's prompt is ambiguous or underspecified.
2. Implementing the ask requires UI or public API/CLI decisions whose exact design was not specified.
3. The change will alter, relocate, hide, or impact any existing feature.

Register `pending-user` first so Gate `G2` mechanically blocks premature `PASS` checks:

```bash
node "$SKILL_SCRIPTS/adherence-ledger.mjs" set-alignment \
  --file "$LEDGER_FILE" --status pending-user \
  --questions "Q1: Should CSV export include all filtered rows or current page only?" \
  --ui-options "Option A (Recommended): Single-row 36px toolbar | Option B: Two-row responsive bar" \
  --feature-impacts "Export button moves inline beside Status filter; existing keyboard shortcut preserved"
```

### Chat Alignment Brief Template

```markdown
Before I make changes, I inspected the current `<target area>` and want to align on a few specifics so the result matches exactly what you want:

### 1. Clarifying Questions
- **Q1:** `<Specific ambiguity>` — should it behave as **A** (`<behavior>`) or **B** (`<behavior>`)?

### 2. Proposed Options *(when UI or API design choices are needed)*
- **Option A (Recommended):** `<Exact layout or contract description>` — *Pros:* `...` | *Trade-off:* `...`
- **Option B:** `<Alternative description>` — *Pros:* `...` | *Trade-off:* `...`

### 3. Impact on Existing Features *(whenever existing functionality is affected)*
- **`<Existing feature name>`:** Currently `<how it works now>`. This change will `<exact effect>`.
  - *Keep as-is / alternative:* `<how we can preserve or adjust it if you prefer>`.

Let me know your preferences and I will lock them into the contract, implement, and verify every item live!
```

*(Tip: When there are crisp discrete choices, prefer `ask_question` so the user can pick in one click! Once confirmed, record `set-alignment --status approved --user-feedback "<user's decision>"`.)*

---

## 3. Example Atomic Requirement Decomposition (Phase 2)

A multi-part user request breaks into **atomic, measurable PM benchmark items** across UI, interaction, and backend/CLI clauses:

| ID | Title / Priority / Category | Verbatim User Intent | Objective Pass Criteria (Benchmark) | Live Runtime Verification Method |
|---|---|---|---|---|
| `REQ-01` | Single-row aligned filter toolbar · `high` · `Layout` | *"Keep the search input, status dropdown, and Export CSV button on one centered horizontal row with matching heights."* | All 3 controls share identical `36px` height (`<= 2px` delta) and aligned horizontal baseline at `1440×900` and `900×900` with zero overflow. | Open live preview at `1440×900` & `900×900` → capture BEFORE & AFTER PNGs → verify `getBoundingClientRect()` heights & inspect crops via `read_file`. |
| `REQ-02` | Preserve sidebar when window maximizes · `high` · `Layout` | *"Don't collapse the left navigation sidebar when maximizing the desktop window."* | Maximizing or entering full-screen keeps the left sidebar visible (`width >= 200px`) and all navigation links clickable. | Launch fresh desktop build → maximize window → capture AFTER PNG and click 2 sidebar routes live. |
| `REQ-03` | CSV export includes UTC ISO timestamps · `critical` · `API / CLI` | *"Make sure exported CSV rows include an `updated_at` UTC ISO-8601 column and preserve existing columns in order."* | `GET /api/reports.csv` (or `mycli export --csv`) returns HTTP 200 / exit 0 with original headers intact plus valid UTC ISO-8601 `updated_at` on every row. | Call live endpoint / run compiled CLI against realistic test data → inspect actual output headers, row values, and exit code. |

### CLI Registration Example (`add-req`)

```bash
node "$SKILL_SCRIPTS/adherence-ledger.mjs" add-req \
  --file "$LEDGER_FILE" \
  --title "Single-row aligned filter toolbar" \
  --priority high \
  --category Layout \
  --quote "Keep the search input, status dropdown, and Export CSV button on one centered horizontal row with matching heights" \
  --criteria "All 3 controls measure 36px height (<=2px delta) on one row at 1440px and 900px with 0px horizontal overflow" \
  --verify "Capture live preview PNGs at 1440x900 & 900x900, verify computed bounding rects, and inspect BEFORE vs AFTER PNGs" \
  --before-screenshots "/abs/path/before_reports_bar.png" \
  --touched-files "src/components/ReportsToolbar.tsx,src/styles/reports.css"
```

---

## 4. Phase 4–5 · Live PM Task Checklist Chat Update Template

Mark each task `IN_PROGRESS` right before editing (`update-req --id REQ-XX --status IN_PROGRESS --touched-files "<csv>"`), and post compact live progress updates in chat:

```markdown
**Feature Builder Progress:** `1 Completed | 1 Working Now | 1 Upcoming`
- ✅ `REQ-01` — Single-row aligned filter toolbar *(PASS · Round 1)*
- 🔄 `REQ-02` — Preserve sidebar when window maximizes *(Working Now)*
- ⬜ `REQ-03` — CSV export includes UTC ISO timestamps *(Upcoming)*
```

Use `⚠️` for any `FAIL` or `PARTIAL` item in a fix loop (`⚠️ REQ-02 — Needs Fix · Round 1`). Run `node "$SKILL_SCRIPTS/adherence-ledger.mjs" status --file "$LEDGER_FILE"` anytime to print the aligned terminal PM checklist table.

---

## 5. Final PM Benchmark Sign-Off Table (Include in Final User Reply)

Only emit this sign-off **after** `sast-sca-scan.mjs` exits `0` AND `adherence-ledger.mjs gate --file "$LEDGER_FILE" --markdown "$REPORT_FILE"` exits `0`:

```markdown
### Feature Builder Adherence Sign-Off

| Req | Task / User Ask | Benchmark Result | Live Runtime Evidence (Before → After) |
|---|---|---|---|
| `REQ-01` | Single-row aligned filter toolbar | **PASS** (Round 1) | Verified live at `1440×900` & `900×900`; all 3 controls aligned at `36px` vs wrapped `58px` baseline (`after_r1_toolbar.png`). |
| `REQ-02` | Sidebar stays visible on maximize | **PASS** (Round 1) | Maximized fresh desktop build; left sidebar remained `240px` wide and interactive (`after_r1_max.png`). |
| `REQ-03` | CSV export includes `updated_at` | **PASS** (Round 1) | Hit live endpoint on sample dataset; HTTP 200, original columns preserved, valid UTC ISO-8601 values on all 12 rows. |

- **UI / Output Drift Audit (`G5`):** **PASS** — Compared adjacent views / unchanged API & CLI outputs against Phase 1 baseline; zero unrequested drift.
- **Existing Feature Integrity Audit (`G6`):** **PASS** — Re-tested `<list of baseline features verified live>`; zero regressions.
- **Layer 2 SAST / Secret / SCA Pre-Check:** **PASS** — `0` critical, `0` high findings across touched files (`sast-sca-scan.mjs`).
- **Adherence Benchmark Gate:** `PASS (N/N requirements, 6/6 gates)` · Report written to `<REPORT_FILE>`.
```
