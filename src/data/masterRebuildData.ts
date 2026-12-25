import { 
  ClassifiedItem, 
  KanbanTask, 
  ServiceTier, 
  BoatScenario, 
  DayPlan, 
  PublicEpisode, 
  RevenueLadderStep 
} from '../types';

export const EXECUTIVE_SUMMARY = {
  coreMotto: "They took the equipment. They didn't take the knowledge.",
  rebuildThesis: "Rebuilding an Australian AI/IT enterprise and off-grid sailing headquarters starting from $0 working capital by converting 25+ years of systems, troubleshooting, automation, and AI expertise into high-margin SME cash flow, utilizing open-source free tiers and corporate e-waste leverage.",
  primaryObjective: "Cash flow → Hardware baseline → AusAI client roster → Solar mobile sailing headquarters → Autonomous lifestyle and business sovereignty.",
};

export const CLASSIFIED_MARKET_EVIDENCE: ClassifiedItem[] = [
  {
    classification: 'VERIFIED FACT',
    title: 'Australian Government ARM Hub AI Adopt Centre (Brisbane)',
    detail: 'Part of the federal AI Adopt Program, the ARM Hub AI Adopt Centre at 53 Holland Street, Northgate QLD 4013 provides free specialist AI readiness assessments, co-design workshops, tech demonstrations, and adoption roadmaps to eligible Australian SMEs.',
    sourceOrBasis: 'business.gov.au / aiadopt.ai',
    dateVerified: '2026-12-10'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'Queensland Manufacturing AI Uplift Trial Program (ARM Hub Co-Funding)',
    detail: 'Backed by a $750,000 Queensland state investment delivered via ARM Hub Northgate, targeting Queensland manufacturers (5–500 staff) with 80% co-funding in sovereign cloud infrastructure and ARM Hub engineering services on $150k–$250k flagship projects (20% SME contribution). Initial trial EOIs closed November 2026; ongoing free ARM Hub AI Adopt Centre workshops remain open.',
    sourceOrBasis: 'Business Queensland / ARM Hub Northgate',
    dateVerified: '2026-12-11'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'CSIRO & Business Queensland "Innovate to Grow" (Digital & AI)',
    detail: 'Recurring program open to Queensland-based SMEs connecting local businesses with research specialists and universities to validate technical feasibility and digital/AI commercial pathways.',
    sourceOrBasis: 'csiro.au / business.qld.gov.au',
    dateVerified: '2026-12-11'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'ATO 2026–27 Resident Sole Trader Tax Rates & GST Threshold',
    detail: 'From 1 July 2026, Australia\'s lowest resident tax bracket ($18,201–$45,000) dropped from 16% to 15% ($0–$18,200 nil; $45,001–$135,000 at 30%), plus 2% Medicare levy. GST registration becomes mandatory at $75,000 annual gross turnover.',
    sourceOrBasis: 'Australian Taxation Office (ato.gov.au) FY 2026–27',
    dateVerified: '2026-12-11'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'ATO Permanent $20,000 Instant Asset Write-Off (Effective 1 July 2026)',
    detail: 'Under the Treasury Laws Amendment (Tax Reform No. 2) Act 2026, the $20,000 per-asset Instant Asset Write-Off for small businesses and sole traders (< $10M aggregated turnover using simplified depreciation) became permanent law from 1 July 2026. Both new and second-hand eligible assets strictly under $20,000 each (e.g., refurbished AI workstation, RTX GPU, Starlink/LiFePO4 mobile office power gear) can be deducted immediately once first used or installed ready for use by 30 June 2027; the 5-year opt-out lock-out rule also remains suspended until 30 June 2027.',
    sourceOrBasis: 'Australian Taxation Office (ato.gov.au) / Treasury Laws Amendment Act 2026',
    dateVerified: '2026-12-24'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'QLD $10M Small Business AI Program & Construction Business Advancement Grant ($5,000)',
    detail: 'Legacy Queensland Business Basics & Business Boost rounds remain closed. State support shifted to a $10M Small & Family Business AI Program plus targeted sector funding including the Construction Business Advancement Grant (CBAG), offering up to $5,000 (ex GST) for QLD building/construction SMEs covering catalogued software, digital tools, and AI/Microsoft Copilot training (open until May 2027 or until funds are exhausted). High-growth ventures can also explore Skills to Scale, Queensland Pathway to Market, and BEDA local advisory networks.',
    sourceOrBasis: 'Business Queensland / Ministerial Statements (business.qld.gov.au)',
    dateVerified: '2026-12-24'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'QLD Small Business Security Grants ($1,500–$20,000, Closes 23 Apr 2027) — Physical Only',
    detail: 'Under Queensland\'s Secure Communities Partnership Program, eligible QLD small/family businesses (active ABN, GST-registered, <=19 employees, <=$10M turnover) can claim $1,500–$20,000 (ex GST, 50% cash co-contribution on $3k–$40k projects) before 5:00 pm on 23 April 2027. Crucial scope rule: covers physical/site and work-vehicle security (CCTV, alarms, access control, lighting, shutters) — NOT software, firewalls, or IT cyber security. Direct cyber clients to ACSC guidance and Mentoring for Growth instead.',
    sourceOrBasis: 'Business Queensland Secure Communities Partnership Program (business.qld.gov.au)',
    dateVerified: '2026-12-24'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'Maritime Safety Queensland 2026–2027 Standard & Concession Registration',
    detail: 'MSQ recreational registration for 6.01m–10.00m vessels (28ft–32ft sloops) is $427.95 AUD/yr standard ($401.40 rego + $26.55 DAF) or $227.25 AUD/yr for eligible concession card holders ($200.70 + $26.55 DAF). For 4.51–6.00m vessels: $257.90 standard / $142.25 concession. Registration is digital (no physical hull stickers), though 150mm hull ID characters remain mandatory.',
    sourceOrBasis: 'Maritime Safety Queensland (msq.qld.gov.au) / TMR 2026–2027',
    dateVerified: '2026-12-11'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'Moreton Bay MSQ Buoy Mooring Authority (~$133.57/m/yr) & Liveaboard Rules',
    detail: 'State-regulated MSQ buoy/pile mooring authorities cost approx. $133.57 per metre per year (~$1,202/yr or ~$100/mo for a 9m sloop), saving $5,650+/yr compared to commercial marina berths. Living aboard is not banned under QLD law, but vessels in Moreton Bay Marine Park must have compliant sewage/greywater holding tanks, avoid Green/No-Anchoring seagrass zones & shipping channels, and carry $10M+ public liability for commercial marinas/clubs.',
    sourceOrBasis: 'Maritime Safety Queensland / QPWS Moreton Bay Marine Park (2026)',
    dateVerified: '2026-12-13'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'MSQ Moreton Bay Compulsory Safety Gear (Smooth vs. Partially Smooth Waters)',
    detail: 'Smooth Waters (Brisbane River, canals, <0.5nm from land) require V-Sheet, lifejackets, fire extinguisher (if powered), and night torch; flares are optional. Partially Smooth Waters (open Moreton Bay inside Bribie/Moreton/Stradbroke) legally mandate 2 red hand-held flares + 2 orange smoke flares (3-year expiry) and Level 100+ PFDs. Beyond 2nm from any land, an AMSA-registered 406MHz digital EPIRB is compulsory (PLB permitted only on craft <6m).',
    sourceOrBasis: 'Maritime Safety Queensland (msq.qld.gov.au) 2026 Safety Equipment Schedule',
    dateVerified: '2026-12-13'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'Starlink Mini Australia: Roam 100GB ($85/mo) & 12V DC-DC Power Draw (16–25W)',
    detail: 'Starlink replaced its legacy 50GB AU tier with Roam 100GB at $85 AUD/mo (100GB high-speed + unlimited low-speed), Roam Unlimited at $210 AUD/mo, and Standby Mode at $15 AUD/mo. Hardware sells for $289–$599 AUD on AU promos. Steady-state draw is 16–25W (~1.3–2.0A @ 12V DC; ~60W boot spike), requiring a 12V→20V (100W / 5A) USB-C PD boost regulator for reliable native DC-DC operation without a 240V inverter.',
    sourceOrBasis: 'Starlink Australia (starlink.com) & AU 12V Marine Benchmarks (Dec 2026)',
    dateVerified: '2026-12-13'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'ATO FY 2026–27 Quarterly BAS & PAYG Due Dates + Instant Write-Off Timing Rule',
    detail: 'Quarterly sole-trader BAS/PAYG deadlines for FY 2026–27: Q1 (Jul–Sep) 28 Oct 2026; Q2 (Oct–Dec) 1 Mar 2027 (28 Feb falls on Sunday — no 2-week agent/myGov extension); Q3 (Jan–Mar) 28 Apr 2027; Q4 (Apr–Jun) 28 Jul 2027. Online myGov self-lodgers receive an automatic 2-week extension on Q1, Q3, and Q4. Instant Asset Write-Off assets (<$20k each) must be first used or installed ready for use by 30 June 2027; keep digital receipts for 5 years.',
    sourceOrBasis: 'Australian Taxation Office (ato.gov.au) FY 2026–27 Lodgment Schedule',
    dateVerified: '2026-12-13'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'Australia Privacy Act (10 Dec 2026 ADM Transparency Rules & Statutory Tort)',
    detail: 'From 10 December 2026, APP 1.7–1.9 requires APP entities using AI/automated computer programs for significant decisions to disclose those uses in their privacy policy. Small businesses (<$3M turnover) remain generally exempt EXCEPT health/allied health/childcare/gyms holding medical data, data traders, or Commonwealth subcontractors — and the new statutory tort for serious invasions of privacy applies regardless of turnover. Strong commercial catalyst for AusAI local Ollama/RAG private deployments.',
    sourceOrBasis: 'OAIC / Privacy and Other Legislation Amendment Act 2024 (Commenced 10 Dec 2026)',
    dateVerified: '2026-12-13'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'ATO Payday Super (1 Jul 2026), 12% SG & FY 2026–27 $32,500 Sole Trader Super Cap',
    detail: 'Payday Super commenced 1 July 2026 requiring employers to pay 12% Superannuation Guarantee (SG) on qualifying earnings every payday (received within 7 business days). Sole traders are NOT legally required to pay themselves compulsory SG, but can make tax-deductible personal super contributions up to $32,500/yr in FY 2026–27 (up from $30,000, plus 5-year carry-forward if total super balance <$500k) by lodging a Notice of Intent (NOI) and receiving fund acknowledgment before lodging their tax return (taxed at 15% inside super).',
    sourceOrBasis: 'Australian Taxation Office (ato.gov.au) Payday Super & FY 2026–27 Caps',
    dateVerified: '2026-12-13'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'Queensland MSQ Recreational Marine Driver Licence (RMDL) $132.40 Lifetime Fee',
    detail: 'In Queensland, a Recreational Marine Driver Licence (RMDL) is required to operate any recreational vessel powered by an engine >4.5 kW (>6 hp). The official TMR/MSQ government licence issue fee is $132.40 AUD one-time (valid for life with zero annual renewal fees; PWCL jet-ski endorsement is also $132.40). Private Moreton Bay/Brisbane BoatSafe courses cost ~$300–$500 boat-only (total ~$430–$630); BoatSafe competency statements stay valid for 6 months.',
    sourceOrBasis: 'Maritime Safety Queensland / TMR Queensland (msq.qld.gov.au, Dec 2026)',
    dateVerified: '2026-12-13'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'Moreton Bay Marina & Liveaboard Berth Economics',
    detail: 'Moreton Bay Boat Club (Scarborough) lists monthly wet berths for 10m vessels starting at $571.00 AUD/month (subject to liveaboard board approval). Scarborough Marina and Horizon Shores (Pacific Point Marina) manage active liveaboard quotas with dedicated amenities.',
    sourceOrBasis: 'Moreton Bay Boat Club / Scarborough Marina Published Schedules',
    dateVerified: '2026-10-03'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'OpenRouter Free Model Roster & Quota Limits',
    detail: 'OpenRouter enforces a shared 20 Requests Per Minute (RPM) cap across :free models, with 50 requests/day for accounts under $10 lifetime credit purchase or 1,000 requests/day after a one-time $10 top-up (resets 00:00 UTC; failed responses count toward quota).',
    sourceOrBasis: 'OpenRouter API Documentation & Rate Limits',
    dateVerified: '2026-12-10'
  },
  {
    classification: 'VERIFIED FACT',
    title: '8GB VRAM Local Ollama Coding Stack (qwen3.5:9b, gemma4:e4b, qwen2.5-coder:7b)',
    detail: 'An 8GB VRAM GPU (RTX 4060 / 3070) safely fits 4GB–6.6GB Q4_K_M quantized models without spilling to slow system RAM. Recommended late-2026 local baseline: qwen3.5:9b (~6.6GB, 8K–16K context) or gemma4:e4b (~6.6GB) for high-reasoning scripting and tool calling, paired with qwen2.5-coder:7b (~4.7GB) or llama3.1:8b (~4.9GB) for zero-lag IDE FIM autocomplete alongside browser/Docker workloads.',
    sourceOrBasis: 'Ollama 8GB VRAM Local Benchmarks (Dec 2026)',
    dateVerified: '2026-12-24'
  },
  {
    classification: 'VERIFIED FACT',
    title: 'Substation33 Logan E-Waste & Refurbished Hardware',
    detail: 'Substation33 (31 Mary Street, Kingston + Meadowbrook/Slacks Creek hubs; (07) 3826 1533; info@substation33.com.au) is a Logan social enterprise recycling e-waste, supplying affordable refurbished desktops/laptops via Refurb IT, and running hands-on hardware workshops.',
    sourceOrBasis: 'substation33.com.au / yfs.org.au',
    dateVerified: '2026-12-10'
  },
  {
    classification: 'CURRENT LISTING',
    title: 'Project Cruising Sloops in Queensland Waters ($1,500 - $10,000)',
    detail: 'Current market listings on BoatsOnline and Gumtree include a 1957 Hinckley 36ft Sloop project in QLD for $1,500 and Adams 31/35 steel and GRP cruisers between $4,000 - $10,000 needing interior/rigging restoration.',
    sourceOrBasis: 'BoatsOnline.com.au & Gumtree QLD',
    dateVerified: '2026-10-02'
  },
  {
    classification: 'ESTIMATE',
    title: 'True Cost to Float a "Free" Boat in Moreton Bay',
    detail: 'A free 28-32ft yacht requiring immediate slipway haulout, pressure wash, antifouling, seacock replacements, rigging safety check, and trailer/towing costs minimum $3,200 - $6,500 before it is safe and legally compliant.',
    sourceOrBasis: 'Marine surveyor benchmarks & Brisbane boatyard slipway fee schedules',
    dateVerified: '2026-10-02'
  },
  {
    classification: 'RECOMMENDATION',
    title: 'Never Accept a Free Boat Without a Pre-Haulout Survey',
    detail: 'A free Osmosis-riddled or rotten wooden hull becomes an immediate $5,000 disposal liability charged to your name by the marina or port authority. Target solid GRP (fiberglass) production hulls (Compass 28, Duncanson 29, Adams 31).',
    sourceOrBasis: 'AusAI Maritime Risk Advisory',
    dateVerified: '2026-10-02'
  }
];

