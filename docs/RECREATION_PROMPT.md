# Full Recreation Prompt — AusAI & Sailing HQ Rebuild Master Engine

Copy and paste everything below the divider into any AI software engineer or hand it directly to an engineering team to recreate the complete **AusAI & Sailing HQ Rebuild Master Engine** from scratch at full functional, mathematical, visual, and security parity.

> **Using This Prompt:**
> - **Default Mode (Stack-Agnostic):** Replace the "Preferred Implementation Stack" block at the bottom with your chosen stack (e.g., Next.js, SvelteKit, Python/FastAPI, Go/HTMX, Electron, Flutter, etc.) — every business rule, UI layout, formula, API contract, and security boundary works identically on any stack.
> - **Reference Parity Mode:** Leave the "Preferred Implementation Stack" block intact to match the verified reference architecture (`React 19 + Vite + TypeScript + Tailwind CSS v4 + Express + @google/genai`).

---

## PROMPT START

Build the **AusAI & Sailing HQ Rebuild Master Engine**, a comprehensive operational command center, commercial Australian SME consultancy engine, and off-grid Moreton Bay solar sailing headquarters planner for a solo 25+ year IT & AI veteran based in **Moreton Bay / Brisbane, Queensland, Australia (`ausai.tech`)** rebuilding from **$0 working capital**.

### 1. Core Identity, Voice & Non-Negotiable Rules
- **Core Motto:** `"They took the equipment. They didn't take the knowledge."`
- **Rebuild Thesis:** Convert 25+ years of systems, troubleshooting, automation, and AI knowledge into immediate high-margin Australian SME cash flow using open-source/free tiers and local e-waste leverage, funding a solar-powered cruising sailboat in Moreton Bay as a sovereign floating headquarters.
- **Tone:** Grounded, practical Australian engineering discipline. Zero corporate hype, zero fake telemetry, zero placeholder data. Every figure must be real, auditable, and mathematically exact.
- **Four Non-Negotiable Directives:**
  1. **Zero-Capex Start:** Always prioritize verified $0 / open-source tools before paid SaaS.
  2. **Cash Flow Before Hardware:** Immediate SME services fund hardware, then client retainers fund the vessel.
  3. **No Blind "Free" Boats:** Enforce true-cost slipway/refit budgets and a BLOCKER-gated marine survey before acquiring any hull.
  4. **Local-First Sovereignty:** All operator data persists locally with validated JSON backup/restore and offline A4 PDF/Markdown/JSON review exports.

### 2. Visual & UX Design System
- **Theme:** High-contrast dark tactical operations workspace (`#09090b` obsidian/zinc canvas, `#18181b` elevated panels, `#27272a` hairline borders).
- **Semantic Accent Palette:**
  - **Emerald (`#34d399` / `#10b981`)**: Verified facts, cash flow, ready verdicts, primary CTAs.
  - **Cyan (`#22d3ee`)**: Marine telemetry, solar/LiFePO4 energy sizing, sailing HQ escrow.
  - **Amber (`#fbbf24`)**: Cautions, warnings, GST alerts, medium priority.
  - **Rose/Red (`#f43f5e`)**: Strictly reserved for `BLOCKER` failures, `VETO` verdicts, and deficit alerts.
- **Typography:** `Plus Jakarta Sans` (UI prose) + `JetBrains Mono` with `font-variant-numeric: tabular-nums` for every dollar figure, percentage, watt-hour, amp, date, and counter.
- **Discipline:** Zero decorative pill clutter, clean typographic hierarchy, crisp 1px borders, responsive desktop sidebar (`>= 1024px`) + mobile slide-over drawer (`< 1024px`), zero horizontal overflow at `390px` mobile width, `:focus-visible` emerald outline (`#34d399`), `prefers-reduced-motion` support, and `Escape` + backdrop dismissal on all modals.

