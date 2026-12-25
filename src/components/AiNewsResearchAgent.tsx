import React, { useState } from 'react';
import {
  Newspaper,
  Copy,
  Check,
  ShieldCheck,
  Video,
  Linkedin,
  Facebook,
  Sparkles,
  Loader2,
  AlertCircle,
  Plus,
  Globe,
  ExternalLink,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { AI_NEWS_ARTICLES } from '../data/masterRebuildData';
import { AiNewsArticle } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import { copyTextToClipboard, safeExternalUrl } from '../utils/workspaceBackup';

export const AiNewsResearchAgent: React.FC = () => {
  const [articles, setArticles, resetArticles] = usePersistedState<AiNewsArticle[]>(
    'ai_news_articles',
    AI_NEWS_ARTICLES
  );
  const [selectedId, setSelectedId] = useState<string>(AI_NEWS_ARTICLES[0]?.id ?? '');
  const [activePlatform, setActivePlatform] = useState<'linkedin' | 'youtube' | 'facebook'>('linkedin');
  const [copied, setCopied] = useState<boolean>(false);

  const [customHeadline, setCustomHeadline] = useState<string>('');
  const [customSummary, setCustomSummary] = useState<string>('');
  const [customSourceUrl, setCustomSourceUrl] = useState<string>('#');
  const [customSourceName, setCustomSourceName] = useState<string>('Custom Research Brief');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isFetchingNews, setIsFetchingNews] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedArticle =
    articles.find((a) => a.id === selectedId) || articles[0] || AI_NEWS_ARTICLES[0];

  const getActivePostContent = () => {
    switch (activePlatform) {
      case 'linkedin':
        return selectedArticle.generatedSocialPost.linkedIn;
      case 'youtube':
        return selectedArticle.generatedSocialPost.youtubeShortScript;
      case 'facebook':
        return selectedArticle.generatedSocialPost.facebookGroup;
    }
  };

  const handleCopy = async () => {
    await copyTextToClipboard(getActivePostContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const [groundingNotice, setGroundingNotice] = useState<string | null>(null);

  const handleFetchTopicWithWeb = async () => {
    const query = customHeadline.trim() || 'Latest local AI open-source LLM or Queensland SME technology news';
    setIsFetchingNews(true);
    setErrorMsg(null);
    setGroundingNotice(null);
    try {
      const res = await fetch('/api/ai/research-live', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Search failed (${res.status})`);
      if (!customHeadline.trim()) {
        setCustomHeadline('Latest Local AI & QLD SME Tech Briefing');
      }
      setCustomSummary(String(data.summary || '').slice(0, 500));
      if (Array.isArray(data.sources) && data.sources.length > 0 && data.sources[0]?.uri) {
        setCustomSourceUrl(safeExternalUrl(data.sources[0].uri));
        setCustomSourceName(String(data.sources[0].title || 'Live Verified Source').slice(0, 80));
      } else {
        setCustomSourceUrl('#');
        setCustomSourceName('Custom Research Brief');
      }
      if (!data.grounded && data.groundingNotice) {
        setGroundingNotice(data.groundingNotice);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to fetch live briefing.');
    } finally {
      setIsFetchingNews(false);
    }
  };

  const handleRegenerateWithAi = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/ai/generate-social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline: selectedArticle.headline,
          summary: selectedArticle.summary,
          relevance: selectedArticle.relevanceToAusAI,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }

      const updated: AiNewsArticle = {
        ...selectedArticle,
        generatedSocialPost: {
          linkedIn: data.linkedIn || selectedArticle.generatedSocialPost.linkedIn,
          youtubeShortScript: data.youtubeShortScript || selectedArticle.generatedSocialPost.youtubeShortScript,
          facebookGroup: data.facebookGroup || selectedArticle.generatedSocialPost.facebookGroup,
        },
      };

      setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate social copy.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddCustomBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customHeadline.trim()) return;
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/ai/generate-social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline: customHeadline.trim(),
          summary: customSummary.trim() || customHeadline.trim(),
          relevance: 'Practical application for Australian trades, SMEs, and off-grid creators.',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }

      const newArt: AiNewsArticle = {
        id: `news-custom-${Date.now()}`,
        headline: customHeadline.trim(),
        summary: customSummary.trim() || 'Custom intelligence brief generated via AusAI News Radar.',
        sourceType: customSourceUrl !== '#' ? 'OFFICIAL_GOV' : 'TECH_PUBLICATION',
        sourceName: customSourceName,
        sourceUrl: customSourceUrl,
        date: new Date().toISOString().substring(0, 10),
        relevanceToAusAI: 'Tailored for Queensland small businesses and AusAI client outreach.',
        generatedSocialPost: {
          linkedIn: data.linkedIn || '',
          youtubeShortScript: data.youtubeShortScript || '',
          facebookGroup: data.facebookGroup || '',
        },
      };

      setArticles((prev) => [newArt, ...prev]);
      setSelectedId(newArt.id);
      setCustomHeadline('');
      setCustomSummary('');
      setCustomSourceUrl('#');
      setCustomSourceName('Custom Research Brief');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create brief.');
    } finally {
      setIsGenerating(false);
    }
  };

  const defaultIds = new Set(AI_NEWS_ARTICLES.map((a) => a.id));
  const handleDeleteArticle = (id: string) => {
    setArticles((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (selectedId === id && next.length > 0) {
        setSelectedId(next[0].id);
      }
      return next;
    });
  };

  const safeSourceLink = safeExternalUrl(selectedArticle.sourceUrl);

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <Newspaper className="w-4 h-4" />
              <span>Content Engine &amp; Intelligence Radar</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              AI News Research &amp; Multi-Channel Dispatcher
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Prioritizes official government grants, research releases, and open-source tools. Pull verified facts from web search or draft anti-hype posts for LinkedIn, YouTube Shorts, and local tradie groups.
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs font-mono text-zinc-400">
            <span className="flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Gov &gt; Papers &gt; GitHub</span>
            </span>
            <button
              type="button"
              onClick={() => {
                resetArticles();
                setSelectedId(AI_NEWS_ARTICLES[0]?.id ?? '');
              }}
              aria-label="Reset to verified December 2026 feed"
              title="Reset to verified feed"
              className="p-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Custom News Topic Form */}
      <form onSubmit={handleAddCustomBrief} className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 flex flex-col lg:flex-row gap-3 items-end">
        <div className="flex-1 w-full">
          <label htmlFor="news-custom-headline" className="text-zinc-400 font-mono text-[11px] block mb-1">New Topic or Verified Headline</label>
          <input
            id="news-custom-headline"
            type="text"
            value={customHeadline}
            onChange={(e) => setCustomHeadline(e.target.value)}
            placeholder="e.g. Ollama local inference update or QLD digital grant..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-xs text-zinc-200 focus:outline-none"
          />
        </div>
        <div className="flex-1 w-full">
          <label htmlFor="news-custom-summary" className="text-zinc-400 font-mono text-[11px] block mb-1">Key Facts / Summary (or pull via Web Search)</label>
          <input
            id="news-custom-summary"
            type="text"
            value={customSummary}
            onChange={(e) => setCustomSummary(e.target.value)}
            placeholder="Paste notes or click Pull Live Facts..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-xs text-zinc-200 focus:outline-none"
          />
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={handleFetchTopicWithWeb}
            disabled={isFetchingNews || isGenerating}
            className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-cyan-300 border border-zinc-700 font-semibold text-xs rounded flex items-center space-x-1.5 transition-colors"
          >
            {isFetchingNews ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
            <span>{isFetchingNews ? 'Pulling...' : 'Pull Live Facts'}</span>
          </button>
          <button
            type="submit"
            disabled={isGenerating || !customHeadline.trim()}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-semibold text-xs rounded flex items-center space-x-1.5 transition-colors"
          >
            {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            <span>Draft 3 Posts with AI</span>
          </button>
        </div>
      </form>

      {groundingNotice && (
        <div className="p-3 rounded bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200 flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{groundingNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-3">
          {articles.map((art) => {
            const isSelected = selectedArticle.id === art.id;
            const isCustom = !defaultIds.has(art.id);
            return (
              <div
                key={art.id}
                className={`p-4 rounded-lg transition-colors border ${
                  isSelected
                    ? 'bg-zinc-900 border-emerald-500/60'
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-1.5">
                  <span className="text-emerald-400">{art.sourceType.replace(/_/g, ' ')}</span>
                  <div className="flex items-center space-x-2">
                    <span>{art.date}</span>
                    {isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteArticle(art.id)}
                        aria-label={`Delete brief ${art.headline}`}
                        className="p-0.5 text-zinc-500 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(art.id)}
                  className="w-full text-left"
                >
                  <h3 className="text-sm font-bold text-white leading-snug">
                    {art.headline}
                  </h3>

                  <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                    {art.summary}
                  </p>

                  <div className="mt-3 pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-zinc-500 truncate max-w-[240px]">
                      {art.sourceName}
                    </span>
                    <span className="text-emerald-400">
                      {isSelected ? 'Selected' : 'View Drafts →'}
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
              <div className="flex items-center space-x-1 bg-zinc-900 p-1 rounded border border-zinc-800">
                <button
                  type="button"
                  aria-pressed={activePlatform === 'linkedin'}
                  onClick={() => setActivePlatform('linkedin')}
                  className={`px-3 py-1 rounded text-xs transition-colors flex items-center space-x-1 ${
                    activePlatform === 'linkedin'
                      ? 'bg-zinc-800 text-blue-400 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Linkedin className="w-3 h-3" />
                  <span>LinkedIn</span>
                </button>

                <button
                  type="button"
                  aria-pressed={activePlatform === 'youtube'}
                  onClick={() => setActivePlatform('youtube')}
                  className={`px-3 py-1 rounded text-xs transition-colors flex items-center space-x-1 ${
                    activePlatform === 'youtube'
                      ? 'bg-zinc-800 text-red-400 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Video className="w-3 h-3" />
                  <span>Shorts</span>
                </button>

                <button
                  type="button"
                  aria-pressed={activePlatform === 'facebook'}
                  onClick={() => setActivePlatform('facebook')}
                  className={`px-3 py-1 rounded text-xs transition-colors flex items-center space-x-1 ${
                    activePlatform === 'facebook'
                      ? 'bg-zinc-800 text-emerald-400 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Facebook className="w-3 h-3" />
                  <span>Tradie Groups</span>
                </button>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleRegenerateWithAi}
                  disabled={isGenerating}
                  className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-emerald-300 border border-zinc-700 rounded flex items-center space-x-1 transition-colors"
                >
                  {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Refresh AI</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded flex items-center space-x-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500 font-mono text-[11px] block">
                  Commercial Relevance to AusAI
                </span>
                {safeSourceLink !== '#' && (
                  <a
                    href={safeSourceLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 inline-flex items-center space-x-1"
                  >
                    <span>Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <p className="text-zinc-300 text-xs leading-relaxed bg-zinc-900/50 p-2.5 rounded border border-zinc-800">
                {selectedArticle.relevanceToAusAI}
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor="news-draft-textarea" className="text-zinc-500 font-mono text-[11px] block">
                Draft Post ({activePlatform})
              </label>
              <textarea
                id="news-draft-textarea"
                readOnly
                value={getActivePostContent()}
                rows={10}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-3 text-xs font-mono text-zinc-200 leading-relaxed focus:outline-none resize-y"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