export const SERVICE_CATALOGUE: ServiceTier[] = [
  // $0 - $100 Tier
  {
    id: 'srv-001',
    tier: '$0 - $100',
    name: 'SME AI Quick-Start & Team Prompt Setup',
    priceAud: 95,
    turnaround: '90 Minutes',
    idealCustomer: 'Local trades, sole traders, bookkeeping/consulting solos',
    problemSolved: 'Staff wasting hours drafting emails, quoting templates, and summarising customer calls.',
    deliverables: [
      'Tailored system prompts for quotes and customer inquiries',
      'Browser shortcut setup & mobile app sync',
      '30-minute 1-on-1 walk-through showing live drafting',
      'Cheat-sheet PDF of safe AI inputs'
    ],
    toolsUsed: ['Gemini Free / Claude Free / ChatGPT Free', 'Google Docs', 'Browser extensions'],
    immediateActionablePitch: 'Hi [Name], I noticed you handle all quote inquiries manually. I can set up a custom AI drafting assistant on your computer in 60 minutes for $95 that turns rough voice notes or SMS into clean quotes.'
  },
  {
    id: 'srv-002',
    tier: '$0 - $100',
    name: 'DNS, Domain & Google Workspace Health Check',
    priceAud: 85,
    turnaround: '60 Minutes',
    idealCustomer: 'Local Brisbane businesses suffering from emails hitting spam',
    problemSolved: 'SPF, DKIM, DMARC misconfigurations causing quote emails to land in spam folders.',
    deliverables: [
      'Full DNS audit (SPF/DKIM/DMARC inspection)',
      'Correction of missing records in domain registrar',
      'Mail delivery deliverability test report'
    ],
    toolsUsed: ['MXToolbox', 'Cloudflare DNS / CPanel', 'Open-source mail diagnostic tools'],
    immediateActionablePitch: 'Are your customer quotes landing in spam? 9 out of 10 times it is a simple 3-line DNS record fix. I will audit and fix it today for $85 flat.'
  },
  {
    id: 'srv-003',
    tier: '$0 - $100',
    name: 'PC & Laptop Storage De-clutter & Tune-Up',
    priceAud: 75,
    turnaround: '75 Minutes',
    idealCustomer: 'Tradies or small business owners with C: drive 99% full',
    problemSolved: 'Computer freezing, unable to update Windows, slow boot times.',
    deliverables: [
      'Safe temp, cache, and old Windows update purge',
      'Relocation of large download/video folders to secondary/external drive',
      'Startup programs optimization'
    ],
    toolsUsed: ['WizTree / TreeSize Free', 'Windows Disk Cleanup', 'Native PowerShell scripts'],
    immediateActionablePitch: 'Is your workstation crawling or complaining that C: drive is full? I will clean 30-80GB of junk files remotely or on-site in an hour for $75.'
  },

  // $100 - $500 Tier
  {
    id: 'srv-004',
    tier: '$100 - $500',
    name: 'Automated Lead-to-SMS Tradie Workflow',
    priceAud: 350,
    turnaround: '24 Hours',
    idealCustomer: 'Electricians, plumbers, mobile mechanics, roofers',
    problemSolved: 'Tradies miss leads while on the tools; customers call the next guy within 5 minutes.',
    deliverables: [
      'Self-hosted or cloud n8n automation linking website form/Facebook lead to instant SMS alert',
      'Automated instant polite reply to client with estimated response time',
      'Lead automatically logged to Google Sheet or Notion CRM'
    ],
    toolsUsed: ['n8n (Self-hosted or free tier)', 'Twilio / SMS Gateway API', 'Google Sheets'],
    immediateActionablePitch: 'When you are up on a ladder, a new job inquiry waits hours. We set up an instant auto-responder that texts the customer in 10 seconds and logs the job to your phone for $350.'
  },
  {
    id: 'srv-005',
    tier: '$100 - $500',
    name: 'Private Business Document Search & Knowledge Base (RAG)',
    priceAud: 480,
    turnaround: '48 Hours',
    idealCustomer: 'Law firms, property managers, engineering consultancies, compliance shops',
    problemSolved: 'Staff spend 45 minutes searching hundreds of PDFs, contracts, and manuals for one clause.',
    deliverables: [
      'Offline/private vector search system running on local or secure cloud storage',
      'Indexed repository of up to 500 company documents',
      'Simple web UI to ask questions in plain English and receive cited answers'
    ],
    toolsUsed: ['Ollama / Qwen / Claude API', 'ChromaDB or SQLite-vec', 'Streamlit / Open-WebUI'],
    immediateActionablePitch: 'Stop manually searching 200-page policy manuals and old job files. We build an internal search bot that answers employee questions with exact citations in 2 seconds for $480.'
  },
  {
    id: 'srv-006',
    tier: '$100 - $500',
    name: 'AusAI Small Business AI Readiness Audit & Roadmap',
    priceAud: 290,
    turnaround: '24 Hours',
    idealCustomer: 'SME owners overwhelmed by AI noise looking for practical, non-hype savings',
    problemSolved: 'Owners spending money on useless SaaS subscriptions without measurable ROI.',
    deliverables: [
      'Audit of existing software stack and recurring monthly SaaS costs',
      'Identification of 3 high-impact automation targets',
      'Actionable step-by-step implementation roadmap with cost-benefit analysis'
    ],
    toolsUsed: ['Custom Audit Framework', 'SaaS benchmark database'],
    immediateActionablePitch: 'No hype, no buzzwords. A 25-year IT veteran reviews your day-to-day workflow, eliminates bloated software fees, and outlines the exact 3 AI tools that will save your team 10 hours a week.'
  },

  // $500 - $2,000+ Tier
  {
    id: 'srv-007',
    tier: '$500 - $2,000+',
    name: 'Complete Local AI Private Workstation Deployment',
    priceAud: 1450,
    turnaround: '3 - 5 Days',
    idealCustomer: 'Accounting firms, medical practices, legal chambers needing 100% confidential AI',
    problemSolved: 'Clients cannot upload sensitive data to public cloud AI due to Australian Privacy Act compliance.',
    deliverables: [
      'Turnkey local AI deployment on client hardware or dedicated Linux box',
      'Ollama/Qwen/Llama local models with zero data transmission to third parties',
      'Multi-user intranet chat UI with role-based access control',
      'Full staff training session and 30-day warranty'
    ],
    toolsUsed: ['Ollama', 'Open-WebUI', 'Docker', 'Linux / Windows Pro', 'RTX hardware'],
    immediateActionablePitch: 'Get the full power of advanced AI while keeping 100% of client financial and medical records physically inside your own office. Fully compliant with Australian Privacy Principles.'
  },
  {
    id: 'srv-008',
    tier: '$500 - $2,000+',
    name: 'Multi-Channel Autonomous Content & Social Engine',
    priceAud: 1250,
    turnaround: '3 Days',
    idealCustomer: 'Creators, musicians, local brands, tourism operators',
    problemSolved: 'Need constant video and social output but cannot afford an agency or full-time video editor.',
    deliverables: [
      'Automated pipeline slicing existing 16:9 videos into 9:16 vertical shorts (1-3s hook cuts)',
      'Automated Whisper subtitles, audio leveling, and metadata generation',
      'Queue management dashboard for scheduled approvals'
    ],
    toolsUsed: ['FFmpeg', 'Whisper', 'Python scripts', 'n8n', 'Google Drive API'],
    immediateActionablePitch: 'Turn your existing video catalogue into 50+ high-impact vertical micro-clips for YouTube, TikTok, and Reels automatically without paying a $3,000/month media agency.'
  },

  // Retainers
  {
    id: 'srv-009',
    tier: 'Monthly Retainer',
    name: 'AusAI Monthly Systems & Automation Retainer',
    priceAud: 'From $190 / mo',
    turnaround: 'Ongoing Monthly',
    idealCustomer: 'Small businesses with 2-15 staff needing fractional IT + AI leadership',
    problemSolved: 'Full-time IT manager costs $120k+/yr; ad-hoc fixes lead to downtime and broken workflows.',
    deliverables: [
      'Priority troubleshooting & backup monitoring',
      'Maintenance and updates of all n8n automations & AI tools',
      'Monthly 1-hour strategic efficiency review',
      'Up to 3 hours of ad-hoc workflow adjustments per month'
    ],
    toolsUsed: ['Uptime Kuma', 'n8n', 'Remote Desktop / AnyDesk', 'GitHub / Docker'],
    immediateActionablePitch: 'Your on-call 25-year IT veteran and AI systems specialist for less than the cost of a daily cup of coffee.'
  }
];