### 3. Verified December 2026 Australian / Queensland Domain Baseline
Seed the app with these exact verified facts (do NOT hallucinate outdated rates or grant figures):
1. **ATO FY 2026–27 Sole-Trader Resident Tax Brackets (Effective 1 July 2026):**
   - `$0 – $18,200`: 0%
   - `$18,201 – $45,000`: **15%** (Stage 3 + 2026–27 cut from 16%)
   - `$45,001 – $135,000`: `$4,020 + 30%` over `$45,000`
   - `$135,001 – $190,000`: `$31,020 + 37%` over `$135,000`
   - `$190,001+`: `$51,370 + 45%` over `$190,000`
   - **Medicare Levy:** 2% above `$34,027`; shaded in at `10%` of excess between `$27,222` and `$34,027`; `0%` at or below `$27,222`.
   - **GST Registration Alert:** Trigger automatically when annual gross turnover `>= $75,000 AUD`.
   - **Permanent $20,000 Instant Asset Write-Off (Effective 1 July 2026):** Permanent law under *Treasury Laws Amendment (Tax Reform No. 2) Act 2026* for sole traders (`<$10M` turnover) allowing immediate deduction on each eligible new or second-hand business-use asset costing strictly `< $20,000` **first used or installed ready for use** by 30 June 2027 (5-year opt-out lock-out suspended until 30 June 2027; 5-year receipt retention; clamped `$0–$19,999` per asset in the Financial Simulator).
   - **ATO Payday Super (1 July 2026) & FY 2026–27 `$32,500` Sole-Trader Super Cap:** Employers pay 12% SG every payday within 7 business days; sole traders are exempt from compulsory self-SG and can deduct voluntary personal super contributions up to `$32,500/yr` (plus 5-year carry-forward if balance `<$500k`) via Notice of Intent (taxed at 15% inside fund).
   - **FY 2026–27 ATO Quarterly BAS & PAYG Due Dates:** Q1 `28 Oct 2026`, Q2 **`1 Mar 2027`** (28 Feb Sunday rollover, no 2-week extension), Q3 `28 Apr 2027`, Q4 `28 Jul 2027` (+2-week online myGov extension on Q1/Q3/Q4).
2. **Australia Privacy Act (10 December 2026 ADM Transparency Rules & Statutory Tort):**
   - From **10 December 2026**, **APP 1.7–1.9** mandates privacy policy disclosures for significant AI/automated decisions. SMEs `<$3M` remain generally exempt *except* health/allied health/childcare/data-trading/Commonwealth contractors, while the **statutory tort for serious invasions of privacy** applies regardless of turnover — key commercial positioning for AusAI local Ollama/RAG private deployments.
3. **Maritime Safety Queensland (MSQ) 2026–27 Registration, RMDL Lifetime Licence, Safety Zones & Moreton Bay Moorings:**
   - `6.01m – 10.00m` (Compass 28 / Duncanson 29 class): **`$427.95/yr` standard** (`$401.40` rego + `$26.55` DAF) | **`$227.25/yr` eligible concession** (`$200.70` + `$26.55` DAF). With basic third-party/club marine insurance: `$878/yr` standard preset vs `$677/yr` concession preset.
   - `4.51m – 6.00m`: `$257.90/yr` standard | `$142.25/yr` concession.
   - Digital registration only (no physical stickers); 150mm hull ID characters remain mandatory.
   - **QLD Recreational Marine Driver Licence (RMDL, required `>4.5 kW` / `>6 hp`):** Official TMR/MSQ fee is **`$132.40 AUD`** one-time for life (zero annual renewal; PWCL `$132.40`) + private Moreton Bay BoatSafe course `~$300–$500` (competency certificate valid 6 months).
   - **MSQ Compulsory Safety Zones (Moreton Bay 2026):** Smooth Waters (`<0.5nm` / Brisbane River — no flares); Partially Smooth Waters (open Moreton Bay — compulsory **2 red hand-held + 2 orange smoke flares**, 3-year expiry, Level 100+ PFDs); `>2nm` Offshore (compulsory AMSA-registered **406MHz digital EPIRB**; PLB only `<6m`).
   - **MSQ Buoy Mooring Authority:** `~$133.57/m/yr` (`~$1,202/yr` or `~$100/mo` for a 9m sloop) vs. `$571+/mo` Scarborough marina berths; compliant sewage/greywater holding tanks required in Moreton Bay Marine Park; `$10M+` public liability required at commercial marinas/clubs.
