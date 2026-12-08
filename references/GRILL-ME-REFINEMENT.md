# Phase 0 · Headless "Grill Me+" Task Refinement Playbook

**Grill Me+** adapts the design-tree interview methodology of `/grill-me` directly into **Antigravity Feature Builder (`/feature-builder`)** in chat so you and the user reach shared, codebase-grounded clarity *before* a single line of code is edited — without dumping walls of unstructured questions.

---

## The 6 Non-Negotiable Grill Me+ Rules

### 1. Codebase-First Pre-Scan (Zero Redundant Questions)
Before asking Question #1:
1. Inspect the project structure, build/test/lint scripts, entrypoints, and repository rules (`AGENTS.md`, `package.json`, `Cargo.toml`, `pyproject.toml`, etc.).
2. Read the exact files, screens, components, types, routes, schemas, styles, or CLI commands touched by the user's request.
3. **Never ask the user something the codebase already answers** (framework, existing design tokens, route paths, data models, auth middleware, current error-handling pattern).
4. Share a concise **Codebase Pre-Scan Summary** citing concrete discoveries with exact **`file:line`** references (e.g., *"Session cookies are validated in `requireSession()` and return 401 JSON on expiry (`src/server/auth.ts:42-68`)"*). If the user corrects any discovered assumption, honor their correction in every subsequent question and in the final spec.

### 2. Offer Clear Mode Selection Upfront
Immediately after the quick pre-scan, ask the user (prefer `ask_question`, or a compact 3-option prompt in chat) how they want to proceed:
- **Quick (3–5 Questions)** `(Recommended)` — Resolve only the highest-leverage scope, architectural, and UX/API ambiguities.
- **Deep Grill (Full Design Tree)** — Walk every dependent branch: edge cases, error/empty/loading states, permissions/auth, data migration/compatibility, responsive/accessibility details, and protected areas.
- **Skip & Start Building** — Proceed directly to Phase 1 Pre-Change Baseline (`G1`) and Phase 2 Atomic Contract (`G3`).

### 3. Design-Tree Branch Mapping (Dependency-Ordered)
Organize genuine open decisions into **3–5 concrete, dependency-ordered branches** so upstream architectural choices settle before downstream UI or edge-case details:
- Example branches:
  1. `Scope & User Flow`
  2. `UI / UX & Edge Cases`
  3. `Data / State / APIs`
  4. `Non-Goals & Protected Areas`
- Show compact branch progress at the top of each turn so the user always knows where they are in the interview:
  > **Branch Progress:** `✓ Scope & User Flow → ● UI / UX & Edge Cases → ○ Data / State / APIs → ○ Protected Areas`

### 4. One Question at a Time — Never a Wall of Text
- **NEVER dump 5–8 questions into one chat message.**
- Ask **exactly one focused decision per turn** using `ask_question` (or a concise structured chat prompt when `ask_question` is unavailable):
  - **Question:** Single crisp decision tied to the active branch.
  - **Options:** **2–4 concrete choices**, putting the best codebase-grounded default first prefixed with **`(Recommended)`** (enable multi-select only when options are genuinely independent).
  - **Why this matters:** 1–2 sentences citing real `file:line` references and concrete trade-offs so the user sees *why* the decision matters.
- Always accept custom replies or nuance from the user, and immediately adjust downstream branches based on their answer.

### 5. Honor Mode (`Quick` vs `Deep`) & Immediate Early Stop
- **`Quick` (3–5 Questions):** Stop asking as soon as no high-impact ambiguity remains and move straight to compiling the Refined Task Spec.
- **`Deep Grill`:** Walk every unresolved branch systematically until shared understanding is complete.
- **Immediate Early Stop:** If the user says *"enough questions"*, *"lock spec now"*, or *"just start building"*, **stop asking immediately**. Do NOT ask one more question — compile the Refined Task Spec right away using locked answers plus explicit, codebase-grounded sensible defaults for any remaining minor branches.

