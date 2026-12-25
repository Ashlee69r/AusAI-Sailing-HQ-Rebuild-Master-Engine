# Data, Persistence, Calculations & API Specification

This reference documents the exact deterministic calculation formulas, persisted workspace schema, offline export contracts, and server-side API boundaries for **AusAI & Sailing HQ Rebuild Master Engine**.

---

## 1. Deterministic Calculation Engines (`src/utils/ausaiCalculators.ts`)

All financial, tax, marine power, vessel true-cost, escrow, survey, deal-scoring, and outreach-personalization calculations are isolated as pure functions with automated unit tests (`src/utils/ausaiCalculators.test.ts`).

### 1.1 FY 2026–27 ATO Resident Sole-Trader Tax (`calculateAustralianSoleTraderTax`)
Effective **1 July 2026** (Australian Taxation Office Stage 3 + FY 2026–27 15% lowest-bracket reduction):

| Annual Taxable Income (AUD) | Tax Formula | Marginal Rate |
| --- | --- | ---: |
| `$0 – $18,200` | `$0` | `0%` |
| `$18,201 – $45,000` | `(taxable - 18,200) * 0.15` | `15%` |
| `$45,001 – $135,000` | `$4,020 + (taxable - 45,000) * 0.30` | `30%` |
| `$135,001 – $190,000` | `$31,020 + (taxable - 135,000) * 0.37` | `37%` |
| `$190,001+` | `$51,370 + (taxable - 190,000) * 0.45` | `45%` |

- **Medicare Levy:**
  - `taxable > $34,027`: `taxable * 0.02`
  - `$27,222 < taxable <= $34,027`: `(taxable - 27,222) * 0.10`
  - `taxable <= $27,222`: `$0`
- **Outputs:** `annualTaxableIncomeAud`, `incomeTaxAud`, `medicareLevyAud`, `totalAnnualTaxAud`, `monthlyTaxReserveAud` (`round(totalAnnualTax / 12)`), `effectiveRatePercent`, `marginalRatePercent`, `gstRegistrationRequired` (`annualGrossTurnoverAud >= 75000`).

### 1.2 Financial Runway, Instant Asset Write-Off & Vessel Payoff (`calculateFinancialProjection`)
- `totalExpenses = livingCosts + hostingAndTools`
- `netBeforeTax = monthlyRevenue - totalExpenses`
- `instantWriteOffCapexAud = clamp(0, 19999, round(annualInstantWriteOffCapexAud ?? 0))` (Permanent FY 2026–27 ATO `$20,000` per-asset Instant Asset Write-Off under *Treasury Laws Amendment (Tax Reform No. 2) Act 2026* applies to eligible new and second-hand business assets strictly `< $20,000`; 5-year opt-out lock-out suspended until 30 June 2027)
- `annualTaxableBeforeWriteOff = max(0, (monthlyRevenue - hostingAndTools) * 12)`
- `annualTaxableIncome = max(0, annualTaxableBeforeWriteOff - instantWriteOffCapexAud)`
- `instantWriteOffTaxSavingAud = max(0, taxBeforeWriteOffAud - tax.totalAnnualTaxAud)`
- `disposableSurplus = netBeforeTax - tax.monthlyTaxReserveAud`
- `boatFundMonthlyAud = max(0, round(disposableSurplus * (boatFundPercent / 100)))`
- `cashReserveBufferAud = max(0, round(disposableSurplus - boatFundMonthlyAud))`
- `remainingBoatTargetAud = max(0, boatTargetAud - currentEscrowAud)`
- `monthsToBoatTarget = remainingBoatTargetAud === 0 ? 0 : boatFundMonthlyAud > 0 ? ceil(remainingBoatTargetAud / boatFundMonthlyAud) : null`
- **UI Derived KPIs:** `quarterlyAtoReserve = Math.round(tax.totalAnnualTaxAud / 4)`, `annualBoatInflow = boatFundMonthlyAud * 12`, `projected12mEscrow = currentEscrowAud + annualBoatInflow`.
- **FY 2026–27 ATO Quarterly BAS & PAYG Deadlines:** Q1 `28 Oct 2026`, Q2 `1 Mar 2027` (28 Feb Sunday rollover, no 2-week extension), Q3 `28 Apr 2027`, Q4 `28 Jul 2027`; Instant Asset Write-Off assets must be first used or installed ready for use by `30 June 2027` with 5-year receipt retention.