export const FREE_TECH_STACK = [
  {
    category: 'AI Inference & Orchestration',
    tool: 'Ollama + OpenRouter Free Tier',
    license: 'Open Source / MIT',
    localOrCloud: 'Hybrid Local / Cloud Fallback',
    cost: '$0',
    role: 'Runs qwen3.5:9b, gemma4:e4b, or qwen2.5-coder:7b (Q4_K_M) locally on RTX 4060 8GB VRAM; routes overflow reasoning to OpenRouter free models.',
    installCmd: 'ollama pull qwen3.5:9b && ollama pull qwen2.5-coder:7b'
  },
  {
    category: 'Autonomous Agents',
    tool: 'Paperclip (Commander) + OpenClaw / Hermes (Operator)',
    license: 'Open Source',
    localOrCloud: 'Local Node.js / Python',
    cost: '$0',
    role: 'Executes browser tasks, file management, research synthesis, and workflow dispatching.',
    installCmd: 'git clone https://github.com/... && npm install'
  },
  {
    category: 'Coding Assistants',
    tool: 'Gemini CLI + OpenCode / Kilo Code',
    license: 'Free Tier / Open Source',
    localOrCloud: 'Local Terminal CLI',
    cost: '$0',
    role: 'Generates TypeScript, shell scripts, FFmpeg pipelines, and database migrations with zero monthly subscriptions.',
    installCmd: 'npm install -g @google/gemini-cli'
  },
  {
    category: 'Workflow Automation',
    tool: 'n8n (Self-Hosted Community Edition)',
    license: 'Fair-code / Sustainable Use',
    localOrCloud: 'Local Docker container',
    cost: '$0 (Self-hosted)',
    role: 'Glues webhooks, Google Drive, email alerts, Twilio SMS, and database triggers without Zapier subscription fees.',
    installCmd: 'docker run -d --name n8n -p 5678:5678 -v ~/.n8n:/home/node/.n8n n8nio/n8n'
  },
  {
    category: 'Media & Audio Analysis',
    tool: 'FFmpeg + OpenAI Whisper + Demucs Stem Separator',
    license: 'LGPL / MIT / MIT',
    localOrCloud: '100% Local CLI & Python',
    cost: '$0',
    role: 'Batch extracts video metadata, transcribes audio to SRT, isolates vocal/instrumental stems for music video synchronization.',
    installCmd: 'winget install Gyan.FFmpeg && pip install openai-whisper demucs'
  },
  {
    category: 'Database & Object Store',
    tool: 'PostgreSQL + pgvector / SQLite-vec + MinIO',
    license: 'PostgreSQL License / Apache 2.0',
    localOrCloud: 'Local Docker or Native Process',
    cost: '$0',
    role: 'Relational data, vector embeddings for RAG, S3-compatible local asset storage.',
    installCmd: 'docker run -d --name postgres -p 5432:5432 -e POSTGRES_PASSWORD=ausai postgres:16'
  }
];

export const SAFE_DEDUPLICATION_STAGES = [
  {
    stage: 1,
    name: 'Detect',
    description: 'Calculates SHA-256 bit-level hashes for exact duplicates and pHash / Perceptual Hashes for images and video keyframes. No files are altered.'
  },
  {
    stage: 2,
    name: 'Explain',
    description: 'Generates plain-English comparison cards showing dimensions, duration, bitrate, file path, creation date, and hash match percentage.'
  },
  {
    stage: 3,
    name: 'Group',
    description: 'Aggregates matching clusters into unified project sets (e.g. "Tellemthatsme_MusicVideo_Render_v1 vs v2").'
  },
  {
    stage: 4,
    name: 'Recommend',
    description: 'Algorithms flag the canonical best version (highest resolution, original creation timestamp, uncompressed bitrate).'
  },
  {
    stage: 5,
    name: 'Preview',
    description: 'Side-by-side UI preview with synchronized video scrubber and zoomable image inspector.'
  },
  {
    stage: 6,
    name: 'User Approves',
    description: 'Explicit manual confirmation required. Zero automatic or silent deletion.'
  },
  {
    stage: 7,
    name: 'Quarantine Move',
    description: 'Files are moved to an isolated directory (e.g. X:\\ai\\quarantine\\YYYY-MM-DD\\) with an absolute rollback path preserved.'
  },
  {
    stage: 8,
    name: 'Verify',
    description: 'SHA-256 verified at destination before source pointer is unlinked. Audit ledger written to SQLite and JSONL.'
  },
  {
    stage: 9,
    name: 'Optional Purge',
    description: 'Quarantine files retained for 30 days minimum before any physical disk purge is offered.'
  }
];

export const BOAT_SCENARIOS: BoatScenario[] = [
  {
    scenario: 'Scenario A ($0 Trap)',
    name: 'Abandoned / Marina Arrears "Free" Yacht',
    priceRangeAud: '$0 Initial Asking',
    hullType: 'Timber or neglected early GRP (30-36ft)',
    typicalDefects: [
      'Delamination, rot or extensive blister osmosis',
      'Expired standing rigging (>10-15 years old - uninsurable)',
      'Seized inboard diesel with rusted heat exchanger',
      'Thousands in unpaid marina fees or council removal orders'
    ],
    immediateCostsAud: 4500,
    restorationCostAud: 18000,
    totalToFloatUsableAud: 22500,
    verdict: 'FINANCIAL POISON. The owner is offloading their disposal liability onto you. If it sinks or leaks, port authorities charge YOU.',
    riskRating: 'EXTREME',
    recommendation: 'Refuse unless survey confirms pristine GRP hull and zero inherited marina debt.'
  },
  {
    scenario: 'Scenario B ($2k - $5k Budget Pick)',
    name: 'Solid Fiberglass Pocket Cruiser (Compass 28, Triton 28, Duncanson 29)',
    priceRangeAud: '$2,500 - $4,800',
    hullType: 'Heavy hand-laid solid GRP (no core to rot)',
    typicalDefects: [
      'Tired cosmetic interior and outdated cushion upholstery',
      'Inboard engine needs overhaul (can use 9.9hp high-thrust outboard on bracket)',
      'Electronics vintage / non-functional',
      'Standing rigging nearing replacement age'
    ],
    immediateCostsAud: 2200,
    restorationCostAud: 4500,
    totalToFloatUsableAud: 9200,
    verdict: 'SWEET SPOT FOR REBUILD. Compass 28 and Duncanson hulls are virtually indestructible Australian legends. Outboard bracket eliminates $8k diesel engine rebuild.',
    riskRating: 'MODERATE',
    recommendation: 'TARGET THIS CATEGORY. Inspect hull moisture, bulkhead bonds, and deck compression under mast step.'
  },
  {
    scenario: 'Scenario C ($5k - $10k Ready Cruiser)',
    name: 'Turnkey Proven Cruiser (Adams 31, Cavalier 32, Clansman 30)',
    priceRangeAud: '$6,500 - $9,500',
    hullType: 'Solid GRP or Steel round bilge',
    typicalDefects: [
      'Older standing rigging',
      'Older sail wardrobe (crispness lost but functional)',
      'Lead-acid batteries need replacement with LiFePO4'
    ],
    immediateCostsAud: 1500,
    restorationCostAud: 3200,
    totalToFloatUsableAud: 12200,
    verdict: 'FASTEST PATH TO LIVEABOARD HQ. Has functional galley, head, berths, and operable auxiliary power from day one.',
    riskRating: 'LOW',
    recommendation: 'Execute once AusAI cash flow reaches $3,000/month surplus.'
  }
];

export const SOLAR_CALCULATOR_DEFAULT = {
  miniPcWatts: 25,
  rtxWorkstationWatts: 140,
  rtxHoursPerDay: 2.5,
  monitorWatts: 28,
  starlinkOr5gWatts: 35,
  fridgeWatts: 42,
  fridgeDutyCycle: 0.35, // runs 35% of hour
  ledAndPumpsWatts: 15,
  solarPanelsWatts: 600, // 3x 200W panels
  peakSunHoursBrisbane: 5.2, // Brisbane annual average
  batteryCapacityAh: 300, // 12.8V LiFePO4 (3.84 kWh)
  systemVolts: 12.8
};