4. **Starlink Mini Australia Liveaboard Connectivity (December 2026):**
   - Legacy 50GB plan retired → **Roam 100GB at `$85 AUD/mo`** (+ unlimited low-speed), Roam Unlimited `$210/mo`, Standby `$15/mo`, hardware `$289–$599 AUD`; real-world 12V DC draw **16–25W** (`1.3–2.0A @ 12V`, `~60W` boot spike) requiring a 12V→20V 100W (5A) USB-C PD boost regulator.
5. **Queensland AI, Digital & Security Funding (ARM Hub, $10M AI Program, $5,000 CBAG & Security Grants):**
   - Legacy **Business Basics** & **Business Boost** grants are closed. State funding shifted to the **$10M Small & Family Business AI Program**, sector grants like the **Construction Business Advancement Grant (CBAG, up to $5,000 ex-GST, closes May 2027)** covering software, configuration, and AI/digital training for QLD construction/trade SMEs, and *Skills to Scale* / *QLD Pathway to Market* / BEDA programs.
   - **QLD Small Business Security Grants (`$1,500–$20,000` ex-GST, 50% co-contribution, closes 5:00 pm 23 April 2027):** Explicitly clarify this program funds **physical/site/work-vehicle security only** (CCTV, bollards, access control) and **excludes IT/cyber software**.
   - **$750,000 Queensland Manufacturing AI Uplift** via **ARM Hub** (53 Holland St, Northgate QLD 4013): 80% state / 20% SME co-funding in sovereign cloud & engineering services (not cash grants) for QLD manufacturers (5–500 staff) on `$150k–$250k` flagship projects (initial EOIs closed **November 2026**). Ongoing free federal **ARM Hub AI Adopt Centre** readiness assessments, co-design workshops, and recurring **CSIRO / Business Queensland Innovate to Grow** cohorts remain open.
6. **Late-2026 8GB VRAM Local Coding Stack & OpenRouter `:free` Tier Rules:**
   - Local RTX 4060 8GB workstations fit **`qwen3.5:9b`** (`~6.6GB Q4_K_M`) or **`gemma4:e4b`** (`~6.6GB`) for reasoning & tool calling alongside **`qwen2.5-coder:7b`** (`~4.7GB`) / **`llama3.1:8b`** (`~4.9GB`) for zero-lag IDE FIM autocomplete.
   - OpenRouter `:free`: Shared **20 RPM** across `:free` models; **50 RPD** for accounts under `$10` cumulative lifetime credit purchases, expanding to **1,000 RPD** after a one-time `$10+` lifetime credit purchase (not a monthly subscription), resetting at `00:00 UTC`.
7. **Local SEQ Sourcing:**
   - **Substation33** (31 Mary St, Kingston + Meadowbrook/Slacks Creek hubs; `(07) 3826 1533`; `info@substation33.com.au`) for refurbished IT / e-waste leverage.
   - **Moreton Bay Boat Club (Scarborough)** 10m berths from `$571/mo` (subject to liveaboard approval), Scarborough Marina & Horizon Shores liveaboard quotas.

### 4. Navigation Structure (5 Groups, 19 Modules + 2 Global Overlays)
Implement a persistent left navigation sidebar (with mobile drawer) organized into exactly these 5 groups and 19 views:

