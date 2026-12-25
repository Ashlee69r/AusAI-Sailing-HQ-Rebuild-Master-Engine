import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Terminal,
  Compass,
  Sun,
  Kanban,
  Briefcase,
  Video,
  FileText,
  HardDrive,
  CalendarCheck,
  Radar,
  MessageSquare,
  Sailboat,
  Layers,
  Bot,
  Anchor,
  TrendingUp,
  FolderGit2,
  Newspaper,
  Menu,
  X,
  Search,
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenQuickJump: () => void;
}

export interface NavItem {
  id: string;
  label: string;
  keywords: string;
  icon: React.FC<{ className?: string }>;
}

export interface NavGroup {
  groupLabel: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    groupLabel: 'Command & Execution',
    items: [
      { id: 'overview', label: 'Executive Overview', keywords: 'home summary dashboard backup json', icon: Terminal },
      { id: 'roadmap', label: 'Execution Roadmap & $10k', keywords: 'today 7 day revenue ladder plan', icon: CalendarCheck },
      { id: 'kanban', label: 'Master Kanban Board', keywords: 'tasks board now next done', icon: Kanban },
      { id: 'command-center', label: 'AI Agent Dispatcher', keywords: 'gemini paperclip openclaw hermes prompts', icon: Bot },
    ],
  },
  {
    groupLabel: 'AusAI Commercial',
    items: [
      { id: 'market', label: 'Market & Grants Radar', keywords: 'arm hub csiro qld grants msq live search', icon: ShieldCheck },
      { id: 'services', label: 'Services & Quote Gen', keywords: 'pricing catalogue proposal payid tradie', icon: Briefcase },
      { id: 'outreach', label: 'Client Outreach Studio', keywords: 'cold email sms phone pitch scripts', icon: MessageSquare },
      { id: 'news-research', label: 'AI News & Social Engine', keywords: 'linkedin youtube shorts facebook posts', icon: Newspaper },
    ],
  },
  {
    groupLabel: 'Systems & Media',
    items: [
      { id: 'storage-triage', label: 'C: Storage Triage', keywords: 'powershell ollama docker huggingface x drive', icon: HardDrive },
      { id: 'dedup', label: 'Safe Deduplication', keywords: 'sha256 quarantine sqlite undo files', icon: Layers },
      { id: 'lovable-audit', label: 'Lovable Projects Audit', keywords: 'workspaces consolidate export repo', icon: FolderGit2 },
      { id: 'creator', label: 'Music Video Reuse', keywords: 'tellemthatsme ffmpeg shorts clips demucs', icon: Video },
    ],
  },
  {
    groupLabel: 'Sailing HQ',
    items: [
      { id: 'deal-radar', label: 'SE QLD Deal Radar', keywords: 'substation33 gumtree cash converters gear', icon: Radar },
      { id: 'solar', label: 'Solar & Power Sizer', keywords: 'lifepo4 battery watts starlink moreton bay', icon: Sun },
      { id: 'boats', label: 'Boat Total-Cost Radar', keywords: 'compass 28 duncanson slipway msq rego', icon: Compass },
      { id: 'marine-survey', label: 'Boat Survey Scorecard', keywords: 'hull keel seacock rigging inspection', icon: Sailboat },
      { id: 'sailing-fund', label: 'Sailing HQ Escrow Fund', keywords: 'ledger csv savings target goal', icon: Anchor },
    ],
  },
  {
    groupLabel: 'Planning & Docs',
    items: [
      { id: 'financial-model', label: 'Financial Simulator', keywords: 'ato tax 2026 gst cash flow runway', icon: TrendingUp },
      { id: 'full-doc', label: 'Master Plan Document', keywords: 'markdown export documentation audit', icon: FileText },
    ],
  },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenQuickJump }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const activeItemLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Executive Overview';

  const handleSelect = (id: string) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  const renderGroups = () => (
    <nav className="space-y-5" aria-label="Primary operational modules">
      {NAV_GROUPS.map((group) => (
        <div key={group.groupLabel}>
          <h3 className="px-2.5 mb-1.5 text-[11px] font-mono font-semibold text-zinc-500">
            {group.groupLabel}
          </h3>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center space-x-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-left transition-colors duration-150 ${
                    isActive
                      ? 'bg-zinc-800/90 text-emerald-400 border border-zinc-700/80'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/70 border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-400' : 'text-zinc-500'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800 px-4 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-7 h-7 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono font-bold text-xs shrink-0">
            AI
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-1.5 font-mono text-sm font-bold text-white">
              <span className="whitespace-nowrap">AusAI</span>
              <span className="text-zinc-600" aria-hidden="true">·</span>
              <span className="text-xs font-normal text-zinc-400 truncate">{activeItemLabel}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenQuickJump}
            aria-label="Open quick jump search"
            className="p-2 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="p-2 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="lg:hidden fixed inset-0 z-50 flex"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-zinc-950 border-r border-zinc-800 h-full overflow-y-auto p-4 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono font-bold text-xs">
                    AI
                  </div>
                  <div>
                    <span className="font-mono font-bold text-white text-sm block">AusAI · ausai.tech</span>
                    <span className="text-[11px] font-mono text-zinc-500">Brisbane, QLD · $0 Start</span>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close navigation drawer"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderGroups()}
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-zinc-950 border-r border-zinc-800/90">
        <div className="p-4 border-b border-zinc-800/90 space-y-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono font-bold text-sm shrink-0">
              AI
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <span className="font-mono font-bold tracking-tight text-white text-base whitespace-nowrap">
                  AusAI
                </span>
                <span className="text-[11px] text-zinc-500 font-mono whitespace-nowrap">
                  · ausai.tech
                </span>
              </div>
              <p className="text-[11px] font-mono text-zinc-400 truncate">
                Brisbane, QLD · $0 Start
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenQuickJump}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 text-xs font-mono text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <span className="flex items-center space-x-2">
              <Search className="w-3.5 h-3.5 text-zinc-500" />
              <span>Quick Jump...</span>
            </span>
            <span className="text-[10px] text-zinc-500">Ctrl K</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5">{renderGroups()}</div>
      </aside>
    </>
  );
};