export const REVENUE_LADDER: RevenueLadderStep[] = [
  {
    milestone: 'First $10 - $50',
    targetAud: 50,
    exactOffer: 'Quick remote email deliverability & DNS SPF/DKIM check for local business',
    customerProfile: 'Sole trader or local plumber losing job quotes to spam filters',
    acquisitionChannel: 'Local Brisbane Facebook business groups / Gumtree Services',
    deliveryTimeHours: 0.75,
    grossMarginPercent: 100,
    reinvestmentSplit: '50% Food & phone credit, 50% Essential hardware/backup drive'
  },
  {
    milestone: 'First $100',
    targetAud: 100,
    exactOffer: 'AI Setup & Prompt Blueprint for Tradie Quoting (or PC Tune-Up)',
    customerProfile: 'Electrician or builder spending 2 hours every evening typing quotes',
    acquisitionChannel: 'Direct personal outreach / Local commercial trade suppliers bulletin',
    deliveryTimeHours: 1.5,
    grossMarginPercent: 100,
    reinvestmentSplit: '40% Survival, 30% Refurbished spare monitor, 30% Business domain/hosting'
  },
  {
    milestone: 'First $500',
    targetAud: 500,
    exactOffer: 'Tradie Lead-to-SMS n8n Automation or SME AI Readiness Audit',
    customerProfile: 'Brisbane roofer or boutique air-conditioning company missing online leads',
    acquisitionChannel: 'Warm referral from first $100 client + LinkedIn direct reach-out',
    deliveryTimeHours: 4,
    grossMarginPercent: 95,
    reinvestmentSplit: '35% Living expenses, 35% Workstation storage expansion, 30% Boat Fund'
  },
  {
    milestone: 'First $1,000',
    targetAud: 1000,
    exactOffer: 'Internal Document Search Assistant (RAG) or 2x Lead Automation packages',
    customerProfile: 'Boutique accounting practice or migration consultancy',
    acquisitionChannel: 'Demonstration video of RAG searching Australian legislation',
    deliveryTimeHours: 8,
    grossMarginPercent: 90,
    reinvestmentSplit: '30% Living buffer, 30% Professional Indemnity Insurance, 40% Boat Fund'
  },
  {
    milestone: 'First $5,000',
    targetAud: 5000,
    exactOffer: 'Private Local AI Server deployment + 3x monthly maintenance retainers',
    customerProfile: 'Multi-partner legal or healthcare clinic requiring Australian privacy compliance',
    acquisitionChannel: 'Targeted seminar / Chamber of Commerce guest presentation',
    deliveryTimeHours: 25,
    grossMarginPercent: 88,
    reinvestmentSplit: '25% Personal runway, 25% AusAI hardware infrastructure, 50% Boat Acquisition'
  },
  {
    milestone: 'Scale to $10,000/mo',
    targetAud: 10000,
    exactOffer: '10x Recurring Managed AI/IT Retainers ($350/mo) + 2x High-end RAG/Automation projects',
    customerProfile: 'Established Queensland SMEs with 5-25 staff',
    acquisitionChannel: 'Public build content series, YouTube authority, client case studies',
    deliveryTimeHours: 60,
    grossMarginPercent: 85,
    reinvestmentSplit: '30% Personal/Living, 30% Boat HQ full off-grid refit, 40% Emergency Reserve'
  }
];

export const SEVEN_DAY_PLAN: DayPlan[] = [
  {
    day: 1,
    title: 'Baseline Stabilization & Asset Inventory',
    timeCommitment: '6 Hours',
    cashRequiredAud: 0,
    exactTask: 'Audit current storage drives, configure X:\\ai\\ staging folder, test local RTX 4060 Ollama inference, and catalog existing code files.',
    expectedOutput: 'Cleaned system drive C: with >100GB free space, Ollama running Qwen 2.5 7B, and inventory of existing Lovable & ChatGPT scripts.',
    toolsNeeded: ['WizTree / PowerShell', 'Ollama', 'Notepad / VS Code'],
    successCondition: 'Ollama generates local responses; system drive C: usage stays below 75%.',
    actionScriptOrChecklist: [
      'Move all Downloads & temporary files to secondary drive',
      'Set OLLAMA_MODELS=X:\\ai\\ollama_models in Windows Environment Variables',
      'Run test script: ollama run qwen2.5:7b "Hello Australian IT"'
    ]
  },
  {
    day: 2,
    title: 'AusAI One-Page Digital Presence & Service Menu',
    timeCommitment: '7 Hours',
    cashRequiredAud: 0,
    exactTask: 'Deploy lightning-fast AusAI service landing page on Hostinger/GitHub Pages detailing 3 initial low-cost offers ($85 DNS check, $95 Tradie AI Quoter, $75 PC Tuneup).',
    expectedOutput: 'Live, mobile-responsive dark-mode service menu with direct WhatsApp/email contact button.',
    toolsNeeded: ['GitHub Pages / Hostinger Node', 'Vite / Tailwind CSS', 'Formspree / Mailto'],
    successCondition: 'Page loads in under 1 second on mobile phone with clickable contact trigger.',
    actionScriptOrChecklist: [
      'Define clear no-hype copy: "Practical AI & IT for Australian Small Business"',
      'List immediate pricing without hidden quotes ($85, $95, $290)',
      'Publish ABN & Brisbane contact details'
    ]
  },
  {
    day: 3,
    title: 'Customer Outreach Campaign (First 15 Local Contacts)',
    timeCommitment: '6 Hours',
    cashRequiredAud: 0,
    exactTask: 'Execute personalized direct outreach to 15 Brisbane tradies and small business owners offering the $95 Quote Assistant or $85 Spam Delivery Check.',
    expectedOutput: '15 sent tailored messages; minimum 2 active conversations or consultations booked.',
    toolsNeeded: ['Google Maps Brisbane search', 'Gmail', 'Phone SMS'],
    successCondition: 'At least 1 confirmed discovery call or booked $85-95 quick-turnaround job.',
    actionScriptOrChecklist: [
      'Search 10 local electricians / plumbers in Redlands / Brisbane South',
      'Check if their website contact form generates an automated confirmation',
      'Send direct, helpful message highlighting lead drop-off and quote delay solutions'
    ]
  },
  {
    day: 4,
    title: 'Equipment Recovery & E-Waste Scouting',
    timeCommitment: '5 Hours',
    cashRequiredAud: 0,
    exactTask: 'Contact Substation33 in Logan and browse local Gumtree/FB Marketplace "Free" electronics sections for backup monitors, cables, and 12V solar equipment.',
    expectedOutput: 'Identified 2 viable free/low-cost hardware pickups; contact made with Substation33 workshop team.',
    toolsNeeded: ['Gumtree Alerts', 'Facebook Marketplace', 'Phone call to Logan recycler'],
    successCondition: 'Shortlist of at least 1 free secondary monitor or solar panel candidate logged into Deal Radar.',
    actionScriptOrChecklist: [
      'Call Substation33 Kingston to enquire about refurbished IT gear and volunteer exchange',
      'Set automated Gumtree keyword alert: "free computer", "free monitor", "boat project Brisbane"',
      'Log findings into AusAI Equipment Radar'
    ]
  },
  {
    day: 5,
    title: 'Safe Deduplication & Drive Uploader Pipeline Setup',
    timeCommitment: '7 Hours',
    cashRequiredAud: 0,
    exactTask: 'Build and verify the 9-stage Python/Node deduplication script and resumable Google Drive upload worker on local files.',
    expectedOutput: 'Working script that scans a test folder, computes SHA-256 hashes, logs actions to SQLite, and safely isolates duplicates to quarantine.',
    toolsNeeded: ['Python 3.11 / Node.js', 'SQLite', 'FFmpeg', 'Google Drive API'],
    successCondition: 'Zero files deleted; audit trail JSONL generated; quarantine folder correctly populated.',
    actionScriptOrChecklist: [
      'Initialize SQLite audit database table: files(hash, original_path, quarantine_path, timestamp)',
      'Test SHA-256 batch hasher against 10 sample video clips',
      'Verify undo script successfully restores quarantined files to exact original paths'
    ]
  },
  {
    day: 6,
    title: 'Music Video Reuse Engine & Tellemthatsme Content Test',
    timeCommitment: '6 Hours',
    cashRequiredAud: 0,
    exactTask: 'Run FFmpeg scene-detection and Whisper audio-alignment on 1 full-length Tellemthatsme music video to slice 10 vertical micro-clips (1-3s hooks).',
    expectedOutput: '10 crisp 9:16 vertical short video files with burned-in subtitles and synchronized beat cuts ready for YouTube/TikTok.',
    toolsNeeded: ['FFmpeg scene detect', 'Whisper CLI', 'Local Python script'],
    successCondition: '10 finished 9:16 video clips generated in under 15 minutes processing time.',
    actionScriptOrChecklist: [
      'Extract audio: ffmpeg -i input.mp4 -vn -acodec pcm_s16le audio.wav',
      'Generate subtitles: whisper audio.wav --model base --output_format srt',
      'Run micro-clip slicer: 1.5s cuts on audio transients'
    ]
  },
  {
    day: 7,
    title: 'First Week Review, First Revenue Booking & Public Episode 1',
    timeCommitment: '6 Hours',
    cashRequiredAud: 0,
    exactTask: 'Complete first paid micro-service job, collect payment, allocate proceeds per reinvestment formula, and record Public Build Episode 1.',
    expectedOutput: 'First $85 - $100 AUD deposited in bank; Episode 1 ("They Took the Equipment. Not the Knowledge") filmed or drafted.',
    toolsNeeded: ['Phone camera / Screen recording (OBS)', 'Bank invoicing / PayID', 'YouTube Studio'],
    successCondition: 'First real AUD revenue earned and recorded; Episode 1 uploaded or ready for editing.',
    actionScriptOrChecklist: [
      'Deliver completed service and invoice client with PayID/BSB',
      'Split revenue: $50 living essentials, $25 tech storage reserve, $25 boat fund',
      'Record 3-minute video on phone explaining the rebuild vision with zero hype'
    ]
  }
];

export const PUBLIC_BUILD_EPISODES: PublicEpisode[] = [
  {
    episodeNumber: 1,
    title: "Starting From Nothing: They Took the Equipment, Not the Knowledge",
    theme: "The Foundation",
    hook: "I lost my home and 25 years of collected technology. Here is how I am rebuilding an Australian AI business with zero dollars.",
    techDemonstrated: "Local Ollama on RTX 4060, open-source AI tooling, storage optimization.",
    callToAction: "Follow the rebuild journey. Free small business AI cheatsheet in the description.",
    status: "Ready to Film"
  },
  {
    episodeNumber: 2,
    title: "The $0 Australian AI Tech Stack: Beating $2,000/mo Software Bills",
    theme: "Free-First Technology",
    hook: "Most businesses waste thousands on AI hype. We show how to run enterprise-grade automation completely free.",
    techDemonstrated: "Self-hosted n8n, local Qwen 2.5, OpenRouter free models.",
    callToAction: "Book an AusAI small business audit or download the free Docker compose template.",
    status: "Scripted"
  },
  {
    episodeNumber: 3,
    title: "First $100 Earned: The 60-Minute Tradie Quote Automation",
    theme: "Revenue Velocity",
    hook: "How a 25-year IT veteran solved a real Brisbane electrician's biggest headache in 1 hour.",
    techDemonstrated: "Voice-note to professional quote automation pipeline.",
    callToAction: "Are you a Queensland tradie? Get your quotes automated today.",
    status: "Concept"
  },
  {
    episodeNumber: 4,
    title: "The Sailing HQ Vision: Why a Yacht is the Ultimate Mobile Tech Office",
    theme: "Maritime Sovereign Computing",
    hook: "Why rent an overpriced Brisbane office when a 30ft sailboat can be a solar-powered AI command center?",
    techDemonstrated: "12V DC computing architecture, Starlink power draw tests, battery calculations.",
    callToAction: "Vote on our project boat shortlist.",
    status: "Concept"
  },
  {
    episodeNumber: 5,
    title: "The $0 Free Boat Trap: Visiting an Abandoned Yacht in Moreton Bay",
    theme: "Reality Check",
    hook: "Someone offered me a free 34ft yacht. Here is the exact survey breakdown of why it would have cost $20,000.",
    techDemonstrated: "Marine inspection checklist, moisture meter, rigging age inspection.",
    callToAction: "Support the Sailing HQ restoration fund via sponsorship or service booking.",
    status: "Concept"
  }
];