1. **Command & Execution**
   - `overview` — **Executive Overview**: Motto, rebuild thesis, 4 operating phases, **6-card live clickable operational pulse** (Kanban Queue, Today's Survival Actions, Outbound Pipeline `X / 15 today`, Sailing HQ Escrow, Marine Survey Verdict `READY`/`CAUTION`/`VETO`, C: Storage Reclaimed), 4 non-negotiable directives, $0 verified tech stack table, one-click **`Download PDF`** A4 executive report button, and **Export Review Package** modal trigger.
   - `roadmap` — **Execution Roadmap & $10k**: Today's 5 survival/cash triggers (persisted checkboxes), interactive **7-Day Sprint Execution Tracker** (all 7 days with step checklists, outputs, capex, and persisted `X / 7 Days Done` progress), **$10 to $10,000 AUD Revenue Reinvestment Ladder**, 30/90/365-day macro horizons, and **Export Review Package** button.
   - `kanban` — **Master Kanban Board**: All 7 visible columns (`NOW`, `NEXT`, `WAITING`, `BLOCKED`, `LATER`, `SOMEDAY`, `DONE`), 6 categories (`SURVIVAL`, `REVENUE`, `COMMAND_CENTER`, `EQUIPMENT`, `BOAT_HQ`, `CONTENT`), live search box (with clear button), impact/urgency score slider & optional blocker note in Add Task modal, bounded hours (`0.25–200`) & cost (`0–50,000`), move/delete tasks, and modal Escape/backdrop close.
   - `command-center` — **AI Agent Dispatcher**: Natural-language operational directive input → calls `/api/ai/dispatch` → displays copyable execution log + up to 5 structured candidate tasks with individual and batch **Push All to Kanban NOW** actions.
2. **AusAI Commercial**
   - `market` — **Market & Grants Radar**: Evidence cards tagged `VERIFIED FACT`, `CURRENT LISTING`, `ESTIMATE`, `RECOMMENDATION`; search + classification filters + `Clear Filters` empty-state button; live web-grounded verification via `/api/ai/research-live`; pin/delete custom briefings.
   - `services` — **Services & Quote Gen**: 9 seeded AusAI services across 4 tiers (`$0–$100`: $95/$85/$75; `$100–$500`: $350/$480/$290; `$500–$2,000+`: $1,450/$1,250; `Monthly Retainer`: From $190/mo). Client proposal builder rendering custom call notes live + Dec 2026 OAIC/APP privacy reassurance + optional AI tailoring (`/api/ai/tailor-copy`), single-row 4-button action bar (**AI**, **`.PDF`** client-side A4 vector proposal download, **`.MD`**, **Copy**), one-click **Queue in Kanban** (`NOW` `REVENUE` task), and one-click **Log Won (+35% Boat Split)** straight into the Sailing HQ Escrow Ledger.
   - `outreach` — **Client Outreach Studio**: 6 Australian-toned B2B outreach templates (including QLD `$5,000` CBAG Construction/Trade AI setup pitch in a balanced 3-column desktop grid) with safe token replacement (must preserve `"Brisbane, QLD"` in sender signatures using `in Brisbane(?!, QLD)`), optional AI tailoring (`/api/ai/tailor-copy`), persisted **Daily Outbound CRM Tracker** enforcing the `15/day` cap with inline status pipeline (`SENT` → `REPLIED` → `QUOTED` → `WON` → `CLOSED`), one-click **48h Kanban Follow-Up**, and formula-safe **Export CSV**.
   - `news-research` — **AI News & Social Engine**: Curated Australian/global AI feed, live web-grounded news fetcher (`/api/ai/research-live`) preserving verified `sourceUrl` & `sourceName`, custom brief deletion & feed reset, and one-click social repurposing (`/api/ai/generate-social`) outputting LinkedIn post, 45–60s YouTube Short script, and local Facebook Group post.
3. **Systems & Media**
   - `storage-triage` — **C: Storage Triage**: Safe `C:` → `X:\ai\` relocation checklist with copyable PowerShell commands, native **Download `.PS1` Script**, persisted checkboxes, live GB reclaimed counter synced to Overview & Export, and Reset Checklist action.
   - `dedup` — **Safe Deduplication**: 9-stage non-destructive pipeline (`Detect` → `Explain` → `Group` → `Recommend` → `Preview` → `User Approves` → `Quarantine Move` → `Verify` → `Optional Purge`), candidate quarantine/restore controls, append-only persisted audit log with **Export JSONL Audit Log**, and copyable/downloadable **Stage 1 Read-Only SHA-256 Scanner (`.PS1`)**.
   - `lovable-audit` — **Lovable Projects Audit**: Prototype inventory tracking monthly SaaS/hosting burn, monetization verdict (`MONETIZE`, `MIGRATE_LOCAL`, `ARCHIVE`, `KEEP`), burn KPI summary, strictly sanitized PowerShell/git codebase extraction script (`sanitizeRepoSlug` + `sanitizePowerShellComment`) with **Download `.PS1`**, and add/edit/delete custom entries.
   - `creator` — **Music Video Reuse**: 16:9 → 9:16 vertical clip FFmpeg command generator with strict basename-only/single-line filename & timestamp sanitization, synchronized audio filters (`atempo=1.1765`, `atempo=0.8`, `areverse`), native **Download `.PS1` Script**, and persisted public build episode status tracker.
4. **Sailing HQ**
   - `deal-radar` — **SE QLD Deal Radar**: Curated SEQ boats/hardware/solar/Substation33 deals with automated **Deal Score (10–99)**, category filtering, `Clear Filters` state, zero-division/finite guards, and custom deal logging with optional validated public listing URL.
   - `solar` — **Solar & Power Sizer**: Off-grid load & MPPT/LiFePO4 calculator with **12.8V vs. 25.6V Bus Toggle**, **Internet Load Presets** (`5G Router 12W`, `Starlink Mini 22W`, `Heavy / Gen3 45W`), interactive Cabin Lights/Pumps hours slider, **Native 12V DC-DC vs. Full AC Inverter** toggle, zero-load `Standby` handling, **Recommended MPPT Controller** amp rating (25% margin, rounded to 10A, min 20A), and instant **Export `.PDF`** & **Export Spec `.MD`**.
   - `boats` — **Boat Total-Cost Radar**: Scenario presets (Free Boat Trap, Compass 28, Adams 31) + custom refit sliders, **MSQ 2026–27 Standard (`$878`) vs. Concession (`$677`)** presets, QLD **RMDL lifetime fee guidance** (`$132.40` TMR + `~$300–$500` BoatSafe), **Moreton Bay Storage Presets** (`$0` Anchor / `$100` MSQ Buoy Mooring / `$571` Marina on `$0–$1,200/mo` slider), 20% safety reserve target, live sync with Sailing HQ Escrow gap, instant **Export `.PDF`** & **Export `.MD`** vessel reports, and one-click global Boat Target AUD sync.
   - `marine-survey` — **Boat Survey Scorecard**: Editable vessel name + 8 mandatory physical checkpoints displaying explicit **Failure Risk** cost/safety warnings, `PASS`/`WARN`/`FAIL`/`UNCHECKED` buttons, automatic **`VETO` override** if any `BLOCKER` fails (synced to Overview & Export), verified **MSQ Moreton Bay Compulsory Safety Equipment Zones (2026)** matrix, and instant **Export `.PDF`** & **Export `.MD`** (both including the safety matrix and blocker veto callout).
   - `sailing-fund` — **Sailing HQ Escrow Fund**: Chronological ledger (always compute running totals oldest-to-newest, render newest-first) separating liquid cash (`CUSTOMER_REVENUE_SPLIT`, `DONATION`, `SPONSORSHIP`) vs. physical gear/barter (`EQUIPMENT_VALUATION`, `BARTER_VALUE`), progress bar against target AUD, `$350 Jobs @ 35% Split` KPI, finite-positive validated add/delete entries, and modal Escape/backdrop close.
5. **Planning & Docs**
   - `financial-model` — **Financial Simulator**: Interactive FY 2026–27 ATO sole-trader runway modeler synced with live Escrow & Boat Target, featuring the **Permanent $20,000 Instant Asset Write-Off** slider (`$0–$19,999` + presets) with live annual tax cash saved, Income Tax, Medicare Levy, GST `$75k` alert, Monthly & **Quarterly ATO Reserve** paired with a **FY 2026–27 ATO Quarterly BAS & PAYG Reserve Calendar** (`Q1 28 Oct 2026`, `Q2 1 Mar 2027` rollover, `Q3 28 Apr 2027`, `Q4 28 Jul 2027`), Monthly Boat Fund, **12-Month Boat Inflow**, **Projected 12m Escrow**, Months-to-Target ETA, presets, and formula-safe **Export CSV**.
   - `full-doc` — **Master Plan Document**: Unified printable master strategy & evidence document with **Export Review Package** trigger.

**Global Overlays & Utilities:**
- **Quick-Jump Command Palette (`Ctrl+K` / `Cmd+K`)**: Instant keyboard filter across all 19 modules plus global quick actions **`Export Executive Report as PDF (.PDF)`** (opening the Export Modal pre-selected to PDF mode) and **`Export Executive & Roadmap Package (.PDF / .MD / .JSON)`**.
- **Executive Export Modal**: Toggleable 3-section offline review dossier (`Executive Summary`, `Live Operational Pulse`, `Execution Roadmap`) synced with `annualInstantWriteOffCapex` and `seven_day_completed` (`[x]`/`[ ]` checkboxes) with single-row format tabs (**`PDF Report (.pdf)`**, **`Markdown (.md)`**, **`JSON (.json)`**), live preview (including A4 PDF outline), clipboard copy, and instant client-side download (`schemaVersion: 1`).
- **Workspace Backup / Restore (in Sidebar)**: Export/Import all 22 allowlisted local keys (`schemaVersion: 2`, `2 MB` size limit, runtime type checks, recursive deep prototype-key stripping with `depth <= 10` and array cap `<= 500`).

### 5. Exact Deterministic Formulas (Implement as Pure Tested Functions)
- **ATO FY 2026–27 Tax:** `taxable = max(0, (monthlyRev - businessOps) * 12 - clamp(0, 19999, annualInstantWriteOffCapex))`; brackets `0%` (`<=18,200`), `15%` (`<=45,000`), `$4,020 + 30%` (`<=135,000`), `$31,020 + 37%` (`<=190,000`), `$51,370 + 45%` (`>190,000`); Medicare `2%` (`>34,027`) or `10%` of excess above `$27,222`; `monthlyTaxReserve = round(totalAnnualTax / 12)`; `gstRequired = monthlyRev * 12 >= 75000`.
- **Financial Runway:** `disposable = monthlyRev - (livingCosts + businessOps) - monthlyTaxReserve`; `boatFundMonthly = max(0, round(disposable * boatFundPercent / 100))`; `monthsToTarget = remaining === 0 ? 0 : boatFundMonthly > 0 ? ceil(remaining / boatFundMonthly) : null`.
- **Solar & LiFePO4:** `inverterOverhead = useNativeDcDc ? round(rtxWh * 0.12) : round((miniPcWh + rtxWh + monitorWh + internetWh) * 0.14 + 18 * 14)`; `mpptHarvest = solarWatts * sunHours * 0.85`; `usableBatteryWh = batteryAh * voltage * 0.85`; `autonomyDays = totalWh > 0 ? usableBatteryWh / totalWh : null`; `mpptAmps = max(20, ceil(((solarWatts / voltage) * 1.25) / 10) * 10)`.
- **Boat True Cost:** `mandatoryRefit = haulout + antifoul + seacocks + rigging + safetyGear + qRegoInsurance`; `upfrontFloat = asking + mandatoryRefit`; `safeReserve = round(upfrontFloat * 1.2)`; `yearOne = upfrontFloat + monthlyStorage * 12`.
- **Marine Survey:** Failed `BLOCKER` → `'VETO'`; else `score >= 75 && failCount === 0` → `'READY'`; else `'CAUTION'`.
- **Deal Score:** `min(99, max(10, round(((max(1, market) - max(0, ask)) / max(1, market)) * 100 + 25)))`.

### 6. Backend API Contract & Security Boundaries
Expose 5 server-side JSON routes on port `3000` (keeping AI credentials strictly in `process.env.GEMINI_API_KEY`, never in client code or UI):
1. `GET /api/health` → `{ ok: true, aiConfigured: boolean }`
2. `POST /api/ai/dispatch` → `{ executionLog, suggestedTasks[] }` (max 5 sanitized tasks, valid categories, clamped hours `0.25–200`, cost `0–50000`)
3. `POST /api/ai/tailor-copy` → `{ text }` (`mode: 'proposal' | 'outreach'`)
4. `POST /api/ai/generate-social` → `{ linkedIn, youtubeShortScript, facebookGroup }`
5. `POST /api/ai/research-live` → Web-search-grounded `{ summary, sources[], checkedAt, grounded, groundingNotice? }` with automatic fallback if grounding quota is hit.

**Mandatory Security Controls:**
- `trust proxy: 1`, remove `X-Powered-By`, set `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Cache-Control: no-store` on `/api/*` (do not set `X-Frame-Options` if embedded in preview iframes).
- Enforce `Content-Type: application/json` (`415` on non-JSON `POST`), `256 KB` JSON body limit returning JSON `413`, JSON `400` on malformed JSON, clean upstream `404` and unknown `/api/*` JSON `404`, and a clean JSON `500` error boundary on `/api/*` with a cached `GoogleGenAI` client singleton.
- Sliding-window per-IP rate limiter on `/api/ai/*` (`30 req/min`) emitting `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, and `429` with `Retry-After`.
- Identical public-only URL validator on server & client normalizing trailing dots, rejecting embedded `user:pass@` URL credentials, and blocking non-HTTP(S) schemes plus all private/loopback (including decimal, octal, and expanded IPv6 forms)/link-local/CGNAT (`100.64.0.0/10`)/IPv6 ULA (`fc00::/7`)/IPv6 link-local (`fe80::/10`)/IPv4-mapped IPv6 (`::ffff:...` dotted & hex)/`.localhost`/`.local`/`.internal` hosts.
- Spreadsheet CSV cell neutralization prefixing `'` on any cell matching `/^[\s]*[=+\-@]|^[\t\r]/` plus RFC 4180 quoting; strict PowerShell input sanitization (`sanitizeMediaFilename`, `sanitizeMediaTimestamp`, `sanitizeRepoSlug`, `sanitizePowerShellComment`) on all generated `.PS1` scripts; recursive backup import sanitization stripping nested `__proto__`/`constructor`/`prototype` keys (`depth <= 10`, arrays `<= 500`).
- Cross-module local storage synchronization dispatched asynchronously (`queueMicrotask`) so multiple mounted views stay in sync without render-phase warnings.

### 7. Preferred Implementation Stack (Swap Freely If Building on Another Stack)
- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4 + `lucide-react` icons + `jspdf` (`src/utils/pdfExport.ts` client-side A4 vector PDF engine for all 5 reporting surfaces).
- **Backend:** Express (`server.ts`, port `3000`, Vite middleware mounted in dev) + `@google/genai` SDK (`gemini-4-hydrogen` with `googleSearch` tool for `/api/ai/research-live` and single transient `503` retry).
- **Persistence:** Browser `localStorage` with `ausai_hq_` prefix (22 allowlisted keys) + `usePersistedState` hook with runtime shape checking.
- **Testing & Verification:** Unit tests (`node:test`) covering all 8 calculators, backup/restore security & CSV neutralization, Executive Markdown/JSON export, and all 5 client-side A4 PDF generators (`src/utils/pdfExport.test.ts`); live HTTP verification of all status codes (`200`, `400`, `404`, `413`, `415`, rate-limit headers); and desktop (`1440×900`) + mobile (`390×844`) browser verification with zero console errors and zero horizontal overflow.

## PROMPT END
