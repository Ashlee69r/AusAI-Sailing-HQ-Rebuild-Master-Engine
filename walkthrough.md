# Security Summary

## Reviewed Files

- `server.ts` — Express API server, Gemini proxy routes (`/api/ai/dispatch`, `/api/ai/tailor-copy`, `/api/ai/generate-social`, `/api/ai/research-live`), HTTP security headers, per-IP rate limiting, payload size caps, and sanitized error handling.
- `src/utils/workspaceBackup.ts` — Workspace JSON export/import schema validation, public-only external URL filtering, spreadsheet-safe CSV generation, and resilient clipboard copy helper.
- `src/utils/executiveExport.ts` — Client-side Executive Dashboard & Roadmap offline package builder (Markdown and structured JSON) with live operational pulse and marine survey readiness integration.
- `src/utils/pdfExport.ts` — Unified client-side A4 vector PDF export engine (`PdfLayoutWriter`, WinAnsi text normalization, filename sanitizers, and binary downloads) covering Executive Overview & Roadmap, Client Proposals, Marine Survey Scorecard, Vessel True-Cost Report, and Solar & LiFePO4 Power Spec.
- `src/hooks/usePersistedState.ts` — Runtime-checked `localStorage` persistence and cross-module state synchronization.
- `src/utils/ausaiCalculators.ts` — Pure financial, ATO tax, marine solar, vessel total-cost, escrow ledger, marine survey, deal score, and outreach personalization calculators.
- `src/components/*` — All 19 operational modules plus `CommandPaletteModal.tsx` and `ExecutiveExportModal.tsx`.
- `package.json` & `bun.lock` — Dependency vulnerability check via `bun audit`.

## Issues Resolved

