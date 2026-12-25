# Product Requirements Document (Stack-Agnostic / No-Stack)

**Product Name:** AusAI & Sailing HQ Rebuild Master Engine  
**Domain:** Australian Independent AI/IT Consultancy Operations & Off-Grid Marine Headquarters Planning  
**Geographic Anchor:** Moreton Bay / Brisbane, Queensland, Australia (`ausai.tech`)  
**Baseline Verification Date:** December 2026  
**Document Purpose:** Complete, technology-independent product specification. This PRD intentionally omits programming languages, frameworks, databases, UI libraries, and cloud vendors so the product can be implemented faithfully on any web, desktop, or mobile architecture.

---

## 1. Product Vision & Mission

### 1.1 Core Motto
> **"They took the equipment. They didn't take the knowledge."**

### 1.2 Rebuild Thesis
Convert 25+ years of systems administration, troubleshooting, automation, and AI engineering experience into a self-sustaining Australian sole-trader consultancy (`AusAI`) starting from **$0 working capital**, funding an off-grid solar-powered sailing vessel in Moreton Bay, Queensland as both living space and sovereign mobile headquarters.

### 1.3 Primary Progression Path
`Immediate Cash Flow` → `Workstation Hardware Baseline` → `AusAI SME Client Roster` → `Solar-Powered Floating HQ (Moreton Bay)` → `Autonomous Business & Lifestyle Sovereignty`.

### 1.4 Target User Persona
- **Role:** Solo Principal Operator / Technical Founder (Brisbane / South East Queensland).
- **Constraints:** Zero upfront capital, high technical skill, tight C: drive workstation capacity, strict compliance with Australian Taxation Office (ATO) sole-trader rules, Australian Privacy Principles (APPs), and Maritime Safety Queensland (MSQ) vessel regulations.
- **Operating Style:** Keyboard-first, high-density operational workspace; intolerant of hype, fake metrics, or bloated subscriptions; demands transparent math, exportable artifacts, and immediate execution workflows.

---

## 2. Four Non-Negotiable Operating Directives

Every feature, default value, and recommendation in the product must honor these four rules:

1. **Zero-Capex Start ($0 Working Capital):** Never recommend paid monthly SaaS when an open-source, self-hosted, or verified free-tier tool accomplishes the mission.
2. **Revenue Before Hardware:** Prioritize cash-generating SME services (60-minute to 5-day turnaround) before buying upgrades or vessels.
3. **Never Accept a "Free" Boat Blindly:** Enforce true-cost haulout/refit modeling and a mandatory BLOCKER-gated marine survey scorecard before committing to any vessel.
4. **Local-First & Data Sovereign:** All operational data lives locally under operator control with portable backup/restore and offline review exports. No forced third-party cloud lock-in.

---

## 3. Information Architecture & Navigation

The application is organized into **5 operational groups containing 19 modules**, plus **2 global utility overlays** accessible from anywhere in the product.

### 3.1 Navigation Groups & Modules

