# Project-Manager Runtime Verification Playbook (All Platforms & App Types)

When switching from Developer mode to **Project Manager Verification Mode** (Phase 5 & Phase 6), your job is to **try to prove the change did NOT work** until live runtime evidence forces you to admit it passed.

---

## 1. The 9 Classic LLM Adherence Traps (Check Every Single One!)

| Trap | What Goes Wrong | Mandatory Countermeasure |
|---|---|---|
| **1. "Looks Very Similar" No-Op** | Code was edited, compiled, and looked right on paper — yet the running UI or output looks identical to before (overridden CSS specificity, parent layout constraint, wrong template edited, or cached output). | Always compare **Phase 1 BEFORE** and **Phase 5 AFTER** evidence side-by-side (`read_file` on screenshots for GUI apps; exact stdout/JSON diff for Backend/CLI) and attach AFTER PNGs via `record-check --after-screenshots`. Measure actual rendered pixel dimensions/margins whenever spacing, sizing, or alignment is part of the ask! |
| **2. Wrong Entrypoint / Stale Binary** | Edited one target binary/package while the user launches another, or inspected a cached browser tab / stale dev server / un-rebuilt CLI dist bundle. | Always confirm the PID, binary timestamp/path, or rebuild timestamp BEFORE capturing AFTER evidence. Test the actual built/deployed artifact! |
| **3. Testing Only One State** | Verified the fix in one happy-path windowed desktop view, missing that it breaks on **empty/error/loading states**, **active interaction**, **resized or maximized windows**, **narrow/mobile viewports**, **high DPI (`150%`/`200%`)**, **Dark/Light mode**, or **edge-case inputs**. | Test EVERY state mentioned or implied by the prompt: empty, loaded, active, error/validation, resized/maximized, secondary tabs/modals, supported themes, and desktop + mobile/narrow viewports. |
| **4. Reading Code Instead of Running the Software** | Declaring "PASS — verified in CSS/XAML/code" or "build passed / unit test mock passed" without running the real app, server, or CLI. | **Forbidden.** Every requirement MUST have live runtime evidence. `adherence-ledger.mjs` mechanically rejects code-reading, lint/typecheck, build-only, and unit-mock excuses as well as 0-byte or fake-extension screenshots. |
| **5. Quietly Dropping "Small" Clauses** | Fixing the 2 big items in a 5-part user message and silently forgetting clause #4 ("also right-align the footer buttons" or "preserve exit code 2 on invalid flags"). | Decompose EVERY clause into its own `REQ-XX` in Phase 2 via `add-req` and verify them one by one via `record-check`. |
| **6. Softening the Requirement** | Seeing a partial fix (e.g., smaller overflow instead of zero overflow, or partial schema match) and calling it "much improved — PASS". | Compare strictly against the user's **verbatim words** in `REQ-XX`. Partial = `FAIL` → fix and loop! |
| **7. Collateral UI or Output Drift** | Fixing one panel collapses a sidebar, shifts a header, breaks responsive wrapping, or changes an unrelated CLI/API response format. | Compare AFTER screenshots of adjacent views — or unchanged CLI/API outputs — against the Phase 1 baseline and log a `ui-drift` audit via `record-regression --kind ui-drift`. |
| **8. Silent Feature Regression** | A layout or refactor breaks keyboard shortcuts (`Tab`/`Enter`/`Escape`/app shortcuts), focus handling, drag-and-drop, clicks, modals, persistence, or existing endpoints/commands. | Re-run every existing feature inventoried in Phase 1 Baseline and log a `feature` regression audit via `record-regression --kind feature`. |
| **9. Ignoring Mid-Flight User Clarifications or Ledger Notes** | The user posted a clarification, follow-up constraint, or extra requirement in chat (or added a note via `add-note`) mid-task, and you signed off against the original draft. | Always re-read all chat follow-ups and run `adherence-ledger.mjs status --file "$LEDGER_FILE"` before Phase 6 `gate` so every note, amendment, and added requirement is verified live. |

---

## 2. How to Capture Real BEFORE & AFTER Evidence by Platform

### A. Web Apps, SPAs & Websites
1. Launch or connect to the **real running dev/preview server** (confirm fresh build or hard-reload with cache disabled).
2. Use the browser subagent (`Model: "inherit"`), Playwright, headless Chrome CDP, or Chrome DevTools to:
   - Capture full-page and target-element screenshots at **desktop** (e.g., `1440×900`) AND **narrow / mobile** (e.g., `900×900` / `390×844`) viewports.
   - Read actual computed layout geometry (`getBoundingClientRect()`, `getComputedStyle()`, `scrollWidth <= clientWidth` overflow check) for spacing, alignment, height, or edge requirements.
   - Exercise real clicks, hovers, keyboard navigation (`Tab`, `Enter`, `Escape`, shortcuts), form submissions, modals, and persistence across reload; verify `0` new `console.error` or failed network requests.
3. Inspect EVERY captured screenshot directly with `read_file`.

### B. macOS Desktop Apps (AppKit / SwiftUI / .NET-Uno / Avalonia / Electron / Tauri)
1. Confirm you built and launched the **exact target bundle/binary** (check timestamp on `.app` executable; quit stale running instances first).
2. Launch with realistic inputs/test data and capture real window screenshots via `screencapture -l <CGWindowID>` (or Accessibility/XCUITest) across:
   - Initial open state and active interaction states
   - Windowed, compact, and maximized / full-screen states
   - Switching tabs/views/sheets back and forth (checking for clipped controls, vanished chrome, or focus traps)
   - Clean `Cmd+Q` & relaunch persistence