export const SPONSORSHIP_TIERS = [
  {
    tier: "$50 Monthly Supporter",
    target: "Individual tech enthusiasts & supporters",
    benefits: [
      "Name acknowledged in public YouTube episode credits",
      "Access to private monthly AusAI rebuild research bulletin",
      "Direct voting rights on open-source tool testing priorities"
    ],
    ethicsNotice: "Personal patronage. Does not confer equity, tax deductions, or commercial rights."
  },
  {
    tier: "$250 Equipment Sponsor",
    target: "Local Queensland businesses, solar or marine retailers",
    benefits: [
      "Permanent sponsor credit on AusAI website tools page",
      "Featured shout-out during 1 technical build episode",
      "Free 2-hour AI workflow consultation for the sponsor's business"
    ],
    ethicsNotice: "Commercial sponsorship invoice provided with ABN. Non-deductible as charitable donation."
  },
  {
    tier: "$1,000 Strategic Hardware / Marine Partner",
    target: "Technology vendors, marine electronics, renewable energy suppliers",
    benefits: [
      "Rigorous, authentic field testing of sponsor hardware in real maritime off-grid conditions",
      "Dedicated technical video detailing installation, telemetry, and power efficiency",
      "Co-branded open-source case study published on ausai.tech"
    ],
    ethicsNotice: "Requires genuine, uncompromised technical review integrity. No paid deception or false claims."
  }
];

export const KANBAN_TASKS: KanbanTask[] = [
  {
    id: 'kb-01',
    title: 'Configure X:\\ai\\ Directory & Migrate Models Off C:',
    description: 'Ensure system drive C: does not fill up. Set Ollama, HuggingFace, and Docker caches to X:\\ drive.',
    status: 'NOW',
    priority: 'CRITICAL',
    impactUrgencyScore: 98,
    category: 'COMMAND_CENTER',
    estimatedHours: 1.5,
    costAud: 0,
    actionScript: 'setx OLLAMA_MODELS "X:\\ai\\ollama\\models" /M'
  },
  {
    id: 'kb-02',
    title: 'Deploy AusAI Quick Service Page on Hostinger/Vite',
    description: 'Launch the live service menu with $85-$350 offerings and direct PayID / phone contact.',
    status: 'NOW',
    priority: 'CRITICAL',
    impactUrgencyScore: 95,
    category: 'REVENUE',
    estimatedHours: 3.0,
    costAud: 0
  },
  {
    id: 'kb-03',
    title: 'First 10 Tradie Reach-outs (Brisbane South / Bayside)',
    description: 'Offer the 60-minute Quote Assistant setup to local plumbers and electricians.',
    status: 'NOW',
    priority: 'HIGH',
    impactUrgencyScore: 92,
    category: 'REVENUE',
    estimatedHours: 3.5,
    costAud: 0
  },
  {
    id: 'kb-04',
    title: 'Inspect Substation33 Logan Inventory for Secondary Monitor & Solar Gear',
    description: 'Visit or call the Kingston e-waste facility to acquire low-cost/free screens and 12V regulators.',
    status: 'NEXT',
    priority: 'HIGH',
    impactUrgencyScore: 84,
    category: 'EQUIPMENT',
    estimatedHours: 3.0,
    costAud: 15
  },
  {
    id: 'kb-05',
    title: 'Build Safe 9-Stage Deduplication Script with SQLite Quarantine Ledger',
    description: 'Implement SHA-256 and pHash visual deduplication without deleting source files.',
    status: 'NEXT',
    priority: 'HIGH',
    impactUrgencyScore: 82,
    category: 'COMMAND_CENTER',
    estimatedHours: 4.5,
    costAud: 0
  },
  {
    id: 'kb-06',
    title: 'Music Video Reuse Pipeline: Batch Generate 10 Tellemthatsme Vertical Shorts',
    description: 'Run FFmpeg scene-detection and Whisper auto-captions for 10 micro-clips.',
    status: 'NEXT',
    priority: 'MEDIUM',
    impactUrgencyScore: 78,
    category: 'CONTENT',
    estimatedHours: 4.0,
    costAud: 0
  },
  {
    id: 'kb-07',
    title: 'Shortlist 3 Cruising Sailboats in Moreton Bay (Compass 28 / Duncanson 29)',
    description: 'Screen Gumtree and BoatsOnline listings; contact owners for hull inspection history.',
    status: 'LATER',
    priority: 'MEDIUM',
    impactUrgencyScore: 72,
    category: 'BOAT_HQ',
    estimatedHours: 5.0,
    costAud: 0
  },
  {
    id: 'kb-08',
    title: 'Connect with ARM Hub AI Adopt Centre (Northgate) & Track 2027 Uplift Rounds',
    description: 'Initial November 2026 Manufacturing AI Uplift trial EOIs closed; engage free ARM Hub AI Adopt Centre SME assessments and monitor Business Queensland 2027 grant rounds.',
    status: 'WAITING',
    priority: 'HIGH',
    impactUrgencyScore: 80,
    category: 'REVENUE',
    estimatedHours: 2.5,
    costAud: 0,
    blockedReason: 'Nov 2026 trial EOI closed; monitoring 2027 Business Queensland SME AI grant rounds'
  },
  {
    id: 'kb-09',
    title: 'Audit and Consolidate Lovable Workspaces',
    description: 'Export components and feature matrix across duplicate projects before credits expire.',
    status: 'LATER',
    priority: 'MEDIUM',
    impactUrgencyScore: 68,
    category: 'COMMAND_CENTER',
    estimatedHours: 3.0,
    costAud: 0
  },
  {
    id: 'kb-10',
    title: 'Purchase $0 Free Boat Without Survey',
    description: 'Accepting an uninspected abandoned boat in a marina with unpaid arrears.',
    status: 'BLOCKED',
    priority: 'CRITICAL',
    impactUrgencyScore: 10,
    category: 'BOAT_HQ',
    estimatedHours: 0,
    costAud: 5000,
    blockedReason: 'Hard veto under AusAI Marine Acquisition Policy: uninspected abandoned hull carries hidden disposal and marina arrears liability.'
  }
];

export const DEAL_RADAR_ITEMS: import('../types').DealRadarItem[] = [
  {
    id: 'deal-01',
    title: 'Dell 24" UltraSharp IPS Monitor (1080p, HDMI/DP)',
    category: 'MONITOR',
    source: 'E-Waste / Substation33',
    location: 'Kingston, Logan QLD',
    askingPriceAud: 25,
    estimatedMarketValueAud: 95,
    dealScore: 94,
    condition: 'Tested Working / Corporate Off-Lease',
    verifiedDate: '2026-10-02',
    pickupType: 'Local Pickup',
    buyerInquiryScript: 'Hi Substation team, I am coming down to Kingston today for e-waste drop-off and looking to pick up a refurbished 24" Dell or HP IPS display. Do you have tested units on the shelf?',
    searchUrl: 'https://substation33.com.au',
    keySpecs: ['1920x1080 IPS', 'VESA 100x100', 'Power draw: 22W', 'HDMI + DisplayPort']
  },
  {
    id: 'deal-02',
    title: '200W Monocrystalline Solar Panel (12V/24V Grade)',
    category: 'BATTERY_SOLAR',
    source: 'Gumtree',
    location: 'Capalaba, Redlands QLD',
    askingPriceAud: 65,
    estimatedMarketValueAud: 180,
    dealScore: 91,
    condition: 'Good / Caravan Upgrade Removal',
    verifiedDate: '2026-10-02',
    pickupType: 'Local Pickup',
    buyerInquiryScript: 'Hi mate, is the 200W solar panel still available? I have cash/PayID and can pick it up this afternoon from Capalaba. Are the MC4 connectors and bypass diodes intact?',
    searchUrl: 'https://www.gumtree.com.au/s-brisbane-region/solar+panel+200w/k0l3005721',
    keySpecs: ['200W Monocrystalline', 'Voc: 22.4V, Isc: 11.2A', 'Aluminium Frame', 'Moreton Bay UV rated']
  },
  {
    id: 'deal-03',
    title: 'Netgear Nighthawk M1 4G/LTE Gigabit Mobile Marine Router',
    category: 'NETWORKING',
    source: 'Cash Converters',
    location: 'Underwood, Brisbane South QLD',
    askingPriceAud: 110,
    estimatedMarketValueAud: 280,
    dealScore: 88,
    condition: 'Used - Fully Tested with 90-Day Warranty',
    verifiedDate: '2026-10-02',
    pickupType: 'Local Pickup',
    buyerInquiryScript: 'Hi, I am interested in the Netgear M1 mobile router at Underwood store. Can you confirm if it is Telstra-unlocked and if the external TS9 antenna ports are undamaged?',
    searchUrl: 'https://www.cashconverters.com.au',
    keySpecs: ['Cat 16 LTE (Up to 1Gbps)', 'Dual TS9 external antenna ports', 'Ethernet port for boat LAN', 'Runs on 5V USB-C']
  },
  {
    id: 'deal-04',
    title: '12V 100Ah LiFePO4 Deep Cycle Battery (Prismatic Cells)',
    category: 'BATTERY_SOLAR',
    source: 'Facebook Marketplace',
    location: 'Cleveland / Redlands QLD',
    askingPriceAud: 220,
    estimatedMarketValueAud: 450,
    dealScore: 86,
    condition: 'Like New (Used for 6 months 4WD camping)',
    verifiedDate: '2026-10-02',
    pickupType: 'Local Pickup',
    buyerInquiryScript: 'G\'day, interested in the 100Ah LiFePO4 battery in Cleveland. What BMS discharge rating does it have (100A or 50A continuous)? Can collect today with PayID.',
    searchUrl: 'https://www.facebook.com/marketplace/brisbane/search/?query=lifepo4%20battery',
    keySpecs: ['12.8V 100Ah (1.28 kWh)', 'Integrated 100A BMS', 'Weight: 11.5 kg', '2000+ Cycle Life']
  },
  {
    id: 'deal-05',
    title: 'Gantt / Danforth Anchor 25lb + 30m Galvanised 8mm Short Link Chain',
    category: 'MARINE_BOAT',
    source: 'Gumtree',
    location: 'Manly Boat Harbour, QLD',
    askingPriceAud: 90,
    estimatedMarketValueAud: 260,
    dealScore: 89,
    condition: 'Good / Surplus Yacht Cruiser Stock',
    verifiedDate: '2026-10-02',
    pickupType: 'Local Pickup',
    buyerInquiryScript: 'Hi, I saw your ground tackle listing at Manly. Is the chain Australian standard 8mm DIN766/short link? Can pick up directly from the harbour ramp today.',
    searchUrl: 'https://www.gumtree.com.au/s-brisbane-region/anchor+chain/k0l3005721',
    keySpecs: ['25lb High-Holding Power Danforth', '30m 8mm tested hot-dip galv chain', 'Cruising safety essential']
  },
  {
    id: 'deal-06',
    title: 'Crucial P3 Plus 2TB PCIe Gen4 NVMe M.2 SSD',
    category: 'STORAGE',
    source: 'CeX',
    location: 'Carindale, QLD',
    askingPriceAud: 115,
    estimatedMarketValueAud: 190,
    dealScore: 85,
    condition: 'Grade B (24-Month CeX Warranty)',
    verifiedDate: '2026-10-02',
    pickupType: 'Local Pickup',
    buyerInquiryScript: 'Hi CeX Carindale, can I reserve the 2TB NVMe SSD for store collection today under my member account? Does it include original mounting screw if available?',
    searchUrl: 'https://au.webuy.com',
    keySpecs: ['2TB Capacity (Ideal for X:\\ai store)', '5000MB/s Read', '2-Year CeX Exchange Warranty']
  }
];