### 1.3 Off-Grid Marine Solar & LiFePO4 Sizer (`calculateSolarEnergyBalance`)
- Daily loads:
  - `miniPcDailyWh = miniPcWatts * miniPcHours`
  - `rtxDailyWh = rtxWatts * rtxHours`
  - `monitorDailyWh = monitorWatts * monitorHours`
  - `internetDailyWh = internetWatts * internetHours`
  - `fridgeDailyWh = fridgeWatts * (fridgeDutyPercent / 100) * 24`
  - `lightingPumpDailyWh = lightingPumpWatts * lightingPumpHours`
- Inverter overhead:
  - **Native 12V DC-DC (`useNativeDcDc !== false`):** `round(rtxDailyWh * 0.12)`
  - **Full AC Inverter (`useNativeDcDc === false`):** `round((miniPcDailyWh + rtxDailyWh + monitorDailyWh + internetDailyWh) * 0.14 + 18 * 14)`
- Solar & Battery:
  - `totalSolarGenerationWh = solarWatts * sunHours * 0.85` (MPPT & heat/angle derating)
  - `totalBatteryCapacityWh = batteryAh * voltage`
  - `usableBatteryWh = totalBatteryCapacityWh * 0.85` (85% safe LiFePO4 DoD)
  - `autonomyDays = totalDailyConsumptionWh > 0 ? usableBatteryWh / totalDailyConsumptionWh : null`
- **MPPT Charge Controller Sizing (Component Helper):**
  - `recommendedMpptAmps = max(20, ceil(((solarWatts / voltage) * 1.25) / 10) * 10)`
  - Supports toggling between `12.8V` (12V nominal) and `25.6V` (24V nominal) LiFePO4 battery buses plus verified internet presets (`5G Router 12W`, `Starlink Mini 22W` AU Dec 2026 Roam 100GB `$85/mo` via 100W USB-C PD boost, `Heavy / Gen3 45W`) and interactive cabin lighting/pump hours.

### 1.4 Boat True-Cost Evaluator (`calculateBoatTrueCost`)
- `mandatoryRefitCost = hauloutCost + antifoulCost + seacocksCost + riggingCost + safetyGearCost + qRegoInsurance`
- `initialUpfrontFloatCost = askingPrice + mandatoryRefitCost`
- `recommendedReserveTarget = round(initialUpfrontFloatCost * 1.2)`
- `totalYearOneCost = initialUpfrontFloatCost + monthlyStorage * 12`
- `escrowGapToFloat = max(0, initialUpfrontFloatCost - currentEscrowAud)`
- `escrowGapToSafeReserve = max(0, recommendedReserveTarget - currentEscrowAud)`
- **MSQ 2026–27 `6.01m–10.00m` Rego + Insurance Presets:** Standard `$878/yr` (`$427.95` MSQ rego + insurance) | Concession `$677/yr` (`$227.25` MSQ concession rego + insurance). QLD RMDL lifetime licence (required `>4.5 kW` / `>6 hp`) is `$132.40 AUD` one-time + `~$300–$500` BoatSafe course.
- **Moreton Bay Monthly Mooring / Storage Presets (`$0 – $1,200/mo`):** Anchor (`$0/mo`), MSQ Buoy Mooring Authority (`$100/mo`, 9m @ `~$133.57/m/yr`), Scarborough Marina Wet Berth (`$571/mo`).

### 1.5 Sailing HQ Escrow Ledger (`recalculateSailingLedger`)
- Sort entries ascending by `(date, id, originalIndex)`, accumulate `runningTotalAud` to 2 decimal places, then reverse for newest-first presentation (`entriesNewestFirst`).
- **Liquid Cash Subtotal:** `CUSTOMER_REVENUE_SPLIT`, `DONATION`, `SPONSORSHIP`.
- **Physical Gear / Barter Subtotal:** `EQUIPMENT_VALUATION`, `BARTER_VALUE`.
- `progressPercent = min(100, round((totalFundAud / max(1, targetAud)) * 100))`.