3. For quantitative layout requirements, probe exact logical `pt` geometry and visually inspect every PNG with `read_file`.

### C. Windows Desktop Apps (WinUI 3 / WPF / WinForms / Win32 / Electron / Tauri)
1. Confirm freshly built binary & zero stale background processes.
2. Capture live windows (Windows Graphics Capture / `BitBlt` / FlaUI UIA3) at **BOTH 100% AND 150%/200% DPI** whenever layout or sizing is touched.
3. Test windowed, maximized (`Win+Up`), and full-screen (`F11`) states, plus real keyboard focus & shortcut retention after clicking toolbar controls.
4. Inspect every screenshot with `read_file` and verify effective-pixel (`epx`) / DIP measurements.

### D. Linux Desktop Apps (GTK / Qt / Electron / Tauri / Avalonia / Rust)
1. Confirm freshly built binary & zero stale processes; verify under X11/Wayland (or headless Xvfb for CI verification).
2. Capture live window screenshots (`grim`, `import`, `gnome-screenshot`, or Playwright for Electron/Tauri) across windowed, resized, maximized, and theme states.
3. Verify keyboard navigation, desktop file/config persistence (`$XDG_CONFIG_HOME`), and zero stderr critical warnings.

### E. iOS & Mobile Apps (SwiftUI / UIKit / React Native / Expo / Flutter)
1. Build and install on an explicit Simulator/Emulator target (`xcrun simctl` UDID or `adb` device ID).
2. Capture screenshots across Portrait & Landscape, Light & Dark modes, and Accessibility Dynamic Type (`AX5`) / safe-area insets.
3. Verify touch gestures, deep links, background/kill state restoration, and zero runtime crash logs.

### F. Backend Services, APIs, CLIs, Workers & Libraries (Non-UI)
Even without a GUI, follow the exact same PM mindset:
1. **Baseline:** Capture exact current command outputs, HTTP status codes/JSON schemas, exit codes, latency/row counts, or existing test pass counts BEFORE editing (omit `--screenshots`).
2. **After:** Run the real built CLI binary, live local HTTP server/worker, or library test harness end-to-end with realistic inputs (including edge cases and invalid inputs — never mocks alone!) and compare actual outputs against every `REQ-XX` pass condition.
3. **Regression (`G5–G6`):** Record `record-regression --kind ui-drift` confirming zero unintended changes to unchanged CLI output formatting / JSON schemas / public API exports, and `record-regression --kind feature` confirming unchanged commands/endpoints and full test suites remain green.

---

## 3. The Mandatory Fix → Rebuild → Re-Capture → Re-Verify Loop

Whenever ANY `REQ-XX` or regression check fails during Phase 5 or Phase 6:

```text
  ┌──────────────────────────────────────────────────────────────┐
  │ 1. Inspect FAIL screenshot / runtime output carefully        │
  │ 2. Identify WHY the previous change did not take effect      │
  │    (never guess — verify in layout/DOM/runtime/code)         │
  │ 3. Apply targeted fix                                        │
  │ 4. Rebuild & restart the ACTUAL app/server/CLI               │
  │ 5. Capture FRESH AFTER evidence (round-numbered filenames    │
  │    so you never accidentally read a stale Round 1 file!)     │
  │ 6. Compare BEFORE vs FRESH AFTER (via read_file / diff)      │
  │ 7. Log check via `adherence-ledger.mjs record-check`         │
  │    and inspect live progress via `adherence-ledger.mjs status`│
  └─────────────────────────┬────────────────────────────────────┘
                            │
               Still ANY FAIL or drift? ──YES──► Loop again!
                            │
                           NO (100% PASS)
                            ▼
    Run `sast-sca-scan.mjs` (exit 0) -> `adherence-ledger.mjs gate` (exit 0) -> Sign off!
```

---

## 4. Mechanical Enforcement & Anti-Fake-Evidence Guardrails

Both scripts in `scripts/` enforce strict, deterministic runtime discipline with zero LLM judgment calls:

1. **2-Layer Anti-Fake-Evidence Validator (`adherence-ledger.mjs`):**
   - **Layer 1a (Hard Disqualifiers):** Rejects explicit non-runtime claims (*"without running"*, *"code inspection confirms"*, *"in theory"*, *"probably works"*).
   - **Layer 1b (Vague Filler Filter):** Rejects content-free sign-offs (*"looks good"*, *"all tests pass"*, *"fixed and verified"*).
   - **Layer 1c (Clause-Level Taint Analysis):** Splits compound sentences so static code-reading, diff-review, linter/typecheck (`tsc`, `eslint`, `ruff`), build-only (`npm run build`, `cargo build`), edit-only, or unit-test/mock clauses (`jest`, `vitest`, `pytest`, `go test`) cannot disguise themselves as live runtime proof.
   - **Layer 2 (Positive Runtime Proof + Binary Image Magic-Byte Check):** Admits `PASS` only when concrete live execution, UI interaction, HTTP/CLI request, live before-vs-after visual comparison, or verified on-disk PNG/JPEG/WebP/GIF images (non-zero bytes + valid file-header magic bytes) back up the claim.
2. **Gate Sequencing:** `update-req` mechanically forbids setting `PASS`, and `record-check --status PASS` fails unless Alignment Gate `G2` is already `clear` or `approved`.
3. **Deterministic Layer 2 Security Pre-Check (`sast-sca-scan.mjs`):** Read-only, symlink-safe canonical traversal catches hardcoded secrets (with automatic redaction), Windows/Node/Python shell injection, `eval()`, `javascript:` URIs, `process.env` dumps, and optional read-only `npm audit --omit=dev` advisories before final sign-off.