export const OUTREACH_SCRIPTS: import('../types').OutreachScript[] = [
  {
    id: 'out-01',
    industry: 'Electrical & Air Conditioning Trades',
    targetRole: 'Business Owner / Principal Contractor',
    painPoint: 'Losing jobs to competitors because quote drafting takes 2-3 days while on the tools.',
    channel: 'SMS_SHORT',
    hookHeadline: 'Instant 60-Second Quoting for Brisbane Sparkies',
    scriptText: `G'day Dave, quick question for Miller Electrical — how many job quotes get delayed because you're flat out on the tools until 6pm? 

I'm an Australian IT specialist (25 yrs in systems). I set up an automated quote assistant on your phone in 60 mins ($95 flat). You speak a 20-second voice note detailing materials and labor, and it drafts a clean, professional PDF quote ready to SMS to the client in 60 seconds.

No subscriptions, no software lock-in. Can I set this up for you this week?`
  },
  {
    id: 'out-02',
    industry: 'Plumbing & Gas Trades',
    targetRole: 'Owner / Sole Trader',
    painPoint: 'Quotes landing in customer Spam folders due to unconfigured SPF/DKIM DNS records.',
    channel: 'PHONE_SCRIPT',
    hookHeadline: 'Direct Phone Pitch: Stopping Quote Emails Hitting Spam',
    scriptText: `\"Hi [Name], it's [Your Name] from AusAI in Brisbane. Not selling you a bloated monthly contract — I just checked your business domain DNS and noticed your SPF and DKIM email records are missing. 

That means when you email quote invoices to hotmail or gmail addresses, 4 out of 10 go straight to the junk folder without the customer ever seeing them. 

I do a 45-minute remote fix today for $85 flat with a full deliverability test report. Would you like me to get your email delivery sorted this afternoon?\"`
  },
  {
    id: 'out-03',
    industry: 'Boutique Law & Conveyancing',
    targetRole: 'Principal Solicitor / Practice Manager',
    painPoint: 'Staff wasting 45 minutes searching hundreds of contracts; cannot use ChatGPT due to Australian Privacy Act.',
    channel: 'COLD_EMAIL',
    hookHeadline: 'Confidential Local Search Engine for Legal Practices',
    scriptText: `Subject: Private offline document search for [Firm Name] (100% Privacy Act Compliant)

Dear [Partner Name],

Most law practices know AI can save 10+ hours a week searching contracts, leases, and title documents, but you cannot legally paste confidential client files into public commercial chatbots without violating the Australian Privacy Principles.

At AusAI, we deploy air-gapped, local private search engines running physically inside your own office hardware. 

• Your documents never leave your building.
• Zero internet transmission or third-party AI training.
• Instant plain-English answers with exact page and clause citations.

We offer a 48-hour pilot for $480 flat. Would you be open to a 10-minute demonstration on Friday?

Kind regards,
AusAI Systems & Privacy Infrastructure
ausai.tech | Brisbane, QLD`
  },
  {
    id: 'out-04',
    industry: 'Boatyards & Marine Rigging Services',
    targetRole: 'Yard Manager / Shipwright',
    painPoint: 'Manual paper booking registers, slow inventory search, lost customer specs.',
    channel: 'WALK_IN',
    hookHeadline: 'In-Person Boatyard Walk-in (Barter & Trade Exchange)',
    scriptText: `\"G'day [Name], I'm a veteran IT and systems engineer currently refitting an off-grid technology yacht here in Moreton Bay. 

I noticed your yard scheduling and parts tracking is still done on whiteboards or slow spreadsheets. I can modernize your customer intake, automate SMS updates when boats are hauled out, or fix your yard Wi-Fi network in exchange for slipway hardstand time or rigging services. 

I'm here in the yard all week if you want me to look over any network or computer issues you've been putting off.\"`
  },
  {
    id: 'out-05',
    industry: 'All Trades & SME Clients',
    targetRole: 'Existing Client',
    painPoint: 'Follow-up after initial proposal sent.',
    channel: 'FOLLOW_UP_48H',
    hookHeadline: 'Polite 48-Hour Proposal Follow-Up',
    scriptText: `Hi Dave, just following up on the Quote Assistant setup for Miller Electrical. 

I have an opening tomorrow afternoon at 2:00pm to do the 60-minute setup remotely. We can test it together on your very next quote request. 

Let me know if that time works or if Thursday suits better!`
  },
  {
    id: 'out-06',
    industry: 'QLD Construction & Trade Contractors',
    targetRole: 'Builder / Trade Business Owner',
    painPoint: 'Paying manually for quoting & job admin while missing up to $5,000 in QLD Construction Business Advancement Grant (CBAG) digital/AI support.',
    channel: 'COLD_EMAIL',
    hookHeadline: 'QLD $5,000 CBAG Digital & AI Workflow Setup Pitch',
    scriptText: `Subject: Automating quotes & job admin for Miller Electrical (QLD $5k CBAG Digital Eligibility)

G'day Dave,

Quick heads-up for Miller Electrical in Brisbane — while legacy Business Basics grants closed, Queensland's Construction Business Advancement Grant (CBAG) covers up to $5,000 (ex GST) for eligible QLD construction/trade businesses upgrading job management software, workflow configuration, and practical AI training.

I'm a Brisbane IT & systems veteran (25+ years) running AusAI. I help SEQ trades connect their website/SMS inquiries straight into automated quoting and job sheets (ServiceM8 / Simpro / Buildxact or zero-subscription open-source setups) starting from $350 fixed price.

Would you like a 10-minute look at how a fast lead-to-quote setup could cut your after-hours paperwork this week?

Cheers,
AusAI Systems & Automation
ausai.tech | Brisbane, QLD`
  }
];

export const STORAGE_CLEANUP_RULES: import('../types').StorageCleanupRule[] = [
  {
    id: 'rule-01',
    category: 'OLLAMA_MODELS',
    name: 'Relocate Ollama LLM Model Weights from C: to X:\\ai\\',
    currentRisk: 'High (7B/14B models consume 4GB - 12GB each on system drive C:)',
    defaultPath: 'C:\\Users\\%USERNAME%\\.ollama\\models',
    targetPath: 'X:\\ai\\ollama\\models',
    powershellCommand: `[System.Environment]::SetEnvironmentVariable('OLLAMA_MODELS', 'X:\\ai\\ollama\\models', [System.EnvironmentVariableTarget]::User)
New-Item -ItemType Directory -Force -Path 'X:\\ai\\ollama\\models'
# Restart Ollama from taskbar to apply`,
    reclaimedGbEstimate: 32.5
  },
  {
    id: 'rule-02',
    category: 'HUGGINGFACE_CACHE',
    name: 'Redirect Hugging Face & PyTorch Weights Cache',
    currentRisk: 'High (Whisper, Demucs & CLIP weights silently download to C:\\Users\\...\\.cache)',
    defaultPath: 'C:\\Users\\%USERNAME%\\.cache\\huggingface',
    targetPath: 'X:\\ai\\huggingface\\cache',
    powershellCommand: `[System.Environment]::SetEnvironmentVariable('HF_HOME', 'X:\\ai\\huggingface\\cache', [System.EnvironmentVariableTarget]::User)
New-Item -ItemType Directory -Force -Path 'X:\\ai\\huggingface\\cache'`,
    reclaimedGbEstimate: 18.0
  },
  {
    id: 'rule-03',
    category: 'DOCKER_CONTAINERS',
    name: 'Relocate Docker WSL2 Virtual Hard Disk (ext4.vhdx)',
    currentRisk: 'Extreme (Docker desktop fills C:\\ with 30GB+ of hidden images)',
    defaultPath: 'C:\\Users\\%USERNAME%\\AppData\\Local\\Docker\\wsl\\data\\ext4.vhdx',
    targetPath: 'X:\\ai\\docker\\wsl_data',
    powershellCommand: `wsl --shutdown
New-Item -ItemType Directory -Force -Path 'X:\\ai\\docker\\wsl_data'
wsl --export docker-desktop-data 'X:\\ai\\docker\\wsl_data\\docker-data.tar'
wsl --unregister docker-desktop-data
wsl --import docker-desktop-data 'X:\\ai\\docker\\wsl_data' 'X:\\ai\\docker\\wsl_data\\docker-data.tar' --version 2
Remove-Item 'X:\\ai\\docker\\wsl_data\\docker-data.tar'`,
    reclaimedGbEstimate: 45.0
  },
  {
    id: 'rule-04',
    category: 'TEMP_FILES',
    name: 'Safely Purge Windows Temp & Old Update Installation Backups',
    currentRisk: 'Moderate (Orphaned Windows update installers and crash dumps)',
    defaultPath: 'C:\\Windows\\Temp and C:\\Users\\%USERNAME%\\AppData\\Local\\Temp',
    targetPath: 'Purged',
    powershellCommand: `Remove-Item -Path "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue
dism.exe /online /cleanup-image /startcomponentcleanup /resetbase`,
    reclaimedGbEstimate: 14.5
  }
];

