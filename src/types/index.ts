export type DataClassification = 
  | 'VERIFIED FACT' 
  | 'CURRENT LISTING' 
  | 'ESTIMATE' 
  | 'IDEA' 
  | 'USER-PROVIDED INFORMATION' 
  | 'RECOMMENDATION';

export interface ClassifiedItem {
  classification: DataClassification;
  title: string;
  detail: string;
  sourceOrBasis?: string;
  dateVerified?: string;
}

export type KanbanStatus = 'NOW' | 'NEXT' | 'LATER' | 'SOMEDAY' | 'WAITING' | 'DONE' | 'BLOCKED';

export interface KanbanTask {
  id: string;
  title: string;
  description: string;
  status: KanbanStatus;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  impactUrgencyScore: number;
  category: 'SURVIVAL' | 'REVENUE' | 'COMMAND_CENTER' | 'EQUIPMENT' | 'BOAT_HQ' | 'CONTENT';
  blockedReason?: string;
  estimatedHours: number;
  costAud: number;
  actionScript?: string;
}

export interface ServiceTier {
  id: string;
  tier: '$0 - $100' | '$100 - $500' | '$500 - $2,000+' | 'Monthly Retainer';
  name: string;
  priceAud: number | string;
  turnaround: string;
  idealCustomer: string;
  problemSolved: string;
  deliverables: string[];
  toolsUsed: string[];
  immediateActionablePitch: string;
}

export interface BoatScenario {
  scenario: string;
  name: string;
  priceRangeAud: string;
  hullType: string;
  typicalDefects: string[];
  immediateCostsAud: number;
  restorationCostAud: number;
  totalToFloatUsableAud: number;
  verdict: string;
  riskRating: 'EXTREME' | 'HIGH' | 'MODERATE' | 'LOW';
  recommendation: string;
}

export interface DayPlan {
  day: number;
  title: string;
  timeCommitment: string;
  cashRequiredAud: number;
  exactTask: string;
  expectedOutput: string;
  toolsNeeded: string[];
  successCondition: string;
  actionScriptOrChecklist: string[];
}

export interface PublicEpisode {
  episodeNumber: number;
  title: string;
  theme: string;
  hook: string;
  techDemonstrated: string;
  callToAction: string;
  status: 'Ready to Film' | 'Scripted' | 'Concept' | 'In Progress';
}

export interface RevenueLadderStep {
  milestone: string;
  targetAud: number;
  exactOffer: string;
  customerProfile: string;
  acquisitionChannel: string;
  deliveryTimeHours: number;
  grossMarginPercent: number;
  reinvestmentSplit: string;
}

export type HardwareCategory = 
  | 'GPU' 
  | 'MONITOR' 
  | 'STORAGE' 
  | 'BATTERY_SOLAR' 
  | 'NETWORKING' 
  | 'MARINE_BOAT' 
  | 'TOOLS';

export interface DealRadarItem {
  id: string;
  title: string;
  category: HardwareCategory;
  source: 'Gumtree' | 'Facebook Marketplace' | 'Cash Converters' | 'CeX' | 'E-Waste / Substation33' | 'Grays Auctions';
  location: string;
  askingPriceAud: number;
  estimatedMarketValueAud: number;
  dealScore: number; // 0-100
  condition: string;
  verifiedDate: string;
  pickupType: 'Local Pickup' | 'Free Drop-in' | 'Courier';
  buyerInquiryScript: string;
  searchUrl: string;
  keySpecs: string[];
}

export interface OutreachScript {
  id: string;
  industry: string;
  targetRole: string;
  painPoint: string;
  channel: 'SMS_SHORT' | 'COLD_EMAIL' | 'PHONE_SCRIPT' | 'WALK_IN' | 'FOLLOW_UP_48H';
  scriptText: string;
  hookHeadline: string;
}

export interface OutreachLogEntry {
  id: string;
  date: string;
  ownerName: string;
  businessName: string;
  suburb: string;
  channel: OutreachScript['channel'];
  industry: string;
  status: 'SENT' | 'REPLIED' | 'QUOTED' | 'WON' | 'CLOSED';
  notes?: string;
}

export interface StorageCleanupRule {
  id: string;
  category: 'OLLAMA_MODELS' | 'HUGGINGFACE_CACHE' | 'DOCKER_CONTAINERS' | 'TEMP_FILES' | 'NODE_CACHE';
  name: string;
  currentRisk: string;
  defaultPath: string;
  targetPath: string;
  powershellCommand: string;
  reclaimedGbEstimate: number;
}

export interface MarineSurveyItem {
  id: string;
  stageNumber: number;
  stageName: string;
  component: string;
  testProcedure: string;
  passCriteria: string;
  failRisk: string;
  criticality: 'BLOCKER' | 'MAJOR' | 'MODERATE';
}

export interface LovableProjectAuditItem {
  id: string;
  name: string;
  workspace: string;
  lastModified: string;
  completionPercentage: number;
  duplicateOfId?: string;
  backend: 'Supabase' | 'Local Node' | 'None';
  features: string[];
  missingOrBroken: string[];
  monthlyCostAud: number;
  monetisationPotential: 'HIGH' | 'MEDIUM' | 'LOW';
  technicalDebtRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'EXTRACT_CODE' | 'ACTIVE_SERVICE' | 'CONSOLIDATE' | 'DEPRECATED';
  nextAction: string;
}

export interface SailingFundEntry {
  id: string;
  date: string;
  category: 'CUSTOMER_REVENUE_SPLIT' | 'DONATION' | 'EQUIPMENT_VALUATION' | 'SPONSORSHIP' | 'BARTER_VALUE';
  description: string;
  amountAud: number;
  runningTotalAud: number;
  notes?: string;
}

export interface AiNewsArticle {
  id: string;
  headline: string;
  summary: string;
  sourceType: 'OFFICIAL_GOV' | 'RESEARCH_PAPER' | 'GITHUB_RELEASE' | 'TECH_PUBLICATION' | 'EXPERIMENTAL';
  sourceName: string;
  sourceUrl: string;
  date: string;
  relevanceToAusAI: string;
  generatedSocialPost: {
    linkedIn: string;
    youtubeShortScript: string;
    facebookGroup: string;
  };
}

export interface FinancialModelScenario {
  id: string;
  name: string;
  description: string;
  monthlyRevenueAud: number;
  monthlyExpensesAud: number;
  netMarginAud: number;
  runwayMonths: number;
  boatFundAllocationAud: number;
  taxBufferAud: number;
  livingExpensesAud: number;
}