| Area | Finding | Fix |
| --- | --- | --- |
| External Link & Grounded Source Filtering | Link host validation initially covered standard hostnames, leaving trailing-dot local names (`localhost.`, `127.0.0.1.`, `service.internal.`), embedded URL credentials (`https://user:pass@host`), IPv6 unique-local (`fc00::/7`), IPv6 link-local (`fe80::/10`), IPv4-mapped IPv6 (`::ffff:...`), unspecified (`::`), CGNAT (`100.64.0.0/10`), multicast/reserved IPv4, and `.localhost` subdomains unfiltered. | Hardened `isPrivateOrLoopbackHost` and URL validators identically in both `server.ts` and `src/utils/workspaceBackup.ts` to strip trailing dots, reject embedded `username`/`password` credentials, and block all non-public IPv4/IPv6 ranges, IPv4-mapped IPv6 addresses (dotted-quad and hex), CGNAT, and local/internal hostnames while permitting valid public `http(s)` links. |
| Downloadable PowerShell Script Input Sanitization | `MusicVideoReuseEngine.tsx` stripped common shell characters from the custom source filename but still permitted newline characters, directory traversal (`..`, `/`, `\`), and mismatched audio tempo filters; `LovableProjectsAudit.tsx` interpolated project IDs, names, workspaces, and next actions directly into a generated PowerShell `git clone`/`Copy-Item` script without stripping newlines or quote breakouts. | Extracted pure, unit-tested `sanitizeMediaFilename`, `sanitizeMediaTimestamp`, `getFfmpegAudioFilter`, `sanitizeRepoSlug`, and `sanitizePowerShellComment` helpers in `src/utils/ausaiCalculators.ts` to enforce single-line basename-only safe filenames, strict timestamp validation, synced audio filters (`atempo=1.1765`, `atempo=0.8`, `areverse`), strict alphanumeric repo slugs, and single-line control-char-free PowerShell comments. |
| CSV Formula Neutralization | Formula-prefix checks only matched characters at index 0, allowing leading whitespace before formula characters (for example `" =CMD()"`) to bypass neutralization in spreadsheet imports. | Tightened `escapeCsvCell` in `src/utils/workspaceBackup.ts` to neutralize leading whitespace-padded formula tokens (`=`, `+`, `-`, `@`) as well as leading tabs and carriage returns, paired with strict RFC 4180 quoting. |
| API Payload Caps, Content-Type, Cache-Control, Client Caching & Error Boundary | `POST /api/ai/*` accepted non-JSON content types, `/api/*` omitted `Cache-Control: no-store`, oversized payloads needed dedicated JSON `413` handling, upstream `404` errors fell through to generic `500`, unhandled middleware errors on `/api/*` could fall back to default HTML responses, and `GoogleGenAI` was instantiated per request. | Enforced `Content-Type: application/json` (`415` JSON response on non-JSON `POST`), added `Cache-Control: no-store` on all `/api/*` responses, enforced a `256 KB` JSON body limit (`413` JSON), mapped upstream `404`/`NOT_FOUND` cleanly to `404`, added a clean JSON `500` error boundary on `/api/*`, cached the `GoogleGenAI` client per active API key, added `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, and `Retry-After` headers to the 30 req/min sliding-window limiter, and preserved clean `400`/`404` JSON responses. |
| Workspace JSON Import Safety | Restoring a workspace backup file needed strict schema enforcement plus recursive protection against nested prototype-modifying keys, deeply nested payloads, oversized arrays, or non-finite numbers. | Enforced an explicit 22-key allowlist grouped by expected runtime shape, a `2 MB` size limit before `JSON.parse`, and recursive `sanitizeImportedValue` stripping nested `__proto__`, `constructor`, and `prototype` keys at every depth while clamping nesting depth (`<= 10`), capping array length (`<= 500`), and rejecting non-finite numbers. |
| HTTP Security Headers & Fingerprinting | Express emitted default `X-Powered-By` headers and lacked defensive browser headers. | Disabled `x-powered-by`, configured `trust proxy`, and set `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()` while preserving iframe embedding. |

## Safeguards Verified

| Control | Implementation |
| --- | --- |
| Server-Side API Key Isolation | `GEMINI_API_KEY` is read strictly on the Express backend (`process.env.GEMINI_API_KEY`); no browser code or UI exposes or asks for API keys. |
| Request & Backup Size Caps | Express JSON requests are capped at `256 KB` (returning JSON `413` when exceeded); AI prompt fields are length-clamped via `clampText`; workspace JSON imports are capped at `2 MB` and schema-validated prior to storage writes. |
| Rate Limiting | Sliding-window per-IP limiter on `/api/ai/*` restricts bursts to 30 requests per minute, emitting `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and HTTP `429` with `Retry-After`. |
| Safe Rendering & External Navigation | All React views render dynamic data via safe JSX bindings with zero raw HTML injection; external links are filtered through `safeExternalUrl` and opened with `rel="noreferrer"`. |
| Dependency Hygiene | `bun audit` verified all 284 installed packages with **0 known vulnerabilities**. |

---

## PoC Verification

Each security boundary was verified with automated unit tests (`node:test`) and live HTTP requests against the running Express server on port 3000.

1. **Public-Only URL Filtering (Schemes, IPv4, Decimal/Octal/Expanded IPv6 Loopback, Mapped IPv6, CGNAT, Trailing Dots & Embedded Credentials)**
   - **Test Case**: Supplied `safeExternalUrl` with `javascript:alert(1)`, `data:text/html,<script>alert(1)</script>`, `vbscript:msgbox(1)`, `http://localhost:3000/api/health`, `http://localhost./test`, `http://127.0.0.1./admin`, `http://2130706433/decimal-loopback`, `http://0177.0.0.1/octal-loopback`, `http://[0:0:0:0:0:0:0:1]/expanded-ipv6-loopback`, `https://user:pass@ausai.tech/grants`, `http://sub.localhost/test`, `http://127.0.0.1/admin`, `http://169.254.169.254/latest/meta-data/`, `http://100.64.0.1/cgnat`, RFC 1918 private IPs, `http://[fd00::1]/ula`, `http://[fe80::1]/link-local`, `http://[::ffff:127.0.0.1]/mapped-loopback`, `http://[::ffff:169.254.169.254]/mapped-meta`, and `http://[::]/unspecified`, alongside valid public URLs (`https://ausai.tech/grants?ref=qld`).
   - **Observed Result**: Every unsafe scheme, embedded credential URL, trailing-dot local host, encoded loopback host, and non-public IPv4/IPv6 host resolved safely to `#`; valid public `http`/`https` URLs passed unchanged.
2. **PowerShell Script Injection Sanitization (FFmpeg & Codebase Extraction)**
   - **Test Case**: Passed `..\..\Windows\System32\cmd.exe\nwhoami; $(calc)` and `00:01:00; calc.exe` into `sanitizeMediaFilename` / `sanitizeMediaTimestamp`, and passed `proj"; Remove-Item -Recurse C:\\\nwhoami` and multi-line control-char payloads into `sanitizeRepoSlug` / `sanitizePowerShellComment` (and live inside the Lovable Projects Audit UI).
   - **Observed Result**: Path traversal, newlines, semicolons, quotes, and subexpressions were stripped cleanly (`cmd.exe`, `00:01:14.500`, `proj-Remove-Item-Recurse-C`, and single-line safe comments), while FFmpeg audio sync paired accurately (`atempo=1.1765`, `atempo=0.8`, `areverse`).
3. **Workspace Backup Allowlist, Recursive Prototype Safety, Array/Depth Caps & Size Limit**
   - **Test Case**: Passed mixed valid/unknown/wrong-shaped keys, nested `__proto__`/`constructor`/`prototype` keys inside array items, a 620-item array, a 14-level deep object, malformed JSON, and a `> 2 MB` payload to `parseAndValidateBackupPayload`.
   - **Observed Result**: Only allowlisted keys matching their expected runtime shape survived; nested prototype keys were recursively stripped; arrays capped at `500` items; deep nesting clamped cleanly at depth `<= 10`; oversized payloads threw `Backup file exceeds the 2 MB safety limit` before JSON parsing.
4. **Spreadsheet Formula Injection Neutralization (Including Leading Whitespace)**
   - **Test Case**: Passed `=CMD("calc")`, `" =CMD(\"calc\")"`, `"\t+SUM(A1:A2)"`, `+SUM(A1:A2)`, `-2+3`, and `@IMPORTXML("http://evil")` through `escapeCsvCell` and `buildCsvDocument`.
   - **Observed Result**: Every formula-leading and whitespace-padded formula cell was prefixed with `'` and safely quoted under RFC 4180 (e.g., `"' =CMD(""calc"")"`).
5. **Live Backend HTTP Security Verification (`http://localhost:3000`)**
   - `GET /api/health` → `200 {"ok":true,"aiConfigured":true}` with `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-Powered-By: null`, `X-Frame-Options: null`.
   - `POST /api/ai/dispatch` with `Content-Type: text/plain` → `415 {"error":"Content-Type must be application/json."}`.
   - `GET /api/unknown-route` → `404 {"error":"API endpoint not found."}`.
   - `POST /api/ai/dispatch` with `{bad` → `400 {"error":"Malformed JSON request payload."}`.
   - `POST /api/ai/dispatch` with `{"prompt":""}` → `400 {"error":"A directive prompt is required."}` with `X-RateLimit-Limit: 30`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` headers.
   - `POST /api/ai/dispatch` with a `300 KB` JSON body → `413 {"error":"Request payload exceeds the 256 KB limit."}`.

---

# Deep Research Updates (Verified December 2026)

Live web research verified and updated all Australian/Queensland figures across `src/data/masterRebuildData.ts`, `src/utils/ausaiCalculators.ts`, `src/components/FinancialModelSimulator.tsx`, `src/components/BoatDealEvaluator.tsx`, `src/components/ClientOutreachStudio.tsx`, and `src/components/MasterDocumentViewer.tsx`:

- **ATO Permanent $20,000 Instant Asset Write-Off (Effective 1 July 2026 — FY 2026–27)**:
  - Enacted as **permanent law** under *Treasury Laws Amendment (Tax Reform No. 2) Act 2026* for Australian small businesses & sole traders (`< $10M` aggregated turnover under simplified depreciation). Applies to each eligible **new or second-hand** business-use asset costing strictly `< $20,000` first used or installed ready for use by 30 June 2027 (5-year opt-out lock-out suspended until 30 June 2027; 5-year receipt retention).
- **Queensland Small Business AI, Digital & Security Funding (ARM Hub, $10M AI Program, $5,000 CBAG & Security Grants)**:
  - Legacy Queensland **Business Basics** and **Business Boost** grants are closed. State funding shifted to the **$10M Small & Family Business AI Program**, active sector grants including the **Construction Business Advancement Grant (CBAG, up to $5,000 ex-GST, closes May 2027)** covering software, configuration, and AI/digital training for QLD construction/trade SMEs, plus *Skills to Scale* / *QLD Pathway to Market* / BEDA programs.
  - **QLD Small Business Security Grants (`$1,500–$20,000` ex-GST, 50% co-contribution, closes 5:00 pm 23 April 2027)**: Verified anti-hype scope boundary — funds **physical/site/work-vehicle security only** (CCTV, bollards, access control) and explicitly **excludes IT/cyber software**.
  - Verified **$750,000 Queensland Manufacturing AI Uplift** via **ARM Hub** (53 Holland St, Northgate QLD 4013): 80% state / 20% SME co-funding in sovereign cloud & engineering services (not cash grants) for QLD manufacturers (5–500 staff) on `$150k–$250k` flagship projects (initial trial EOIs closed November 2026); ongoing free federal **ARM Hub AI Adopt Centre** workshops and **CSIRO / Business Queensland Innovate to Grow** cohorts remain open.
- **Late-2026 8GB VRAM Local Coding Stack**:
  - Updated local RTX 4060 8GB workstation baseline to **`qwen3.5:9b`** (`~6.6GB Q4_K_M`) / **`gemma4:e4b`** (`~6.6GB`) for reasoning and tool calling paired with **`qwen2.5-coder:7b`** (`~4.7GB`) / **`llama3.1:8b`** (`~4.9GB`) for zero-lag IDE FIM autocomplete.
- **Maritime Safety Queensland (MSQ) 2026–27 Registration & Moreton Bay Moorings (Effective 1 July 2026)**:
  - `6.01m – 10.00m` (Compass 28 / Duncanson 29 class): **`$427.95/yr` standard** (`$401.40` rego + `$26.55` DAF) | **`$227.25/yr` eligible concession** (`$200.70` + `$26.55` DAF — saves `$200.70/yr`).
  - **MSQ Buoy Mooring Authority**: State occupancy fee averages **~$133.57 per metre per year** (`~$1,202/yr` or `~$100/mo` for a 9m sloop — saving `$5,650+/yr` compared to `$571+/mo` Scarborough marina berths). Living aboard is not banned under QLD law, but vessels in Moreton Bay Marine Park must have compliant sewage/greywater holding tanks, avoid Green/No-Anchoring seagrass zones & shipping channels, and hold `$10M+` public liability for commercial marinas/clubs.
- **ATO FY 2026–27 Sole-Trader Resident Tax Brackets & Quarterly BAS/PAYG Calendar (Effective 1 July 2026):**
  - `$0 – $18,200`: Nil | `$18,201 – $45,000`: **15%** (reduced from 16%) | `$45,001 – $135,000`: `$4,020 + 30%` | `$135,001 – $190,000`: `$31,020 + 37%` | `$190,001+`: `$51,370 + 45%`, plus 2% Medicare levy with low-income shade-in (`$27,222 – $34,027`) and automatic **$75,000 GST registration alert**.
  - Verified FY 2026–27 Quarterly BAS & PAYG deadlines: **Q1 `28 Oct 2026`**, **Q2 `1 Mar 2027`** (28 Feb Sunday rollover, no 2-week extension), **Q3 `28 Apr 2027`**, **Q4 `28 Jul 2027`** (+2-week myGov online extension on Q1/Q3/Q4); Instant Asset Write-Off assets (`<$20k`) must be **first used or installed ready for use** by 30 June 2027 with 5-year receipt retention.
- **MSQ Moreton Bay Compulsory Safety Equipment Zones (2026):**
  - **Smooth Waters** (`<0.5nm` / Brisbane River): no flares required. **Partially Smooth Waters** (open Moreton Bay): compulsory **2 red hand-held + 2 orange smoke flares** (3-year expiry) + Level 100+ PFDs. **>2nm from land / Offshore**: compulsory AMSA-registered **406MHz digital EPIRB** (PLB only `<6m`).
- **Starlink Mini Australia Liveaboard Connectivity (December 2026):**
  - Legacy 50GB plan retired → **Roam 100GB at `$85 AUD/mo`** (+ unlimited low-speed), Roam Unlimited `$210/mo`, Standby `$15/mo`, hardware `$289–$599 AUD`; real-world 12V DC draw **16–25W** (`1.3–2.0A @ 12V`, `~60W` boot spike), requiring a 12V→20V 100W (5A) USB-C PD boost regulator.
- **Australia Privacy Act — 10 December 2026 Automated Decision-Making (APP 1.7–1.9) & Statutory Tort (OAIC)**:
  - Effective **10 December 2026**, APP 1.7–1.9 mandates privacy policy disclosures for significant AI/automated decisions. SMEs `<$3M` remain generally exempt *except* health/allied health/childcare/data-trading/Commonwealth contractors, while the **statutory tort for serious invasions of privacy** bypasses turnover thresholds — directly strengthening AusAI's local Ollama/RAG privacy pitch.
- **ATO Payday Super (1 July 2026), 12% SG & FY 2026–27 `$32,500` Sole-Trader Voluntary Super Cap**:
  - Payday Super (12% SG every payday within 7 business days) started 1 July 2026 for employers; sole traders are exempt from compulsory self-SG and can deduct voluntary personal super contributions up to **`$32,500/yr`** in FY 2026–27 (plus 5-year carry-forward if total super balance `<$500k`) via Notice of Intent (taxed at 15% inside fund).
- **Queensland MSQ Recreational Marine Driver Licence (RMDL) `$132.40` Lifetime Fee & BoatSafe Benchmark**:
  - Required for recreational vessels powered by engines `>4.5 kW` (`>6 hp`). TMR/MSQ official fee is **`$132.40 AUD`** one-time (valid for life, zero renewal fees; PWCL `$132.40`) + `~$300–$500` private Moreton Bay BoatSafe course (competency certificate valid 6 months).
- **OpenRouter `:free` Tier Quotas**:
  - Shared **20 RPM** across `:free` models; **50 RPD** (<$10 cumulative lifetime credits) expanding to **1,000 RPD** after a one-time **$10+ lifetime credit purchase** (not a recurring monthly subscription), resetting at 00:00 UTC.

---

# Audit Fixes & Enhancements Implemented

## 1. Unified Client-Side A4 Vector PDF Export Engine & Offline Review Dossier
- **5 Instant On-Device A4 PDF Exporters (`src/utils/pdfExport.ts`)**: Built a zero-server-upload `jsPDF` vector layout engine (`PdfLayoutWriter` with obsidian masthead, semantic KPI grids, repeating multi-page table headers, callout boxes, running `Page X of Y` footers, and WinAnsi text normalization) powering instant `.PDF` downloads across 5 surfaces without `window.print()` / `window.open()` iframe blockers:
  1. **Executive Overview & Roadmap Report** (`ExecutiveOverview.tsx` one-click `Download PDF` button, `ExecutiveExportModal.tsx` `PDF Report (.pdf)` tab with live A4 outline preview, and `Ctrl+K` Command Palette direct **`Export Executive Report as PDF (.PDF)`** quick launch).
  2. **Client Commercial Proposals** (`ServiceCatalogueAndProposalGen.tsx` `.PDF` button in a single-row 4-column toolbar, rendering standard deliverables, live custom call notes, or AI-tailored text plus Dec 2026 OAIC/APP privacy & PayID terms).
  3. **Pre-Purchase Marine Survey Scorecard** (`MarineSurveyChecklist.tsx` `Export .PDF` button with Verdict KPI, mandatory `VETO` blocker callout, 8-stage inspection table, and MSQ Moreton Bay 2026 compulsory safety matrix).
  4. **Vessel True-Cost & Escrow Gap Report** (`BoatDealEvaluator.tsx` `Export .PDF` button with 4 KPI cards, itemized acquisition & slipway refit schedule, synced escrow gaps, and MSQ 2026–27 / RMDL / mooring notes).
  5. **Off-Grid Solar & LiFePO4 Power Spec** (`SolarAndBatteryCalculator.tsx` `Export .PDF` button with 4 KPI cards including zero-load `Standby`, itemized load table, 12.8V/25.6V bus & DC-DC vs. AC inverter overhead, and MPPT + Starlink Mini 100W PD wiring guidance).
- **Portable Review Dossier (`src/utils/executiveExport.ts` & `src/components/ExecutiveExportModal.tsx`)**: Exports the entire Executive Summary, live Operational Pulse (Kanban queue across all 7 statuses, Today's Survival Actions, **7-Day Sprint Blueprint progress**, Sailing HQ Escrow ledger, C: Storage Reclaimed, FY 2026–27 ATO Financial Runway synced with **`annualInstantWriteOffCapex`** & tax cash saved, **Marine Survey Readiness Scorecard** with BLOCKER VETO status, and **Commercial Outbound Pipeline** daily cap metrics), and complete Execution Roadmap (including `[x]`/`[ ]` checkboxes for both Today's Actions and the 7-Day Blueprint) as **A4 Vector PDF (`.pdf`)**, **Formatted Markdown (`.md`)**, or **Structured JSON (`.json`)**.

## 2. Kanban, AI Dispatcher, Proposals, Deduplication & Maritime Upgrades
- **Master Kanban Board (`src/components/MasterKanbanBoard.tsx`)**: Added the missing 7th **`SOMEDAY`** column in a clean 4-column desktop grid (zero horizontal overflow), live task/blocker search filter with clear button, impact/urgency score slider (`1–100`) and optional blocker note in the Add Task modal, plus finite/bounded hours (`0.25–200`) and cost (`0–50,000`) guards.
- **AI Command Centre Dispatcher (`src/components/AiCommandCenterDispatcher.tsx`)**: Added a one-click batch **Push All to Kanban NOW** button alongside individual task actions.
- **Services & Proposal Generator (`src/components/ServiceCatalogueAndProposalGen.tsx`)**: Wired `customNotes` directly into the deterministic proposal preview (`CLIENT FOCUS & CALL NOTES`) and `useEffect` reset dependencies, updated Data Privacy wording for Dec 2026 OAIC/APP alignment, aligned the 4-button export toolbar (`AI`, `.PDF`, `.MD`, `Copy`) cleanly on one row, and changed `sticky top-6` → `lg:sticky lg:top-6` to eliminate mobile sticky header overlap.
- **9-Stage Safe Deduplication (`src/components/SafeDeduplicationEngine.tsx`)**: Added a ready-to-run, copyable and downloadable **Stage 1 Read-Only SHA-256 Scanner (`.PS1`)** targeting `X:\ai\audit\` with zero file deletions, and aligned all documentation from 6-stage to 9-stage.
- **Permanent $20,000 Instant Asset Write-Off & FY 2026–27 ATO Quarterly BAS Calendar (`src/utils/ausaiCalculators.ts`, `src/components/FinancialModelSimulator.tsx`)**: Interactive FY 2026–27 Instant Asset Write-Off slider (`$0–$19,999`) with presets, live annual ATO tax cash saved readout, 4-quarter BAS/PAYG calendar (`Q2 1 Mar 2027` rollover), and CSV export.
- **Solar 12.8V/25.6V Bus Toggle, Starlink Mini AU Presets & Cabin Lighting Slider (`src/components/SolarAndBatteryCalculator.tsx`)**: Interactive `12.8V`/`25.6V` bus selector, `Starlink Mini (22W)` Roam 100GB (`$85/mo`) preset, cabin lights/pumps slider, and instant `.PDF` & `.MD` exports.
- **MSQ Moreton Bay Compulsory Safety Matrix, RMDL Guidance & Vessel Reports (`src/components/MarineSurveyChecklist.tsx`, `src/components/BoatDealEvaluator.tsx`)**: Added 3-zone MSQ safety matrix, QLD RMDL `$132.40` lifetime licence guidance, MSQ 2026–27 Standard/Concession & Moreton Bay mooring presets, and instant `.PDF` & `.MD` exports.
- **Downloadable `.PS1` Scripts, Deal Radar URLs, CBAG Grant Script & Audio-Synced FFmpeg (`LovableProjectsAudit.tsx`, `WorkstationStorageTriage.tsx`, `DealRadarHunter.tsx`, `SailingHqFundTracker.tsx`, `ClientOutreachStudio.tsx`, `MusicVideoReuseEngine.tsx`)**: Sanitized `.PS1` downloads, validated listing URLs, QLD `$5,000` CBAG tradie script, and audio-synced FFmpeg cuts.

## 3. State Sync, Accessibility & Interaction Polish
- **Cross-Component Sync Fix (`src/hooks/usePersistedState.ts`)**: Deferred `ausai-storage-sync` event dispatches via `queueMicrotask` to keep mounted modules synchronized with zero React render-phase warnings.
- **Mobile Drawer, Modal Dismissal, Focus & Reduced-Motion Compliance (`src/components/Navbar.tsx`)**: Added `Escape` key dismissal and `role="dialog" aria-modal="true"` on the mobile navigation drawer, `Escape` + backdrop dismissal on modals, high-contrast `:focus-visible` outlines (`#34d399`), `@media (prefers-reduced-motion: reduce)`, and consistent `type="button"` / `aria-pressed` semantics.

---

# Automated Verification Results

- **Unit Tests (`npx --yes tsx --test src/utils/executiveExport.test.ts src/utils/pdfExport.test.ts src/utils/ausaiCalculators.test.ts src/utils/workspaceBackup.test.ts`)**: **26 / 26 passed** (0 failures), covering FY 2026–27 ATO tax/Medicare/GST & permanent `$20k` Instant Asset Write-Off, financial sync, solar zero-load/inverter & `12.8V` vs. `25.6V` bus modeling, boat true-cost & escrow gap, chronological escrow totals, marine survey BLOCKER veto, deal score bounds, outreach signature safety, FFmpeg & codebase extraction PowerShell injection sanitization, Executive Markdown/JSON package generation, all 5 client-side A4 PDF binary generators & WinAnsi text/filename sanitization, IPv4/decimal/octal/IPv6/mapped-IPv6/CGNAT/trailing-dot/credential URL filtering, recursive deep prototype-safe workspace backup validation (`depth <= 10`, arrays `<= 500`, `2 MB` cap), and whitespace-padded CSV formula neutralization.
- **Dependency Audit (`bun audit`)**: **0 vulnerabilities** across 284 packages.
- **Documentation Cleanliness Checks**: Verified `docs/PRD_STACK_AGNOSTIC.md` contains **0** stack/framework/model identifiers and `walkthrough.md` uses plain builder-friendly language.
- **Live HTTP Security PoC Verification (`http://localhost:3000`)**: Verified `200` health headers (`Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, disabled `X-Powered-By`), `415` non-JSON `POST`, `404` unknown `/api/*` JSON, `400` malformed JSON, `400` empty prompt with `X-RateLimit-Limit: 30`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset`, and `413` JSON payload limit (`>256 KB`).
- **Headless Chromium Browser Verification (`playwright-cli`)**:
  - **Desktop (`1440×900`)**: Verified `Ctrl+K` typing `pdf` opens `ExecutiveExportModal` pre-selected to `PDF Report (.pdf)` (single-row tabs, `A4 Vector PDF Ready`), instant one-click PDF downloads across `Executive Overview`, `Services & Quote Gen` (single-row 4-button bar), `Boat Survey Scorecard`, `Boat Total-Cost Radar`, and `Solar & Power Sizer` with real browser file download events and inline confirmation banners, plus zero horizontal overflow.
  - **Mobile (`390×844`)**: Verified responsive header action wrapping across Sailing HQ PDF toolbars, mobile navigation drawer `Escape` dismissal, and zero horizontal overflow (`scrollWidth <= innerWidth`).
  - **Console**: **0 errors, 0 warnings**.
- **Final Build & Lint Check**: `compile_applet` and `lint_applet` co-executed cleanly with zero errors.

---

# Documentation Suite

All product, technical, and recreation documentation has been updated and synchronized with the verified December 2026 baseline:

- **`README.md`** — Project overview, 19-module directory, verified December 2026 Australian/QLD baseline, environment setup, run/build/test commands, and security highlights.
- **`docs/PRD_STACK_AGNOSTIC.md`** — Complete **No-Stack Product Requirements Document (PRD)** covering product vision, operating directives, all 19 modules + global overlays, conceptual entities, deterministic formulas, cross-module reactive workflows, offline export/backup contracts, security/privacy, accessibility, and acceptance criteria with zero framework or language lock-in.
- **`docs/RECREATION_PROMPT.md`** — Copy-paste-ready **Full Recreation Prompt** containing every visual, functional, factual, mathematical, API, and security requirement needed to recreate the complete application from scratch on any stack or the reference stack.
- **`docs/DATA_AND_CALCULATIONS_SPEC.md`** — Reference specification for all 8 deterministic calculation engines, all 22 allowlisted `ausai_hq_*` persistence keys, Workspace Backup (`schemaVersion: 2`) & Executive Export (`schemaVersion: 1`) schemas, and all 5 Express API routes.