export const MARINE_SURVEY_STAGES: import('../types').MarineSurveyItem[] = [
  {
    id: 'surv-01',
    stageNumber: 1,
    stageName: 'Hull & Laminate Integrity',
    component: 'Solid GRP Topsides & Underbody',
    testProcedure: 'Sounding hull with 200g phenolic hammer every 30cm; check with Tramex moisture meter.',
    passCriteria: 'Sharp ringing tone across entire hull; no hollow delamination spots; moisture reading <15%.',
    failRisk: 'Extensive hull delamination or osmotic core rotting costs $15k+ to peel and re-glass.',
    criticality: 'BLOCKER'
  },
  {
    id: 'surv-02',
    stageNumber: 2,
    stageName: 'Keel & Keel Bolt Security',
    component: 'Encapsulated Lead / Cast Iron Keel',
    testProcedure: 'Inspect bilge sump for "smile" cracks along keel joint; check keel bolt washers for weeping rust.',
    passCriteria: 'Encapsulated keel (Compass 28) has zero keel bolts to fail. Bolt-on keels must show tight, dry joint.',
    failRisk: 'Keel failure causes vessel capsize. Re-bedding keel bolts costs $4,000+ on hardstand.',
    criticality: 'BLOCKER'
  },
  {
    id: 'surv-03',
    stageNumber: 3,
    stageName: 'Chainplates & Mast Compression Post',
    component: 'Standing Rigging Anchor Bulkheads',
    testProcedure: 'Examine interior bulkheads behind chainplate bolts for water staining, timber rot, or cracked tabbing.',
    passCriteria: 'Solid marine plywood bulkhead; bolts tight with no movement; mast step deck has zero sag/depression.',
    failRisk: 'A rotted chainplate bulkhead causes mast loss under sail. Re-tabbing bulkhead requires interior gutting.',
    criticality: 'BLOCKER'
  },
  {
    id: 'surv-04',
    stageNumber: 4,
    stageName: 'Standing Rigging Wire & Swages',
    component: '1x19 Stainless Steel Wire Stays',
    testProcedure: 'Inspect lower swage fittings with 10x jeweler loupe for hairline vertical stress cracks; verify rigging age invoice.',
    passCriteria: 'Standing rigging certified <10 years old. Zero meat-hooks, broken strands, or cracked swages.',
    failRisk: 'Rigging >10 years old cannot be insured in Australia. Complete re-rig costs $1,800 - $3,500.',
    criticality: 'MAJOR'
  },
  {
    id: 'surv-05',
    stageNumber: 5,
    stageName: 'Through-Hull Seacocks & Skin Fittings',
    component: 'Bronze / DZR / TruDesign Composite Valves',
    testProcedure: 'Exercise all valves by hand; inspect for green dezincification crust (pink copper showing).',
    passCriteria: 'Valves turn smoothly through 90 degrees; double stainless hose clamps on all marine hoses.',
    failRisk: 'A failed, corroded brass ball valve will sink the vessel at mooring within 45 minutes.',
    criticality: 'BLOCKER'
  },
  {
    id: 'surv-06',
    stageNumber: 6,
    stageName: 'Rudder, Stock & Gudgeons',
    component: 'Skeg-Hung or Transom Rudder',
    testProcedure: 'Grab lower rudder blade and apply lateral force; check play in bearings and pintles.',
    passCriteria: 'Less than 2mm lateral play; rudder blade dry with zero splits along trailing edge.',
    failRisk: 'Rudder failure at sea eliminates steering. Re-bushing rudder bearings requires dropping rudder.',
    criticality: 'MAJOR'
  },
  {
    id: 'surv-07',
    stageNumber: 7,
    stageName: 'Blackwater Toilet & Holding Tank',
    component: 'Marine Sanitation Device (MSQ Compliance)',
    testProcedure: 'Check head pump seals, Y-valve routing, and holding tank capacity for Moreton Bay Marine Park zones.',
    passCriteria: 'Operational head with compliant holding tank or certified composting toilet with zero overboard raw discharge.',
    failRisk: 'MSQ pollution fines up to $15,000 for illegal blackwater discharge in protected Moreton Bay waters.',
    criticality: 'MAJOR'
  },
  {
    id: 'surv-08',
    stageNumber: 8,
    stageName: 'Solar Arch & 12V DC Isolation',
    component: 'Off-Grid AusAI Power Backbone',
    testProcedure: 'Check mast wiring, tinned marine cabling, DC circuit breaker panel, and engine battery isolation switch.',
    passCriteria: 'All wiring tinned marine grade; properly fused within 20cm of battery positive; no automotive wire.',
    failRisk: 'Unfused automotive wiring in saltwater air causes 12V electrical fires and rapid galvanic corrosion.',
    criticality: 'MAJOR'
  }
];

export const LOVABLE_PROJECTS_DATA: import('../types').LovableProjectAuditItem[] = [
  {
    id: 'lov-01',
    name: 'AusAI Client Intake & Quoting Engine',
    workspace: 'Workspace A (Primary)',
    lastModified: '3 days ago',
    completionPercentage: 85,
    backend: 'Local Node',
    features: ['PayID quote generator', 'Tradie voice note transcription preview', 'Client PDF generator', 'Dark mode UI'],
    missingOrBroken: ['Email SMTP webhook needs migration to self-hosted n8n', 'Supabase auth token expires prematurely'],
    monthlyCostAud: 0,
    monetisationPotential: 'HIGH',
    technicalDebtRisk: 'LOW',
    status: 'ACTIVE_SERVICE',
    nextAction: 'Extract React components into local Vite repo to eliminate Lovable credit consumption.'
  },
  {
    id: 'lov-02',
    name: 'Tradie Prompt Assistant (Duplicate Variant)',
    workspace: 'Workspace B (Secondary)',
    lastModified: '5 days ago',
    completionPercentage: 60,
    duplicateOfId: 'lov-01',
    backend: 'None',
    features: ['Simple prompt form', 'Clipboard copy'],
    missingOrBroken: ['Overlapping with lov-01', 'No persistence', 'Hardcoded API keys'],
    monthlyCostAud: 0,
    monetisationPotential: 'LOW',
    technicalDebtRisk: 'HIGH',
    status: 'CONSOLIDATE',
    nextAction: 'Merge unique prompt templates into lov-01 then decommission to save workspace clutter.'
  },
  {
    id: 'lov-03',
    name: 'Sailing HQ Marine Telemetry & Power Monitor',
    workspace: 'Workspace A (Primary)',
    lastModified: '1 week ago',
    completionPercentage: 70,
    backend: 'Local Node',
    features: ['12V Battery state-of-charge estimator', 'Solar Wh calculator', 'Moreton Bay tide chart display'],
    missingOrBroken: ['Mock API endpoints need binding to real Victron/MQTT inputs'],
    monthlyCostAud: 0,
    monetisationPotential: 'MEDIUM',
    technicalDebtRisk: 'LOW',
    status: 'EXTRACT_CODE',
    nextAction: 'Export telemetry dashboard code and integrate directly into AusAI command center.'
  }
];

export const SAILING_FUND_LEDGER: import('../types').SailingFundEntry[] = [
  {
    id: 'fund-01',
    date: '2026-10-01',
    category: 'CUSTOMER_REVENUE_SPLIT',
    description: '30% allocation from first $95 Tradie Quoting Setup (Miller Electrical)',
    amountAud: 28.50,
    runningTotalAud: 28.50,
    notes: 'Locked into dedicated Sailing HQ sub-account'
  },
  {
    id: 'fund-02',
    date: '2026-10-02',
    category: 'EQUIPMENT_VALUATION',
    description: 'Donated Danforth 25lb anchor + 30m galvanised 8mm chain (Manly Marina barter)',
    amountAud: 260.00,
    runningTotalAud: 288.50,
    notes: 'Physical marine asset acquired; saves cash outlay on refit Stage 7'
  },
  {
    id: 'fund-03',
    date: '2026-10-03',
    category: 'SPONSORSHIP',
    description: 'Monthly Supporter pledge ($50 tier) - Rebuild Episode 1 backer',
    amountAud: 50.00,
    runningTotalAud: 338.50,
    notes: 'Direct bank transfer'
  }
];

