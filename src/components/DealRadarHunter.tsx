import React, { useState } from 'react';
import { 
  Radar, 
  Search, 
  ExternalLink, 
  Copy, 
  Check, 
  MapPin, 
  ShieldCheck, 
  Plus, 
  RotateCcw,
  Trash2 
} from 'lucide-react';
import { DEAL_RADAR_ITEMS } from '../data/masterRebuildData';
import { DealRadarItem } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import { copyTextToClipboard, safeExternalUrl } from '../utils/workspaceBackup';
import { calculateDealScore } from '../utils/ausaiCalculators';

export const DealRadarHunter: React.FC = () => {
  const [deals, setDeals] = usePersistedState<DealRadarItem[]>('deal_radar_items', DEAL_RADAR_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string>(DEAL_RADAR_ITEMS[0]?.id ?? '');
  const [showAddDeal, setShowAddDeal] = useState<boolean>(false);
  const [newDealTitle, setNewDealTitle] = useState<string>('');
  const [newDealLocation, setNewDealLocation] = useState<string>('Brisbane, QLD');
  const [newDealPrice, setNewDealPrice] = useState<number>(50);
  const [newDealMarketVal, setNewDealMarketVal] = useState<number>(150);
  const [newDealUrl, setNewDealUrl] = useState<string>('');

  const activeItem = deals.find((d) => d.id === activeId) || deals[0] || DEAL_RADAR_ITEMS[0];

  const handleAddDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDealTitle.trim()) return;
    const safeAsk = Number.isFinite(newDealPrice) && newDealPrice >= 0 ? newDealPrice : 0;
    const safeMarket = Number.isFinite(newDealMarketVal) && newDealMarketVal > 0 ? newDealMarketVal : 100;
    const score = calculateDealScore(safeAsk, safeMarket);
    const sanitizedUrl = newDealUrl.trim() ? safeExternalUrl(newDealUrl.trim()) : 'https://www.gumtree.com.au';
    const item: DealRadarItem = {
      id: `deal-${Date.now()}`,
      title: newDealTitle.trim(),
      category: 'TOOLS',
      source: 'Gumtree',
      location: newDealLocation.trim() || 'Brisbane, QLD',
      askingPriceAud: safeAsk,
      estimatedMarketValueAud: safeMarket,
      dealScore: score,
      condition: 'Logged Lead',
      verifiedDate: new Date().toISOString().substring(0, 10),
      pickupType: 'Local Pickup',
      buyerInquiryScript: `Hi, is the ${newDealTitle.trim()} still available in ${newDealLocation.trim() || 'Brisbane'}? I can pick it up today with PayID or cash.`,
      searchUrl: sanitizedUrl !== '#' ? sanitizedUrl : 'https://www.gumtree.com.au',
      keySpecs: ['User-logged local lead'],
    };
    setDeals((prev) => [item, ...prev]);
    setActiveId(item.id);
    setNewDealTitle('');
    setNewDealUrl('');
    setShowAddDeal(false);
  };

  const categories = [
    { id: 'ALL', label: 'All Gear' },
    { id: 'MONITOR', label: 'Monitors & Displays' },
    { id: 'BATTERY_SOLAR', label: '12V Solar & LiFePO4' },
    { id: 'NETWORKING', label: '4G/5G Routers' },
    { id: 'STORAGE', label: 'NVMe & SSD' },
    { id: 'MARINE_BOAT', label: 'Boat Hardware & Ground Tackle' },
    { id: 'GPU', label: 'GPUs' },
    { id: 'TOOLS', label: 'Logged Leads' }
  ];

  const filteredItems = deals.filter(item => {
    const matchesCat = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.source.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCopyScript = async (item: DealRadarItem) => {
    await copyTextToClipboard(item.buyerInquiryScript);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const getDealScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-400';
    if (score >= 80) return 'text-cyan-400';
    return 'text-amber-400';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <Radar className="w-4 h-4" />
              <span>EQUIPMENT ACQUISITION &amp; BARGAIN HUNTER</span>
            </div>
            <h2 className="text-lg font-bold text-white font-mono">
              South East QLD Deal Radar
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Monitors Substation33 e-waste, Gumtree Brisbane, Cash Converters, and Facebook Marketplace for discounted tech, solar arrays, and boat equipment. Objective Deal Score (0–100) measures value vs cash outlay.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search deals by gear, suburb, or store"
                placeholder="Search gear, suburb, store..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 pl-8 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 w-52 font-mono"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowAddDeal((prev) => !prev)}
              className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-mono font-bold text-xs flex items-center space-x-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Local Deal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDeals(DEAL_RADAR_ITEMS);
                setActiveId(DEAL_RADAR_ITEMS[0]?.id ?? '');
              }}
              aria-label="Reset Deal Radar to Baseline"
              title="Reset Deal Radar to Baseline"
              className="p-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Inline Log Local Deal Form */}
        {showAddDeal && (
          <form onSubmit={handleAddDeal} className="mt-4 pt-4 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 font-mono text-xs">
            <input
              type="text"
              required
              aria-label="Deal hardware title"
              placeholder="Gear or hardware title..."
              value={newDealTitle}
              onChange={(e) => setNewDealTitle(e.target.value)}
              className="lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
            />
            <input
              type="text"
              aria-label="Deal suburb or location"
              placeholder="Suburb (e.g. Loganholme)"
              value={newDealLocation}
              onChange={(e) => setNewDealLocation(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
            />
            <input
              type="url"
              aria-label="Optional public listing URL"
              placeholder="Listing URL (optional https://...)"
              value={newDealUrl}
              onChange={(e) => setNewDealUrl(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                aria-label="Asking price AUD"
                placeholder="Ask $"
                value={newDealPrice}
                onChange={(e) => setNewDealPrice(Number(e.target.value))}
                className="w-1/2 bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-zinc-200 focus:outline-none"
                title="Asking Price (AUD)"
              />
              <input
                type="number"
                min={1}
                aria-label="Estimated market value AUD"
                placeholder="Val $"
                value={newDealMarketVal}
                onChange={(e) => setNewDealMarketVal(Number(e.target.value))}
                className="w-1/2 bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-zinc-200 focus:outline-none"
                title="Estimated Market Value (AUD)"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold transition-colors"
            >
              Save Deal Lead
            </button>
          </form>
        )}

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-zinc-800/80">
          {categories.map((c) => (
            <button
              type="button"
              key={c.id}
              aria-pressed={selectedCategory === c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap ${
                selectedCategory === c.id
                  ? 'bg-zinc-800 text-emerald-400 font-bold border border-zinc-700'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Cards on Left, Buyer Inquiry & Spec Detail on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Deal Cards List */}
        <div className="lg:col-span-7 space-y-3">
          {filteredItems.length === 0 ? (
            <div className="p-8 rounded-lg bg-zinc-950 border border-dashed border-zinc-800 text-center space-y-3 font-mono text-xs">
              <p className="text-zinc-400">
                No local deals match your current category or search filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSearchQuery('');
                }}
                className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-emerald-400 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            filteredItems.map((item) => {
            const isSelected = activeItem.id === item.id;
            const savingsAud = item.estimatedMarketValueAud - item.askingPriceAud;
            const discountPct =
              item.estimatedMarketValueAud > 0
                ? Math.round((savingsAud / item.estimatedMarketValueAud) * 100)
                : 0;

            return (
              <button
                type="button"
                key={item.id}
                aria-pressed={isSelected}
                onClick={() => setActiveId(item.id)}
                className={`w-full text-left p-4 rounded-lg transition-all border ${
                  isSelected 
                    ? 'bg-zinc-900 border-emerald-500/60 shadow-sm' 
                    : 'bg-zinc-950/70 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2 text-[11px] font-mono">
                      <span className="text-zinc-300 font-semibold">{item.source}</span>
                      <span className="text-zinc-600" aria-hidden="true">·</span>
                      <span className="text-zinc-400 flex items-center space-x-1">
                        <MapPin className="w-3 h-3 text-zinc-500" />
                        <span>{item.location}</span>
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white font-mono mt-1.5">
                      {item.title}
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-base font-mono font-bold text-emerald-400">
                      ${item.askingPriceAud} AUD
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 block">
                      Val: ${item.estimatedMarketValueAud} ({discountPct}% off)
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-mono">
                  <div className="flex items-center space-x-2">
                    <span className={`font-bold ${getDealScoreColor(item.dealScore)}`}>
                      SCORE {item.dealScore}/100
                    </span>
                    <span className="text-zinc-600 hidden sm:inline" aria-hidden="true">·</span>
                    <span className="text-zinc-500 hidden sm:inline">{item.condition}</span>
                  </div>

                  <span className="text-emerald-400">
                    {isSelected ? 'Selected' : 'Inspect & Script →'}
                  </span>
                </div>
              </button>
            );
          })
          )}
        </div>

        {/* Inspector & Buyer Script Generator */}
        <div className="lg:col-span-5 space-y-4">
          <div className="lg:sticky lg:top-6 p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Lead &amp; Buyer Script Inspector
                </h3>
              </div>
              <div className="flex items-center space-x-3">
                <a
                  href={safeExternalUrl(activeItem.searchUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 flex items-center space-x-1 text-[11px]"
                >
                  <span>Open Source</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                {deals.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const remaining = deals.filter((d) => d.id !== activeItem.id);
                      setDeals(remaining);
                      if (remaining[0]) setActiveId(remaining[0].id);
                    }}
                    aria-label={`Remove ${activeItem.title} from radar`}
                    title="Remove listing from radar"
                    className="text-zinc-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <span className="text-zinc-500 text-[10px] uppercase">SELECTED GEAR</span>
              <h4 className="text-sm font-bold text-white mt-0.5">{activeItem.title}</h4>
              <p className="text-zinc-400 text-[11px] mt-1">Location: {activeItem.location} ({activeItem.pickupType})</p>
            </div>

            {/* Key Hardware Specs */}
            <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800 space-y-1.5">
              <span className="text-zinc-400 font-bold text-[10px] uppercase">VERIFIED SPECS &amp; POWER RATING</span>
              <ul className="list-disc list-inside text-zinc-300 text-[11px] space-y-0.5">
                {activeItem.keySpecs.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>

            {/* Buyer Contact Script */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-[10px] uppercase">
                  NON-MANIPULATIVE BUYER SCRIPT (SMS / GUMTREE / FB)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyScript(activeItem)}
                  className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[10px] font-bold rounded flex items-center space-x-1 transition-colors"
                >
                  {copiedId === activeItem.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === activeItem.id ? 'Copied Script!' : 'Copy Script'}</span>
                </button>
              </div>

              <textarea
                readOnly
                value={activeItem.buyerInquiryScript}
                rows={4}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2.5 text-[11px] font-mono text-zinc-300 focus:outline-none resize-none"
              />
            </div>

            <div className="p-2.5 rounded bg-zinc-900/40 border border-zinc-800 text-[11px] text-zinc-400 font-sans leading-relaxed">
              <span className="text-emerald-400 font-mono font-bold block mb-0.5">AusAI Procurement Ethics Note:</span>
              Never lowball sellers aggressively or waste their time. Offer quick, same-day cash/PayID pickup at a fair price to build genuine community relationships.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