| Group | # | Module Name | Primary Purpose |
| --- | --- | --- | --- |
| **Command & Execution** | 1 | **Executive Overview** | Mission brief, 4 operating phases, 6-card live operational pulse, 4 directives, $0 tech stack baseline, and instant one-click A4 PDF report download. |
| | 2 | **Execution Roadmap & $10k** | Today's 5 survival triggers, interactive 7-day sprint tracker, $10→$10k revenue ladder, and 30/90/365-day horizons. |
| | 3 | **Master Kanban Board** | 7-column task execution board (`NOW`, `NEXT`, `WAITING`, `BLOCKED`, `LATER`, `SOMEDAY`, `DONE`) with impact/urgency scoring. |
| | 4 | **AI Agent Dispatcher** | Natural-language command planner that generates execution logs and structured candidate tasks directly pushable into Kanban. |
| **AusAI Commercial** | 5 | **Market & Grants Radar** | Evidence-classified Australian/QLD market intelligence (`VERIFIED FACT`, `CURRENT LISTING`, `ESTIMATE`, `RECOMMENDATION`) plus live web-grounded verification. |
| | 6 | **Services & Quote Gen** | 4-tier SME service catalogue ($0–$100, $100–$500, $500–$2,000+, Retainer), client proposal generator, instant A4 PDF & Markdown export, Kanban handoff, and one-click 35% boat escrow split. |
| | 7 | **Client Outreach Studio** | Australian-tone B2B outreach scripts with safe variable personalization, AI tailoring, 15/day outbound CRM cap tracker, 48-hour Kanban follow-up handoff, and CSV export. |
| | 8 | **AI News & Social Engine** | Curated Australian/global AI briefings, live web-grounded news fetcher, and multi-platform social repurposing (LinkedIn, YouTube Shorts script, Facebook Group). |
| **Systems & Media** | 9 | **C: Storage Triage** | Step-by-step workstation recovery checklist moving heavy AI models/caches off `C:` to secondary storage (`X:\ai\`) with live GB reclaimed tracking. |
| | 10 | **Safe Deduplication** | 9-stage non-destructive file deduplication workflow (Detect → Explain → Group → Recommend → Preview → User Approves → Quarantine Move → Verify → Optional Purge) with read-only hash scanner script and reversible JSONL audit trail. |
| | 11 | **Lovable Projects Audit** | Portfolio audit of existing web prototypes to classify keep/monetize/migrate/archive decisions and eliminate wasted monthly platform burn. |
| | 12 | **Music Video Reuse** | Creator repurposing pipeline turning 16:9 music videos into 9:16 vertical micro-clips with customizable source filename/start timestamp, downloadable batch script, and episode tracker. |
| **Sailing HQ** | 13 | **SE QLD Deal Radar** | Curated and custom-added South East Queensland deals (boats, hardware, solar, refurb sources) with automated discount scoring and category filtering. |
| | 14 | **Solar & Power Sizer** | Off-grid marine DC/AC energy balance calculator modeling workstation, RTX GPU, fridge, lights, MPPT solar harvest, LiFePO4 battery autonomy, MPPT controller sizing, and instant A4 PDF & Markdown spec export. |
| | 15 | **Boat Total-Cost Radar** | True-cost vessel evaluator combining asking price, mandatory slipway/refit items, MSQ 2026–27 standard/concession rego presets, QLD RMDL lifetime licence note, 20% safety reserve, live escrow gap, and instant A4 PDF & Markdown export. |
| | 16 | **Boat Survey Scorecard** | 8-stage physical inspection checklist with `PASS`/`WARN`/`FAIL`/`UNCHECKED` states, `BLOCKER` automatic `VETO` rule, per-checkpoint failure cost warnings, and instant A4 PDF & Markdown report export. |
| | 17 | **Sailing HQ Escrow Fund** | Double-checked chronological vessel fund ledger separating liquid cash vs. physical gear/barter valuations against the target budget. |
| **Planning & Docs** | 18 | **Financial Simulator** | Interactive sole-trader runway modeler using FY 2026–27 ATO tax brackets, Medicare levy shade-in, GST threshold alert, quarterly tax reserve, 12-month projections, and CSV export. |
| | 19 | **Master Plan Document** | Printable/exportable unified executive master document consolidating strategy, verified evidence, and technical architecture. |

### 3.2 Global Utility Overlays
1. **Quick-Jump Command Palette (`Ctrl+K` / `Cmd+K`):** Keyboard-accessible modal searching all 19 modules plus global actions — including both **Export Executive Report as PDF (`.PDF`)** (opening the Export Modal pre-selected to PDF mode) and **Export Executive & Roadmap Package (`.PDF` / `.MD` / `.JSON`)**. Supports arrow navigation, Enter to activate, and Escape to close.
2. **Executive Dashboard & Roadmap Export Modal:** Accessible from Executive Overview, Execution Roadmap, Master Plan Document, and the Command Palette. Allows toggling 3 sections (`Executive Summary`, `Live Operational Pulse`, `Execution Roadmap`), previewing output (including a structured A4 PDF outline), copying text formats to clipboard, and downloading **Client-Side A4 Vector PDF (`.pdf`)**, **Formatted Markdown (`.md`)**, or **Structured JSON (`.json`)**.
3. **Workspace Backup & Restore Controls:** Located in navigation chrome; exports all persisted workspace data to a single validated JSON snapshot and restores from a user-selected JSON file with strict safety validation.

---

## 4. Detailed Functional Requirements by Module

### 4.1 Executive Overview
- Display core motto, rebuild thesis, primary objective, and 4 sequential operating phases (Phase 1 Survival Cash, Phase 2 Hardware & Systems Baseline, Phase 3 Client Retainers & Authority, Phase 4 Sailing HQ Deployment).
- Display a **6-card live operational pulse** dynamically synced with workspace state, where clicking any card navigates directly to its source module:
  1. **Kanban Queue:** Active `NOW` count, `DONE` count, and total tasks.
  2. **Today's Survival Actions:** Completed count out of 5 and completion percentage.
  3. **Outbound Pipeline:** `X / 15` sent today, active replies/quotes, and total won deals.
  4. **Sailing HQ Escrow:** Total AUD accumulated, percentage of boat target, and remaining AUD gap.
  5. **Marine Survey Verdict:** Current vessel verdict (`READY`, `CAUTION`, or `VETO`), seaworthiness score percentage, and failed blocker count.
  6. **C: Storage Reclaimed:** Reclaimed GB vs. total reclaimable GB across triage rules.
- Display the 4 non-negotiable directives and the verified $0 core technology baseline table.
- Provide both an instant one-click **Download PDF** trigger (generating a formatted A4 Executive Overview & Roadmap PDF directly on-device) and an **Export Review Package** modal trigger.

### 4.2 Execution Roadmap & $10k Ladder
- **Today's 5 Survival & Cash Triggers:** Interactive checklist persisted locally with time slot, action title, tool, detail, and completion state.
- **Interactive 7-Day Action Blueprint:** Expandable/toggleable day-by-day checklist (Days 1–7) showing time commitment, capex ($0 where applicable), exact execution tasks, tools needed, and success condition, plus a live `X / 7 Days Done` progress counter persisted locally.
- **$10 to $10,000 AUD Revenue Reinvestment Ladder:** Structured table detailing milestone, exact offer, gross margin %, customer profile, acquisition channel, and cash reinvestment split.
- **Macro Horizons:** 30-Day, 90-Day, and 12-Month outcome milestones.
- Include direct **Export Review Package** trigger.

### 4.3 Master Kanban Board
- Support all 7 status columns visibly: `NOW`, `NEXT`, `WAITING`, `BLOCKED`, `LATER`, `SOMEDAY`, `DONE`.
- Support 6 task categories: `SURVIVAL`, `REVENUE`, `COMMAND_CENTER`, `EQUIPMENT`, `BOAT_HQ`, `CONTENT`.
- Each task stores: unique ID, title, category, status, estimated hours (`0.25–200`), AUD cost (`0–50,000`), impact/urgency score (`1–100`), optional blocked/dependency reason, and notes.
- Allow creating new tasks (with bounded numeric guards, impact/urgency score slider, and optional blocker note), moving tasks across all 7 statuses, filtering by category and live text search (with clear button), deleting tasks, and dismissing modals via `Escape` or backdrop click.
- Default `NOW` queue sorted descending by `impactUrgencyScore`.

### 4.4 AI Agent Dispatcher
- Accept an operational directive prompt plus optional context summary from the operator.
- Call the backend AI dispatch capability to return:
  - A concise operational `executionLog`.
  - Up to 5 structured `suggestedTasks` (sanitized categories, bounded hours, bounded AUD cost, impact score).
- Provide a one-click **Copy Output** button for the execution log, individual **Push to Kanban NOW** actions, and a one-click batch **Push All to Kanban NOW** action that appends all remaining suggested tasks into persisted Kanban state.

### 4.5 Market & Grants Radar
- Display verified Australian/Queensland intelligence items tagged by classification: `VERIFIED FACT`, `CURRENT LISTING`, `ESTIMATE`, `RECOMMENDATION` — including FY 2026–27 ATO brackets, the Permanent `$20,000` Instant Asset Write-Off under *Treasury Laws Amendment (Tax Reform No. 2) Act 2026* (new & second-hand assets, 5-year opt-out lock-out suspended until 30 June 2027), Payday Super & `$32,500` sole-trader concessional super cap, 10 December 2026 Privacy Act automated decision-making transparency rules (APP 1.7–1.9) and statutory tort, QLD `$10M` AI Program & `$5,000` CBAG grant (closing May 2027), **QLD Small Business Security Grants (`$1,500–$20,000` ex-GST, 50% co-contribution, closes 5:00 pm 23 April 2027 — physical/site/work-vehicle security only, excluding IT/cyber software)**, *Skills to Scale* / *QLD Pathway to Market*, MSQ 2026–27 rego/moorings/safety zones, QLD RMDL `$132.40` lifetime marine licence fee, Starlink Mini Australia Roam 100GB (`$85/mo`), and late-2026 8GB VRAM local coding model guidance.
- Include search input, classification filters, and a **Clear Filters** empty-state recovery action.
- Allow running a **Live Web-Grounded Research Query** via the backend to verify current Australian grants, regulations, or market listings; return synthesized summary, verification timestamp, grounding status notice (if search quota falls back), and public-only verified source links.
- Allow pinning custom briefings into persisted local storage and deleting custom pinned briefings.

### 4.6 Services & Quote Generator
- Seed 9 commercial SME service offerings across 4 tiers:
  - `$0 - $100`: SME AI Quick-Start ($95), DNS/Workspace Health Check ($85), PC Storage Tune-Up ($75).
  - `$100 - $500`: Lead-to-SMS Tradie Workflow ($350), Private Business Document RAG ($480), AI Readiness Audit ($290).
  - `$500 - $2,000+`: Complete Local AI Workstation Deployment ($1,450), Autonomous Content & Social Engine ($1,250).
  - `Monthly Retainer`: AusAI Systems & Automation Retainer (From $190/mo).
- Allow selecting a service, entering client name, business name, suburb, and specific pain point / call notes, and generating a tailored proposal (deterministic template that renders entered call notes live + Australian Privacy Principles & Dec 2026 automated decision-making reassurance + optional AI tailoring).
- **Closed Commercial Loop Actions:**
  - **Copy Proposal**, **Download `.PDF` Proposal** (instant client-side A4 vector PDF incorporating standard deliverables, custom call notes, or AI-tailored scope), & **Download `.MD` Proposal**.
  - **Queue in Kanban:** Creates a `NOW` delivery task in `REVENUE` category for the selected client/service.
  - **Log Won (+35% Boat Split):** Records 35% of the numeric service price directly into the Sailing HQ Escrow Ledger under `CUSTOMER_REVENUE_SPLIT` and updates all linked dashboards automatically.

### 4.7 Client Outreach Studio
- Provide 6 Australian-toned outreach templates (cold email, SMS, phone pitch, boatyard walk-in, 48h follow-up, and QLD $5,000 Construction Business Advancement Grant digital/AI workflow pitch) targeting SEQ trades, accounting/legal SMEs, boatyards, and local founders.
- Personalize templates safely with owner name, business name, and suburb **without corrupting `"Brisbane, QLD"` in the operator's signature**.
- Optional AI tailoring pass via backend.
- **Daily Outbound CRM Tracker:**
  - Enforces and visualizes a disciplined **15 outbound messages/day** cap to protect domain reputation and avoid spam behavior.
  - Tracks prospect name, business, channel, date, and inline status pipeline: `SENT` → `REPLIED` → `QUOTED` → `WON` → `CLOSED`.
  - One-click **Queue 48h Follow-Up in Kanban** creates a `NEXT` follow-up task.
  - Spreadsheet-safe **Export CSV** download.

### 4.8 AI News & Social Engine
- Curated feed of Australian/QLD and global AI developments (including verified ARM Hub / QLD Manufacturing AI Uplift and OpenRouter tier details).
- Live web-grounded news search that captures verified source URLs and publisher names, filters out non-public links, and lets the operator save custom briefs, delete custom briefs, or reset the feed.
- One-click **Multi-Platform Social Repurposing** generating three distinct outputs per article:
  1. LinkedIn post (practical Australian business angle).
  2. YouTube Shorts / Reels spoken script (45–60s with 1–3s hook).
  3. Local Brisbane/SME Facebook Group value post (non-spammy).

### 4.9 C: Storage Triage
- Checklist of safe workstation space-reclamation steps (moving heavy model, container, and package caches from `C:` to secondary drive `X:\ai\`) with exact commands, estimated GB reclaimed per step, and a one-click **Download Batch Script** export for running all steps sequentially.
- Persist completion checkboxes, compute total reclaimed GB live (synced to Executive Overview & Executive Export), and provide a **Reset Checklist** control.

### 4.10 Safe Deduplication Engine
- 9-stage non-destructive safety pipeline (`Detect` → `Explain` → `Group` → `Recommend` → `Preview` → `User Approves` → `Quarantine Move` → `Verify` → `Optional Purge`) with explicit warnings against blind auto-deletion.
- Interactive candidate file group cards allowing operator to approve quarantine isolation or instantly undo/restore staged items.
- Append-only persisted audit log of every staging/restore decision with one-click **Export JSONL Audit Log** download.
- Ready-to-run, copyable and downloadable **Stage 1 Read-Only SHA-256 Duplicate Scanner** script outputting an auditable JSONL manifest to `X:\ai\audit\` with zero file deletions.

### 4.11 Lovable Projects Audit
- Inventory of existing rapid-built prototypes tracking name, URL, monthly hosting/subscription burn, monetization potential, and strategic verdict (`MONETIZE`, `MIGRATE_LOCAL`, `ARCHIVE`, `KEEP`).
- Live KPI strip displaying total projects, total monthly platform burn saved/active, and top monetization candidates.
- Generate and download a sanitized local codebase extraction script per selected project (stripping newlines, control characters, and quote breakouts from project identifiers and comments).
- Allow adding new project entries, updating status/burn, and deleting custom entries.

### 4.12 Music Video Reuse Engine
- Workflow for turning existing 16:9 music videos into vertical 9:16 micro-clips (1–3s hooks, loudness normalization, subtitles).
- Configurable source filename and clip start timestamp (`-ss`) with strict single-line, basename-only path and timestamp sanitization to prevent shell/command injection or path traversal in generated scripts.
- Paired audio-video tempo and reverse synchronization (`0.85x` speed → `1.1765` audio tempo, `1.25x` slow-mo → `0.8` audio tempo, reverse video → reversed audio) so exported clips remain lip-synced.
- One-click copy and native **Download `.PS1` Batch Script** export.
- Persisted public build episode status tracker (`IDEA`, `FILMING`, `EDITING`, `PUBLISHED`).

### 4.13 SE QLD Deal Radar
- Curated listings and local sourcing hubs (Substation33 Logan refurb IT, Gumtree/BoatsOnline QLD project sloops, marine solar/LiFePO4 bargains).
- Automatic **Deal Score (10–99)** computed from asking price vs. estimated market value with zero-division protection and finite positive number guards.
- Support optional public-only listing URLs when logging custom deals, filter by category, clear-filters recovery state, add custom deals, and remove entries.

### 4.14 Solar & Power Sizer
- Configurable loads: Mini PC, RTX GPU, Monitor, Internet Router/Satellite (with verified quick presets: `5G Router 12W`, `Starlink Mini 22W` on Dec 2026 AU Roam 100GB `$85/mo` via 100W USB-C PD boost, and `Heavy / Gen3 45W`), 12V Compressor Fridge (with duty cycle %), and interactive Cabin Lighting/Water Pump hours.
- Configurable power system: Solar panel watts, Moreton Bay peak sun hours, LiFePO4 battery Ah, interactive **System Voltage Bus Toggle (`12.8V` vs. `25.6V`)**, and **Native 12V DC-DC vs. Full AC Inverter** toggle.
- Outputs: daily Wh & Ah consumption, inverter conversion/idle loss, daily MPPT harvest, net daily surplus/deficit, usable battery Wh (85% DoD), autonomy days (showing `Standby` cleanly when load is zero), and **Recommended MPPT Controller** amp rating (25% safety margin, rounded up to 10A increments, minimum 20A).
- One-click **Export Power Spec `.PDF`** (client-side A4 vector specification with KPI cards, itemized daily load table, and MPPT/Starlink Mini wiring notes) and **Export Power Spec `.MD`**.

### 4.15 Boat Total-Cost Radar
- Scenario presets (e.g., Free Project Trap, Compass 28 / Duncanson 29 Turnkey, Adams 31 Cruiser) plus custom sliders/inputs for asking price, slipway haulout, antifoul, seacocks, rigging, safety gear, QLD rego + insurance, and monthly mooring/marina storage (`$0–$1,200/mo`).
- Built-in **MSQ 2026–27 Presets** for `6.01m–10.00m` vessels: Standard (`$427.95` rego + insurance ≈ `$878/yr`) vs. Eligible Concession (`$227.25` rego + insurance ≈ `$677/yr`), QLD **RMDL lifetime licence guidance** (`$132.40` one-time TMR issue fee + `~$300–$500` BoatSafe course for engines `>4.5 kW` / `>6 hp`), plus Moreton Bay storage presets (**Anchor `$0/mo`**, **MSQ Buoy Mooring `$100/mo`** based on `~$133.57/m/yr`, and **Marina Berth `$571/mo`**).
- Live outputs: Mandatory Refit Cost, Initial Upfront Float Cost, Recommended 20% Safety Reserve Target, Year-1 Total Cost, and **Live Escrow Gap** synced directly from the Sailing HQ Escrow Fund.
- One-click sync of the boat target AUD into global workspace state and one-click **Export Vessel Cost Report `.PDF`** & **Export `.MD`** report downloads.

### 4.16 Boat Survey Scorecard
- Tracks inspected vessel name and 8 mandatory physical inspection checkpoints (Hull Osmosis/Blisters, Keel Bolts & Structural Grid, Through-Hulls & Seacocks, Standing Rigging & Chainplates, Deck Core Moisture, Rudder & Steering, Auxiliary Engine/Mountings, Electrical/Bilge Safety).
- Displays a verified **MSQ Moreton Bay Compulsory Safety Equipment Zones (2026)** matrix distinguishing Smooth Waters (no flares), Partially Smooth Waters (2 red hand-held + 2 orange smoke flares with 3-yr expiry + Level 100+ PFDs), and >2nm Offshore (AMSA-registered 406MHz digital EPIRB; PLB only `<6m`), included in the UI as well as exported PDF and Markdown survey reports.
- Each checkpoint specifies criticality (`BLOCKER`, `HIGH`, `MEDIUM`), inspection procedure, and explicit **Failure Risk** cost/safety warning.
- Live status toggles (`PASS`, `WARN`, `FAIL`, `UNCHECKED`) compute Seaworthiness Score (%) and automatic Verdict:
  - Any `BLOCKER` marked `FAIL` → **`VETO`** (walk away / do not acquire).
  - Score `>= 75%` and `0` failures → **`READY`**.
  - Otherwise → **`CAUTION`**.
- One-click **Export Survey Report `.PDF`** (including prominent `VETO` walk-away callout when any blocker fails) and **Export Survey Report `.MD`**.

### 4.17 Sailing HQ Escrow Fund
- Chronological financial & asset ledger tracking progress toward the active vessel target AUD (default `$9,200`).
- Categories:
  - **Liquid Cash:** `CUSTOMER_REVENUE_SPLIT`, `DONATION`, `SPONSORSHIP`.
  - **Physical Assets / Barter:** `EQUIPMENT_VALUATION`, `BARTER_VALUE`.
- Displays Total Escrow, Liquid Cash subtotal, Physical Gear/Barter subtotal, % funded progress bar, remaining gap, and `$350 Jobs @ 35% Split` count required to close the remaining gap.
- Running totals are always computed strictly chronologically (oldest to newest), while the UI displays newest entries first.
- Supports adding (with finite positive amount validation) and deleting entries, and modal dismissal via `Escape` or backdrop click.

### 4.18 Financial Simulator
- Inputs: Monthly gross revenue, monthly personal living costs, monthly deductible business operations/hosting costs, annual **Permanent $20,000 Instant Asset Write-Off** CapEx (`$0–$19,999` per eligible business-use asset effective 1 July 2026, with quick presets for `$0`, `$1,250 Rig`, and `$2,750 Solar+IT`), and % of disposable surplus allocated to Sailing HQ Escrow.
- Live syncs current Escrow balance and Boat Target AUD from global workspace state.
- Computes:
  - FY 2026–27 ATO Sole-Trader Income Tax + Medicare Levy (with low-income shade-in) after eligible Instant Asset Write-Off deduction, plus **Annual Tax Cash Saved**.
  - Effective & marginal tax rates + mandatory **$75,000 GST Registration Alert**.
  - Monthly & **Quarterly ATO Tax Reserve** paired with a **FY 2026–27 ATO Quarterly BAS & PAYG Reserve Calendar** displaying all 4 verified due dates (`Q1 28 Oct 2026`, `Q2 1 Mar 2027` Sunday rollover, `Q3 28 Apr 2027`, `Q4 28 Jul 2027`) plus the installed-ready-for-use by 30 June 2027 and 5-year receipt rule.
  - Monthly disposable surplus, monthly boat fund inflow, monthly cash buffer, **12-Month Boat Inflow**, **Projected 12-Month Escrow**, and **Months to Boat Target** (`Target Funded` / `N months` / `Surplus required`).
- Preset scenarios (with responsive wrapping on narrow mobile screens) and spreadsheet-safe **Export CSV** including Instant Asset Write-Off rows.

### 4.19 Master Plan Document
- Unified, distraction-free reading and printing view compiling the executive strategy, operating phases, verified December 2026 evidence, and technical architecture.
- Includes direct **Export Review Package (`.PDF` / `.MD` / `.JSON`)** trigger.

---

## 5. Conceptual Data Model (Platform-Agnostic)

| Entity | Core Fields | Relationships |
| --- | --- | --- |
| **KanbanTask** | `id`, `title`, `category`, `status`, `estimatedHours`, `costAud`, `impactUrgencyScore`, `blockedReason?`, `notes?` | Created manually, from AI Dispatcher, from Proposal Handoff, or from Outreach 48h Follow-Up. |
| **OutreachLogEntry** | `id`, `date (YYYY-MM-DD)`, `prospectName`, `businessName`, `channel`, `status (SENT\|REPLIED\|QUOTED\|WON\|CLOSED)`, `notes?` | Feeds Executive Overview Outbound Pulse & Executive Export; spawns Kanban follow-up tasks. |
| **SailingFundEntry** | `id`, `date (YYYY-MM-DD)`, `category`, `description`, `amountAud`, `runningTotalAud` | Updated manually or via 35% Service Proposal Won split; feeds Boat Evaluator, Financial Simulator, Executive Overview & Export. |
| **MarketEvidenceItem** | `classification`, `title`, `detail`, `sourceOrBasis`, `dateVerified`, `sourceUrl?`, `isCustom?` | Seeded baseline + pinned live research results. |
| **ServiceOffer** | `id`, `tier`, `name`, `priceAud`, `turnaround`, `idealCustomer`, `problemSolved`, `deliverables[]`, `toolsUsed[]`, `immediateActionablePitch` | Drives Proposal Generator, Kanban delivery queue, and 35% escrow split. |
| **MarineSurveyCheckpoint** | `id`, `stage`, `component`, `criticality (BLOCKER\|HIGH\|MEDIUM)`, `checkProcedure`, `failureRisk` | Paired with `InspectionStatus` map to compute verdict (`VETO\|READY\|CAUTION`) synced to Executive Overview & Export. |
| **DealRadarItem** | `id`, `title`, `category`, `location`, `askingPriceAud`, `estimatedMarketValueAud`, `dealScore`, `sourceUrl?`, `notes` | Evaluated via `DealScore` formula. |
| **StorageRule** | `id`, `path`, `action`, `reclaimedGbEstimate`, `command`, `safetyLevel` | Paired with completion map to compute reclaimed GB synced to Executive Overview & Export. |
| **DedupCandidate & AuditRecord** | Candidate: `id`, `hash`, `filePath`, `sizeMb`, `status (KEEP\|QUARANTINED\|PURGED)`. Audit: `timestamp`, `action`, `filePath`, `hash`. | Exportable as JSONL audit trail. |
| **LovableProjectAudit** | `id`, `name`, `url`, `monthlyCostAud`, `verdict`, `notes` | Calculates total monthly burn and consolidation savings. |
| **AiNewsBrief** | `id`, `title`, `date`, `summary`, `australianAngle`, `sourceName`, `sourceUrl?`, `isCustom?` | Drives multi-channel social post generator. |
| **CalculatorConfigs** | `SolarConfig`, `BoatCostConfig`, `FinancialConfig`, `OutreachPrefs`, `ProposalPrefs`, `CreatorFfmpegPrefs`, `EpisodeStatuses` | Persisted user inputs driving deterministic projections. |

---

## 6. Deterministic Business Rules & Formulas

### 6.1 FY 2026–27 ATO Resident Sole-Trader Tax & Permanent $20,000 Instant Asset Write-Off (Effective 1 July 2026)
- `Eligible Instant Write-Off Capex = clamp(0, 19999, round(AnnualCapex))` (applies per individual business-use asset strictly under `$20,000` for sole traders `<$10M` turnover)
- `Annual Taxable Income = max(0, (MonthlyRevenue - MonthlyBusinessOps) * 12 - EligibleInstantWriteOffCapex)`
- Income Tax Brackets:
  - `$0 – $18,200`: `$0` (0%)
  - `$18,201 – $45,000`: `(Taxable - 18,200) * 0.15` (15% marginal)
  - `$45,001 – $135,000`: `$4,020 + (Taxable - 45,000) * 0.30` (30% marginal)
  - `$135,001 – $190,000`: `$31,020 + (Taxable - 135,000) * 0.37` (37% marginal)
  - `$190,001+`: `$51,370 + (Taxable - 190,000) * 0.45` (45% marginal)
- Medicare Levy:
  - `Taxable > $34,027`: `Taxable * 0.02`
  - `$27,222 < Taxable <= $34,027`: `(Taxable - 27,222) * 0.10`
  - `<= $27,222`: `$0`
- `Total Annual Tax = round(IncomeTax + MedicareLevy)` | `Instant Write-Off Tax Cash Saved = max(0, TaxWithoutWriteOff - TotalAnnualTax)`
- `Monthly Tax Reserve = round(TotalAnnualTax / 12)` | `Quarterly ATO Reserve = MonthlyTaxReserve * 3`
- `GST Registration Required = (MonthlyRevenue * 12) >= 75,000`

### 6.2 Financial Runway & Vessel ETA
- `Disposable Surplus = MonthlyRevenue - (LivingCosts + BusinessOps) - MonthlyTaxReserve`
- `Monthly Boat Fund = max(0, round(DisposableSurplus * BoatFundPercent / 100))`
- `Remaining Boat Target = max(0, BoatTargetAud - CurrentEscrowAud)`
- `Months to Target`: `0` if remaining is `0`; `ceil(Remaining / MonthlyBoatFund)` if inflow `> 0`; else `null` (`Surplus required`).

### 6.3 Marine Solar & LiFePO4 Sizing
- Fridge Daily Wh: `fridgeWatts * (fridgeDutyPercent / 100) * 24`
- Inverter Overhead Wh:
  - Native 12V DC-DC mode: `round(rtxDailyWh * 0.12)` (inverter only active during RTX GPU hours)
  - Full AC Inverter mode: `round((miniPcWh + rtxWh + monitorWh + internetWh) * 0.14 + 18 * 14)`
- MPPT Daily Solar Harvest: `solarWatts * sunHours * 0.85`
- Usable LiFePO4 Capacity (85% DoD): `batteryAh * voltage * 0.85`
- Battery Autonomy Days: `usableBatteryWh / totalDailyConsumptionWh` (if consumption is `0`, return `null` / display `Standby`).
- Recommended MPPT Controller Amps: `max(20, ceil(((solarWatts / voltage) * 1.25) / 10) * 10)`.

### 6.4 Boat True Cost & MSQ 2026–27 Benchmarks
- `Mandatory Refit = haulout + antifoul + seacocks + rigging + safetyGear + qRegoInsurance`
- `Initial Upfront Float Cost = askingPrice + MandatoryRefit`
- `Recommended Safety Reserve = round(InitialUpfrontFloatCost * 1.20)`
- `Year-1 Total Cost = InitialUpfrontFloatCost + (monthlyStorage * 12)`
- Verified MSQ 2026–27 `6.01m–10.00m` registration: `$427.95/yr` standard (`$227.25/yr` eligible concession); digital registration with mandatory 150mm hull characters; QLD RMDL lifetime licence `$132.40` + `~$300–$500` BoatSafe course for `>4.5 kW` / `>6 hp`.

### 6.5 Escrow Ledger, Marine Survey Verdict & Deal Score
- **Escrow Running Totals:** Always sort ascending by `(date, id, insertionIndex)` to accumulate running balance; present newest-first in UI.
- **Marine Survey Verdict:** Any `BLOCKER` checkpoint with `FAIL` → `VETO`; else if `round((passCount / total) * 100) >= 75` and `failCount === 0` → `READY`; else `CAUTION`.
- **Deal Score:** `clamp(10, 99, round(((max(1, marketValue) - max(0, askingPrice)) / max(1, marketValue)) * 100 + 25))`.

---

## 7. Cross-Module Reactive Workflows

All state mutations must propagate automatically across dependent modules without manual page refresh:

1. **Outreach → Kanban → Overview:** Logging a daily outreach message updates the `X / 15` daily counter in Executive Overview and Executive Export; clicking **48h Follow-Up** appends a `NEXT` Kanban task.
2. **Service Proposal → Kanban & Escrow → Financial Runway & Boat Evaluator:** Clicking **Queue in Kanban** adds a `NOW` delivery task; clicking **Log Won (+35% split)** inserts a `CUSTOMER_REVENUE_SPLIT` escrow entry, recalculating Boat Evaluator's escrow gap, Financial Simulator's months-to-target, Executive Overview's Escrow KPI, and the Executive Export dossier simultaneously.
3. **Boat Target Sync:** Updating the target vessel budget in Boat Total-Cost Radar or Sailing HQ Escrow updates progress bars and payoff ETA across Financial Simulator, Executive Overview, and Executive Export.
4. **Marine Survey → Executive Pulse & Export:** Marking any `BLOCKER` checkpoint `FAIL` immediately turns the Executive Overview Marine Survey card and the offline Export Dossier verdict to `VETO`.
5. **AI Dispatcher → Kanban:** Pushing AI-generated tasks immediately increments the Executive Overview Kanban queue.

---

## 8. Portability, Backup & Offline Export Requirements

1. **Full Workspace Backup & Restore (JSON):**
   - Exports all allowlisted operator state keys under a versioned envelope (`schemaVersion: 2`, `exportedAt`, `app`, `data`).
   - Import enforces a hard `2 MB` size limit before parsing, rejects non-allowlisted keys, recursively strips prototype-polluting keys (`__proto__`, `constructor`, `prototype`) across all nesting depths (clamping recursion depth to `<= 10` and array lengths to `<= 500`), and verifies runtime value shape (array vs. object vs. primitive) per key before writing.
2. **Executive Dashboard & Roadmap Offline Package (`.PDF`, `.MD` & `.JSON`):**
   - Versioned schema (`schemaVersion: 1`, `packageType: "ausai-executive-roadmap-review"`).
   - Independently toggleable sections: Executive Summary, Live Operational Pulse (including Kanban, Today's Actions, 7-Day Sprint completion %, Escrow, Storage, FY 2026–27 Runway with Instant Asset Write-Off capex & tax savings, Marine Survey Verdict, and Outbound Pipeline), and Execution Roadmap (rendering `[x]`/`[ ]` checkboxes for both Today's Actions and the 7-Day Blueprint).
   - Instant preview (including A4 PDF page outline), clipboard copy (with resilient fallback), and instant on-device timestamped file download without server uploads or browser print popups.
3. **Module-Specific Client-Side PDF, CSV & Script Exports:**
   - **Client-Side A4 Vector PDF Reports (5 Surfaces):** Executive Overview & Roadmap Dossier, Client Proposal (supporting deterministic, custom call-notes, and AI-tailored scopes), Marine Survey Scorecard (with `VETO` blocker callout and MSQ safety matrix), Vessel True-Cost & Escrow Gap Report, and Off-Grid Solar & LiFePO4 Specification — all generated locally on-device with selectable typography, repeating multi-page table headers, and running page footers.
   - Formula-safe RFC 4180 CSV exports (Outreach Log, Financial Projection) neutralizing leading `=`, `+`, `-`, `@`, tabs, and carriage returns even when preceded by whitespace.
   - Markdown reports (Client Proposal, Vessel True-Cost Report, Marine Survey Report with MSQ safety matrix, Solar Power Spec).
   - JSONL audit log & read-only SHA-256 duplicate scanner script (Safe Deduplication).
   - Sanitized downloadable local scripts (C: Storage Triage, Lovable Codebase Extraction, Music Video Reuse).

---

## 9. Non-Functional Requirements

### 9.1 Security & Privacy
- **Zero Client Secrets:** All AI provider credentials stay strictly on a server-side proxy; the client UI never requests, displays, or stores API keys.
- **Request Hardening:** Enforce `Content-Type: application/json` (`415` on non-JSON `POST`), `Cache-Control: no-store` on all API responses, `256 KB` maximum request body size on AI endpoints (returning structured `413` errors), strict input length clamping, per-client sliding-window rate limiting (`30 req/min` with limit, remaining, reset epoch, and `Retry-After` headers), and clean JSON error boundaries (`400`/`404`/`500`) without leaking stack traces.
- **Public-Only External Links:** Both backend grounded-search results and client-side external links must normalize trailing dots, reject embedded `user:pass@` URL credentials, reject non-HTTP(S) schemes (`javascript:`, `data:`, `vbscript:`), and block all private/loopback (including decimal, octal, and expanded IPv6 forms)/link-local/CGNAT/IPv6-ULA/IPv4-mapped-IPv6/local hostnames.
- **Safe Script Generation & Rendering:** Never inject untrusted raw markup into the UI; strictly sanitize user- or backup-supplied filenames, timestamps, repository slugs, and single-line comments before emitting any downloadable local automation script.
- **Australian Privacy Principles (APPs) & December 2026 ADM Transparency:** Client records remain local to the operator's device by default; only explicit user-triggered AI tailoring prompts leave the device, aligning with APP 1.7–1.9 transparency standards and zero public-model training commitments.

### 9.2 Visual Design, Responsiveness & Accessibility
- **Visual Direction:** High-contrast dark tactical operations theme (deep slate/zinc surfaces, emerald primary accent for cash/verified/ready states, cyan for marine/solar telemetry, amber for cautions, red exclusively for `BLOCKER`/`VETO` alerts).
- **Typography:** Clean geometric sans-serif for interface prose; tabular-numeral monospace for every currency figure, watt-hour reading, percentage, date, and counter.
- **Layout:** Persistent collapsible sidebar on desktop (`>= 1024px`), clean slide-over dialog drawer on mobile (`< 1024px`) dismissible via `Escape` or backdrop click, zero horizontal overflow down to `390px` viewport width.
- **Accessibility:** Keyboard-only navigation throughout, high-contrast focus outlines (`:focus-visible`), `Escape` + backdrop dismissal with dialog semantics on all modals and mobile drawers, `aria-pressed` states on toggles/filters, and respect for `prefers-reduced-motion`.

---

## 10. Acceptance Criteria

1. All 19 modules load without runtime errors, broken links, or zero-division anomalies (`NaN`/`Infinity`).
2. All 8 deterministic calculation engines match verified FY 2026–27 ATO, MSQ 2026–27, LiFePO4 solar, escrow chronological, and marine survey `BLOCKER` VETO test vectors to 100% accuracy.
3. Cross-module mutations (Outreach → Kanban, Proposal Won → Escrow → Financial Runway → Executive Overview, Survey Blocker → Executive VETO) reflect immediately without page reload.
4. Exporting and re-importing a Workspace Backup JSON restores all allowlisted keys cleanly while rejecting oversized (`>2 MB`), malformed, unknown, wrong-shaped, or prototype-polluting payloads.
5. Exporting the Executive Dashboard & Roadmap Package produces valid client-side A4 PDF, Markdown, and structured JSON matching the live operational state, and all 4 module-specific PDF generators (Client Proposal, Marine Survey Scorecard, Vessel True-Cost Report, Solar & Power Spec) download valid multi-section A4 PDFs directly on-device.
6. All AI endpoints enforce payload caps (`413`), malformed payload validation (`400`), rate limiting (`429` + headers), unknown route handling (`404`), and public-only URL filtering on grounded citations.
7. Desktop (`1440×900`) and mobile (`390×844`) layouts render cleanly with zero horizontal overflow and zero console errors.