export const AI_NEWS_ARTICLES: import('../types').AiNewsArticle[] = [
  {
    id: 'news-01',
    headline: 'Queensland $750k Manufacturing AI Uplift & Free ARM Hub AI Adopt Workshops (Northgate)',
    summary: 'Queensland backed a $750,000 Manufacturing AI Uplift Trial delivered via ARM Hub Northgate (80% state co-funding in sovereign cloud and engineering services for 5–500 staff manufacturers; trial EOIs closed Nov 2026). Meanwhile, ARM Hub AI Adopt Centre continues offering free AI readiness assessments and roadmap workshops to Australian SMEs.',
    sourceType: 'OFFICIAL_GOV',
    sourceName: 'ARM Hub Northgate / Business Queensland',
    sourceUrl: 'https://armhub.com.au',
    date: '2026-12-11',
    relevanceToAusAI: 'Builds authentic Brisbane credibility by citing exact program facts—using free ARM Hub readiness pathways for SMEs while pitching practical $95–$480 AusAI automations for local trades and service businesses that fall outside manufacturing grant criteria.',
    generatedSocialPost: {
      linkedIn: `Quick reality check for Queensland small businesses hearing buzz about state AI funding:

The Queensland Government's $750k Manufacturing AI Uplift Trial via ARM Hub Northgate is specifically built for established manufacturers (5–500 staff, $150k–$250k flagship projects, trial EOIs closed Nov 2026).

If you're a Brisbane tradie, clinic, or small office, you don't need a $150k enterprise program. You can access free AI readiness workshops through the federal ARM Hub AI Adopt Centre in Northgate—and for immediate pain points like missed quote leads or messy email deliverability, a clean $95–$350 local workflow setup pays for itself in week one.

No hype, no lock-in subscriptions. Happy to point local owners to the right resource.`,
      youtubeShortScript: `[Hook]: Don't get misled by AI grant hype in Queensland—here is what's actually real.
[Fact]: The $750k Queensland Manufacturing AI Uplift Trial at Northgate ARM Hub is for 5–500 staff manufacturers—not sole-trader sparkies.
[Action]: Good news? The ARM Hub AI Adopt Centre runs free SME readiness sessions, and small workflow fixes like automated quote SMS replies only take a $350 self-hosted setup. Follow AusAI for real numbers, zero fluff.`,
      facebookGroup: `Heads up for Brisbane small business owners and tradies asking about QLD AI grants: the $750k AI Uplift trial via ARM Hub is aimed at larger manufacturers (5+ staff), and that round closed in Nov. For smaller local operators, ARM Hub Northgate still runs free AI Adopt workshops—and if you just want a simple quote reply or DNS email fix without monthly SaaS bloat, happy to share what actually works.`
    }
  },
  {
    id: 'news-02',
    headline: 'Ollama Local Inference & OpenRouter Free Tier Quotas (RTX 4060 Baseline)',
    summary: 'Local Qwen 2.5 7B and Llama 3.2 models run comfortably within 8GB VRAM on an RTX 4060 with zero API costs, while OpenRouter provides 20 RPM and 50 free requests/day (upgrading to 1,000/day after a one-time $10 lifetime credit purchase, resetting 00:00 UTC).',
    sourceType: 'GITHUB_RELEASE',
    sourceName: 'Ollama / OpenRouter Docs',
    sourceUrl: 'https://github.com/ollama/ollama/releases',
    date: '2026-12-11',
    relevanceToAusAI: 'Allows AusAI to deliver private, Australian Privacy Principles-aligned document search servers and zero-subscription workflows for Brisbane SMEs.',
    generatedSocialPost: {
      linkedIn: `Why are Australian small businesses still paying $30/user/month for US cloud AI when an 8GB RTX 4060 runs Qwen 2.5 7B completely offline?

Zero client data leaving your office, aligned with the Australian Privacy Principles, and $0 recurring API fees. That's practical systems engineering.`,
      youtubeShortScript: `[Visual: Local terminal running Ollama on RTX 4060]
[Hook]: Stop paying $30 per seat every month for basic document search.
[Demo]: Here is a 7B model answering client queries completely offline on an 8GB graphics card.
[Takeaway]: They took the equipment. They didn't take the knowledge. Subscribe for the full zero-cost build.`,
      facebookGroup: `Quick tip for anyone testing local AI on a mid-range PC: Ollama + Qwen 2.5 7B fits comfortably inside an 8GB RTX 4060 and keeps your customer quotes and PDFs 100% off third-party clouds. Pair it with n8n self-hosted and you have zero monthly AI bills.`
    }
  },
  {
    id: 'news-03',
    headline: 'ATO FY 2026–27 15% Sole-Trader Bracket & MSQ Digital Vessel Registration',
    summary: 'From 1 July 2026, Australia reduced the $18,201–$45,000 resident tax rate to 15% (plus 2% Medicare levy; $75k GST threshold). On the water, MSQ 2026–27 registration for 6–10m yachts is $427.95/yr standard or $227.25/yr with an eligible concession card.',
    sourceType: 'OFFICIAL_GOV',
    sourceName: 'ATO & Maritime Safety Queensland',
    sourceUrl: 'https://www.msq.qld.gov.au',
    date: '2026-12-11',
    relevanceToAusAI: 'Directly lowers AusAI sole-trader tax reserve overhead during the $0-to-$3,500/mo rebuild phase and sharpens Sailing HQ annual compliance budgeting.',
    generatedSocialPost: {
      linkedIn: `Rebuilding a tech consultancy from $0 means knowing your exact Australian numbers before spending a dollar:

• ATO FY 2026–27 dropped the $18.2k–$45k bracket to 15% (+2% Medicare levy)
• GST registration kicks in at $75,000 annual turnover
• Deductible business ops (domain, hosting, SIM) reduce taxable sole-trader profit first

Clean spreadsheets and honest margins beat startup hype every time.`,
      youtubeShortScript: `[Hook]: Rebuilding a tech business from zero in Australia? Know these two numbers first.
[Breakdown]: From July 2026, the $18.2k to $45k sole-trader tax bracket dropped to 15%, and you don't register for GST until $75,000 turnover.
[Outro]: Put your tax reserve aside on day one, keep fixed costs near zero, and build real equity.`,
      facebookGroup: `Quick reminder for new Queensland sole traders and independent contractors this financial year: the $18,201–$45,000 income tax bracket dropped to 15% from 1 July 2026 (+2% Medicare levy), and GST registration isn't mandatory until $75k turnover. Always set aside your tax split from every PayID invoice so EOFY is stress-free.`
    }
  }
];

export const FINANCIAL_SCENARIOS: import('../types').FinancialModelScenario[] = [
  {
    id: 'fin-01',
    name: 'Survival Baseline Model',
    description: 'Minimum survival requirements while establishing initial client trust.',
    monthlyRevenueAud: 1600,
    monthlyExpensesAud: 1250,
    netMarginAud: 350,
    runwayMonths: 1.5,
    boatFundAllocationAud: 105,
    taxBufferAud: 0,
    livingExpensesAud: 1200
  },
  {
    id: 'fin-02',
    name: 'Lean AusAI Operation (Month 2)',
    description: '5 Micro-jobs + 2 Tradie Automation packages per month.',
    monthlyRevenueAud: 3200,
    monthlyExpensesAud: 1450,
    netMarginAud: 1750,
    runwayMonths: 3.5,
    boatFundAllocationAud: 700,
    taxBufferAud: 320,
    livingExpensesAud: 1350
  },
  {
    id: 'fin-03',
    name: 'Sovereign Sailing HQ Model (Target)',
    description: '10 Recurring Retainers ($350/mo) + 2 high-value RAG implementations.',
    monthlyRevenueAud: 5500,
    monthlyExpensesAud: 1700,
    netMarginAud: 3800,
    runwayMonths: 9.0,
    boatFundAllocationAud: 1900,
    taxBufferAud: 850,
    livingExpensesAud: 1500
  }
];

export interface TodaySurvivalAction {
  id: string;
  time: string;
  action: string;
  detail: string;
  tool: string;
}

export const TODAY_SURVIVAL_ACTIONS: TodaySurvivalAction[] = [
  {
    id: 't-1',
    time: '08:30 - 09:30',
    action: 'C: Drive Triage & X:\\ai Staging',
    detail: 'Free up 50GB+ on C: by relocating temp/cache files. Set OLLAMA_MODELS to X:\\ai\\ollama\\models.',
    tool: 'PowerShell / WizTree',
  },
  {
    id: 't-2',
    time: '09:30 - 11:30',
    action: 'Launch AusAI 1-Page Service Menu',
    detail: 'Deploy live dark-mode service list featuring $85 DNS checks and $95 Tradie Quote AI with direct PayID.',
    tool: 'Hostinger / GitHub Pages',
  },
  {
    id: 't-3',
    time: '11:30 - 13:30',
    action: 'Outreach to 5 Local Brisbane Tradies',
    detail: 'Find 5 local electricians or plumbers on Google Maps whose emails lack SPF/DKIM or who take days to reply to quotes. Send the Quote Assistant pitch script.',
    tool: 'Gmail / Direct SMS',
  },
  {
    id: 't-4',
    time: '14:30 - 16:30',
    action: 'Contact Substation33 Logan for Hardware Leads',
    detail: 'Call Kingston e-waste center to enquire about discarded 24" monitors and 12V regulators.',
    tool: 'Phone / Gumtree Radar',
  },
  {
    id: 't-5',
    time: '17:00 - 18:00',
    action: 'Script Public Build Episode 1',
    detail: 'Draft the 3-minute video outline: "They Took the Equipment. Not the Knowledge." Prepare phone recording.',
    tool: 'Notepad / Phone Camera',
  },
];

export interface OperatingPhaseSummary {
  phase: string;
  timeframe: string;
  title: string;
  summary: string;
  target: string;
  constraint: string;
}

export const OPERATING_PHASES: OperatingPhaseSummary[] = [
  {
    phase: 'Phase 1',
    timeframe: 'Days 1–14',
    title: 'Cash Velocity & Zero-Cost Baseline',
    summary:
      'Generate the first $10 to $500 AUD with zero out-of-pocket costs. Provide rapid micro-audits ($85 DNS fixes, $95 Tradie Quoting AI). Secure free secondary monitors and storage from Logan e-waste recyclers.',
    target: '$500 AUD',
    constraint: 'Capex: $0',
  },
  {
    phase: 'Phase 2',
    timeframe: 'Days 15–90',
    title: 'AusAI SME Client Scale & Public Series',
    summary:
      'Launch monthly SME maintenance retainers ($190–$350/mo), local RAG deployments ($480), and produce YouTube rebuild episodes. Engage Brisbane ARM Hub AI Adopt Centre & CSIRO Innovate to Grow pathways.',
    target: '$3,500/mo',
    constraint: 'Reinvest: 35–50%',
  },
  {
    phase: 'Phase 3',
    timeframe: 'Months 3–12',
    title: 'Sailing HQ: Sovereign Mobile Tech Office',
    summary:
      'Acquire a structurally sound 28–32ft fiberglass pocket cruiser (Compass 28 / Duncanson 29). Install 600W solar, 300Ah LiFePO4, native 12V DC-DC computing, and Starlink to operate off-grid in Moreton Bay.',
    target: 'Cruise & Work',
    constraint: '0% Rent Dependence',
  },
];

export interface RebuildDirective {
  number: number;
  title: string;
  detail: string;
}

export const REBUILD_DIRECTIVES: RebuildDirective[] = [
  {
    number: 1,
    title: 'Knowledge Leverage Over Capital Expenditure',
    detail:
      'Start at $0. Never purchase software subscriptions or hardware that can be substituted with open-source code (Ollama, n8n, FFmpeg) or refurbished corporate e-waste.',
  },
  {
    number: 2,
    title: 'Radical Anti-Hype Truthfulness',
    detail:
      'Never fabricate clients, testimonials, or certifications. Credibility is built by demonstrating working systems in public and transparently solving small business bottlenecks.',
  },
  {
    number: 3,
    title: 'Total Cost to Float vs. The "Free Boat Trap"',
    detail:
      'Never accept an uninspected abandoned boat. A $0 boat with rotten timber, expired rigging, and marina debt costs $20,000+ to legally clear. Target solid hand-laid GRP hulls only.',
  },
  {
    number: 4,
    title: 'Zero Silent File Deletion',
    detail:
      'Media deduplication follows the strict 9-stage verification pipeline: SHA-256 checks, audit logs, quarantine staging on X:\\ai\\quarantine\\, and 30-day reversible paths.',
  },
];

export interface MacroHorizon {
  horizon: string;
  title: string;
  outcomes: string[];
}

export const MACRO_HORIZONS: MacroHorizon[] = [
  {
    horizon: '30-DAY HORIZON',
    title: 'First Repeat Clients & Stabilized Rig',
    outcomes: [
      'Acquire first 3 recurring SME retainer clients ($600+/mo total).',
      'Dual monitors and clean local backup running off secondary drive.',
      'Release Episodes 1 to 3 of "They Took the Equipment" series.',
      'Launch AusAI automated Tradie Quote lead system.',
    ],
  },
  {
    horizon: '90-DAY HORIZON',
    title: 'SME Retainer Scale & Boat Shortlist',
    outcomes: [
      'Reach $3,500/month stable recurring consulting and automation cash flow.',
      'Physically survey 3 shortlisted Compass 28 / Duncanson 29 sailboats in Moreton Bay.',
      'Secure $2,000+ dedicated Sailing HQ vessel acquisition escrow.',
      'Engage Brisbane ARM Hub AI Adopt Centre (Northgate) & track 2027 Business Queensland / CSIRO Innovate to Grow rounds.',
    ],
  },
  {
    horizon: '12-MONTH HORIZON',
    title: 'Fully Sovereign Sailing AI Headquarters',
    outcomes: [
      'Liveaboard cruising headquarters operational in Moreton Bay / Broadwater.',
      '600W solar + 300Ah LiFePO4 battery bank powering Starlink and local mini-PCs.',
      '10+ active AusAI business retainers managed remotely from the yacht.',
      'Complete personal and financial independence achieved.',
    ],
  },
];