### 1.6 Marine Survey Scorecard (`calculateMarineSurveySummary`)
- `seaworthinessScore = totalItems > 0 ? round((passCount / totalItems) * 100) : 0`
- `blockersFailed = stages.filter(s => s.criticality === 'BLOCKER' && inspections[s.id] === 'FAIL')`
- `verdict = blockersFailed.length > 0 ? 'VETO' : (seaworthinessScore >= 75 && failCount === 0 ? 'READY' : 'CAUTION')`

### 1.7 Deal Score & Outreach Personalization
- **Deal Score (`calculateDealScore`):** `min(99, max(10, round(((max(1, market) - max(0, ask)) / max(1, market)) * 100 + 25)))`
- **Outreach Personalization (`personalizeOutreachScript`):** Replaces `[Name]`, `[Partner Name]`, `\bDave\b`, `Miller Electrical`, `[Firm Name]`, `[Suburb]`, and `in Brisbane(?!, QLD)` so `"Brisbane, QLD"` in sender signatures is never overwritten.

### 1.8 PowerShell Script Sanitization & Audio/Video Sync (`sanitizeMediaFilename`, `sanitizeMediaTimestamp`, `getFfmpegAudioFilter`, `sanitizeRepoSlug`, `sanitizePowerShellComment`)
- `sanitizeMediaFilename`: Keeps first line only, strips directory separators (`/`, `\`) and `..` traversal, restricts strictly to `[A-Za-z0-9._ -]` (max 120 chars), and falls back to `Tellemthatsme_Master.mp4` on invalid/dot-only inputs.
- `sanitizeMediaTimestamp`: Accepts strictly `HH:MM:SS(.mmm)` or numeric seconds; falls back to `00:01:14.500`.
- `getFfmpegAudioFilter`: Pairs `SPEED_RAMP_BEAT_SYNC` (`0.85*PTS`) → `atempo=1.1765`, `SLOW_MO_PUNCH` (`1.25*PTS`) → `atempo=0.8`, `REVERSE_REWIND` → `areverse`, default → `atempo=1.0`.
- `sanitizeRepoSlug`: Keeps first line only, restricts interpolated git/folder identifiers strictly to `[A-Za-z0-9_-]` (max 64 chars, fallback `ausai-project`) to prevent quote breakout or command injection in downloadable codebase extraction scripts.
- `sanitizePowerShellComment`: Collapses `\r`, `\n`, `\t` to spaces, strips ASCII control characters (`0x00–0x1f`, `0x7f`), and clamps length (default 180 chars) so user/backup strings placed in PowerShell comments cannot spawn executable lines.

---

## 2. Local Persistence Allowlist & Sync (`src/utils/workspaceBackup.ts` & `src/hooks/usePersistedState.ts`)

All operator state is stored under the `ausai_hq_` prefix across **22 strictly allowlisted keys** grouped by validated runtime shape:

### Array Keys (9)
1. `ausai_hq_kanban_tasks`
2. `ausai_hq_sailing_fund`
3. `ausai_hq_deal_radar_items`
4. `ausai_hq_lovable_projects`
5. `ausai_hq_ai_news_articles`
6. `ausai_hq_market_evidence_custom`
7. `ausai_hq_dedup_candidates`
8. `ausai_hq_dedup_audit_log`
9. `ausai_hq_outreach_log`

### Object Keys (11)
1. `ausai_hq_today_actions`
2. `ausai_hq_seven_day_completed`
3. `ausai_hq_storage_completed_rules`
4. `ausai_hq_marine_survey_inspections`
5. `ausai_hq_solar_calculator_config`
6. `ausai_hq_boat_evaluator_config`
7. `ausai_hq_financial_simulator_config`
8. `ausai_hq_outreach_studio_prefs`
9. `ausai_hq_service_proposal_prefs`
10. `ausai_hq_creator_ffmpeg_prefs`
11. `ausai_hq_creator_episode_statuses`

### Primitive Keys (2)
1. `ausai_hq_marine_survey_vessel` (`string`)
2. `ausai_hq_boat_target_aud` (`number`)

### Cross-Module Synchronization
- Every write via `usePersistedState` schedules `window.dispatchEvent(new CustomEvent('ausai-storage-sync', { detail: { key } }))` via `queueMicrotask` so sibling mounted modules stay reactively synchronized without triggering render-phase state update warnings.

### Backup & Restore Contract (`schemaVersion: 2`)
- **Export Envelope:** `{ schemaVersion: 2, exportedAt, app: "AusAI & Sailing HQ Rebuild Master Engine", data: { ... } }`
- **Import Validation (`parseAndValidateBackupPayload`):**
  - Rejects empty payloads or files exceeding **`2 MB`** (`2,097,152` bytes) prior to `JSON.parse`.
  - Recursively strips `__proto__`, `constructor`, and `prototype` keys at every object depth (`sanitizeImportedValue`), clamps recursion depth to `<= 10`, caps imported array lengths to `<= 500`, and converts non-finite numbers to `0`.
  - Drops unknown keys and values whose runtime type does not match their allowlist group (`Array`, non-array `Object`, or `string | number`).
  - Throws if zero valid keys remain.

### Spreadsheet-Safe CSV Utility (`escapeCsvCell`, `buildCsvDocument`)
- Prefixes `'` on any cell matching `/^[\s]*[=+\-@]|^[\t\r]/` (neutralizing leading whitespace-padded formulas as well as direct formula prefixes).
- Wraps cells containing `"`, `,`, `\r`, or `\n` in RFC 4180 double quotes with doubled internal quotes, joined by `\r\n`.

---

## 3. Offline Exports & Client-Side A4 Vector PDF Engine

### 3.1 Executive Dashboard & Roadmap Package (`src/utils/executiveExport.ts`)
- **Envelope (`ExecutiveRoadmapPackage`):**
  - `schemaVersion: 1`
  - `packageType: "ausai-executive-roadmap-review"`
  - `exportedAt` (ISO-8601), `application`, `location`, `website`, `includedSections`
  - Optional `executiveSummary` (motto, thesis, primary objective, 4 operating phases, 4 directives, $0 tech stack)
  - Optional `liveOperationalPulse` (Kanban counts across all 7 statuses + active `NOW`/`BLOCKED` queues, Today's Survival Actions %, 7-Day Sprint Blueprint completion %, Sailing HQ Escrow summary + recent 10 entries, C: Storage Reclaimed GB, FY 2026–27 ATO Financial Runway including `annualInstantWriteOffCapexAud` & tax cash saved, Marine Survey Verdict + failed blockers, Commercial Outbound Pipeline `sentToday / 15`)
  - Optional `executionRoadmap` (Today's 5 triggers with completion flags, 7-day action blueprint with per-day `completed` flags & `[x]`/`[ ]` Markdown checkboxes, $10→$10k revenue ladder, 30/90/365-day horizons)
- **Filenames:** `AusAI_Executive_Roadmap_Package_YYYY-MM-DD.md` / `.json`.

### 3.2 Unified Client-Side A4 Vector PDF Export Engine (`src/utils/pdfExport.ts`)
All 5 printable reports are generated 100% locally in the browser using `jsPDF` (`PdfLayoutWriter`: A4 portrait `210×297mm`, obsidian masthead banner, semantic accent KPI card grids, multi-page bordered tables with automatic repeating header rows, alert/summary callout boxes, and running `Page X of Y` footers) without server uploads or `window.print()` / `window.open()` iframe blockers:

- **WinAnsi Text Sanitization (`normalizePdfText`):** Normalizes smart quotes, em/en dashes (`/\s*\u2014\s*/g` → `' -- '`), arrows (`→` → `'->'`), middle dots, and non-Latin-1 glyphs for clean standard PDF font rendering.
- **Binary Download Helper (`triggerBinaryDownload`):** Copies `Uint8Array` into a dedicated `ArrayBuffer` `Blob` (`application/pdf`) and triggers a one-click browser download.
- **Supported Report Generators & Filename Contracts:**
  1. **Executive Overview & Roadmap Report** (`generateExecutiveReportPdf` / `downloadExecutiveReportPdf`): `AusAI_Executive_Report_YYYY-MM-DD.pdf` (triggered from `ExecutiveOverview`, `ExecutiveExportModal` PDF tab, and `Ctrl+K` Command Palette).
  2. **Client Commercial Proposal** (`generateProposalPdf` / `downloadProposalPdf`): `AusAI_Proposal_<ClientSlug>_YYYY-MM-DD.pdf` (supports deterministic scope, live custom call notes, or AI-tailored text plus Dec 2026 OAIC/APP privacy & PayID payment terms).
  3. **Pre-Purchase Marine Survey Scorecard** (`generateMarineSurveyPdf` / `downloadMarineSurveyPdf`): `AusAI_Marine_Survey_<VesselSlug>_YYYY-MM-DD.pdf` (includes Verdict KPI, mandatory `VETO` blocker callout when triggered, 8-stage inspection table, and MSQ Moreton Bay 2026 compulsory safety matrix).
  4. **Vessel True-Cost & Escrow Gap Report** (`generateVesselCostPdf` / `downloadVesselCostPdf`): `AusAI_Vessel_Cost_<VesselSlug>_YYYY-MM-DD.pdf` (4 KPI cards, itemized acquisition & slipway refit schedule, synced escrow gaps, and MSQ 2026–27 / RMDL / Moreton Bay mooring notes).
  5. **Off-Grid Solar & LiFePO4 Power Spec** (`generateSolarSpecPdf` / `downloadSolarSpecPdf`): `AusAI_Solar_Power_Spec_YYYY-MM-DD.pdf` (4 KPI cards with zero-load `Standby` support, itemized daily load table, 12.8V/25.6V bus & 12V DC-DC vs. AC inverter overhead, and MPPT + Starlink Mini 100W USB-C PD wiring callout).

---

## 4. Server API Contract (`server.ts`, Port `3000`)

### Global Hardening
- `app.set('trust proxy', 1)` and `app.disable('x-powered-by')`
- Security headers on every response:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: no-referrer`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `Cache-Control: no-store` on all `/api/*` responses
- Strict `Content-Type: application/json` enforcement on `POST /api/*` (returning JSON `415` on non-JSON requests).
- Body limit: `express.json({ limit: '256kb' })` (oversized requests return JSON `413`; malformed JSON returns JSON `400`; upstream `404`/`NOT_FOUND` and unknown `/api/*` paths return JSON `404`; unexpected `/api/*` middleware errors return a clean JSON `500` without leaking HTML or stack traces).
- Cached `GoogleGenAI` client singleton keyed by active `process.env.GEMINI_API_KEY`.
- Sliding-window per-IP rate limiter on `/api/ai/*`: **30 requests / 60 seconds**, setting `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` (epoch seconds), and returning JSON `429` with `Retry-After` when exceeded.
- Public-only URL validation strips trailing host dots (`localhost.`), rejects embedded `user:pass@` URL credentials, and blocks non-HTTP(S) schemes plus all private/loopback (including decimal, octal, and expanded IPv6 forms)/link-local/CGNAT/IPv6-ULA/IPv4-mapped-IPv6/local hosts.
- Automatic single retry (`1200 ms` delay) on transient upstream `503` availability errors.

### Endpoints

| Method & Path | Request Payload | Success Response (`200`) | Notes |
| --- | --- | --- | --- |
| `GET /api/health` | — | `{ ok: true, aiConfigured: boolean }` | Verifies server readiness & presence of `GEMINI_API_KEY`. |
| `POST /api/ai/dispatch` | `{ prompt: string, contextSummary?: string }` | `{ executionLog: string, suggestedTasks: KanbanTask[] }` | Max 5 tasks; categories validated against enum; hours clamped `0.25–200`, cost `0–50000`. |
| `POST /api/ai/tailor-copy` | `{ mode: 'proposal' \| 'outreach', baseText: string, clientContext?: string }` | `{ text: string }` | Tailors AusAI proposals or Australian B2B outreach copy. |
| `POST /api/ai/generate-social` | `{ title: string, summary: string, angle?: string }` | `{ linkedIn: string, youtubeShortScript: string, facebookGroup: string }` | Generates 3 platform-specific social drafts. |
| `POST /api/ai/research-live` | `{ query: string, domain?: string }` | `{ summary: string, sources: { title, uri }[], checkedAt: string, grounded: boolean, groundingNotice?: string }` | Uses live Google Search grounding; filters all `sources` through `isSafeHttpUrl` (blocking non-HTTP(S) and private/loopback/IPv6-ULA/link-local/mapped-IPv6/CGNAT hosts); falls back gracefully if grounding quota is hit. |