### 6. Compile the Refined Task Spec → Auto-Clear Gate `G2` Upon Approval
Synthesize every section cleanly from the codebase pre-scan + locked Q&A decisions in a single concise Markdown block:

```markdown
## Refined Task Spec — <Short Task Title>

- **Goal:** <1–3 sentence crisp outcome statement>
- **Locked Decisions:**
  - <Architectural / UX / behavioral decision #1>
  - <Decision #2 (note any sensible default used after early stop)>
- **Edge Cases:**
  - <Empty, loading, error, resize/DPI, or boundary-input behavior>
- **Explicit Non-Goals ("Out of Scope"):**
  - <Exclusion #1 to prevent scope creep>
- **Protected Areas ("Must Not Break" — feeds Gates G5 & G6):**
  - <Existing screens, shortcuts, layouts, or API/CLI contracts>

### Proposed Benchmark Requirements (`REQ-01..REQ-N`)

| ID | Title | Priority | Category | Objective Pass Criteria | Live Verify Method | Touched Files |
|---|---|---|---|---|---|---|
| `REQ-01` | ... | `high` | `Layout` | ... | ... | `src/...` |
| `REQ-02` | ... | `critical` | `API / CLI` | ... | ... | `src/...` |

Reply **Approve** (or request edits / one follow-up question) to lock this spec and begin Phase 1 Baseline + implementation.
```

Once the user approves the Refined Task Spec:
1. Initialize the ledger (`init`), register every `REQ-01..REQ-N` via `add-req` (including `--touched-files`), and **auto-clear Alignment Gate `G2`**:
   ```bash
   node "$SKILL_SCRIPTS/adherence-ledger.mjs" init \
     --file "$LEDGER_FILE" --title "<Title>" --target "<Platform · Target Area>"

   node "$SKILL_SCRIPTS/adherence-ledger.mjs" add-req \
     --file "$LEDGER_FILE" --id REQ-01 --title "..." --priority high --category Layout \
     --quote "<verbatim user intent / approved spec requirement>" \
     --criteria "<objective pass criteria>" \
     --verify "<live runtime verification method>" \
     --touched-files "src/components/ReportsToolbar.tsx,src/styles/reports.css"

   node "$SKILL_SCRIPTS/adherence-ledger.mjs" set-alignment \
     --file "$LEDGER_FILE" --status approved \
     --user-feedback "Approved Phase 0 Refined Task Spec"
   ```
2. **Still execute Phase 1 · Pre-Change Baseline (`G1`)** (`baseline`) BEFORE editing any code, carrying forward every approved Protected Area into `--protected` and attaching any `--before-screenshots` via `update-req`.
3. **Skip redundant Phase 3 alignment questioning** (`alignment.status` is already `approved`) and proceed straight into Phase 4 Implementation with live PM checklist updates.

---

## Minimal Example Lifecycle

```text
# 0. Pre-scan codebase BEFORE Question #1
read_file("src/api/reports.ts")
read_file("src/components/ReportsToolbar.tsx")

# 1. Share 2-line pre-scan discoveries + ask mode via ask_question:
#    "Quick (3–5 Questions) (Recommended)" | "Deep Grill (Full Design Tree)" | "Skip & Start Building"

# 2. User picks Quick -> Ask Question #1 (Branch: Scope & User Flow):
#    Branch Progress: ● Scope & User Flow → ○ UI / UX & Edge Cases → ○ Data / State / APIs → ○ Protected Areas
#    Why this matters: src/api/reports.ts:88 paginates at 50 rows/page by default; full-filter export
#    streams a cursor query while current-page export reuses cached client state.
#    Options:
#      - (Recommended) All matching filtered rows — Streams server-side via cursor
#      - Current page only (50 rows) — Instant client-side download with zero extra query

# 3. After remaining branches resolve (or user says "lock spec now"):
#    Present concise Refined Task Spec -> User approves.

# 4. Lock contract in adherence-ledger.mjs:
#    init -> add-req (REQ-01..REQ-N with --touched-files) -> set-alignment --status approved
#    -> Run live app & capture Phase 1 baseline -> Implement with live PM checklist!
```
