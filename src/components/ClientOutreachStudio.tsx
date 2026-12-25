import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Copy,
  Check,
  Sparkles,
  Loader2,
  AlertCircle,
  Send,
  ListPlus,
  Trash2,
  Download,
} from 'lucide-react';
import { KANBAN_TASKS, OUTREACH_SCRIPTS } from '../data/masterRebuildData';
import { KanbanTask, OutreachLogEntry, OutreachScript } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import { personalizeOutreachScript } from '../utils/ausaiCalculators';
import { buildCsvDocument, copyTextToClipboard } from '../utils/workspaceBackup';
import { triggerTextDownload } from '../utils/executiveExport';

interface OutreachPrefs {
  selectedId: string;
  ownerName: string;
  businessName: string;
  suburb: string;
  customObservation: string;
}

const DAILY_OUTBOUND_CAP = 15;

export const ClientOutreachStudio: React.FC = () => {
  const [prefs, setPrefs] = usePersistedState<OutreachPrefs>('outreach_studio_prefs', {
    selectedId: OUTREACH_SCRIPTS[0].id,
    ownerName: 'Dave',
    businessName: 'Miller Electrical',
    suburb: 'Brisbane Bayside',
    customObservation: '',
  });
  const [outreachLog, setOutreachLog] = usePersistedState<OutreachLogEntry[]>('outreach_log', []);
  const [, setKanbanTasks] = usePersistedState<KanbanTask[]>('kanban_tasks', KANBAN_TASKS);

  const selectedScript: OutreachScript =
    OUTREACH_SCRIPTS.find((s) => s.id === prefs.selectedId) || OUTREACH_SCRIPTS[0];

  const { ownerName, businessName, suburb, customObservation } = prefs;
  const setSelectedScript = (s: OutreachScript) =>
    setPrefs((prev) => ({ ...prev, selectedId: s.id }));
  const setOwnerName = (v: string) => setPrefs((prev) => ({ ...prev, ownerName: v }));
  const setBusinessName = (v: string) => setPrefs((prev) => ({ ...prev, businessName: v }));
  const setSuburb = (v: string) => setPrefs((prev) => ({ ...prev, suburb: v }));
  const setCustomObservation = (v: string) =>
    setPrefs((prev) => ({ ...prev, customObservation: v }));

  const [aiDraft, setAiDraft] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  useEffect(() => {
    setAiDraft(null);
    setErrorMsg(null);
  }, [selectedScript.id, ownerName, businessName, suburb]);

  const todayIso = new Date().toISOString().substring(0, 10);
  const sentTodayCount = outreachLog.filter((item) => item.date === todayIso).length;
  const activeRepliesCount = outreachLog.filter(
    (item) => item.status === 'REPLIED' || item.status === 'QUOTED'
  ).length;
  const wonCount = outreachLog.filter((item) => item.status === 'WON').length;

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const getCustomizedScriptText = () =>
    personalizeOutreachScript(selectedScript, { ownerName, businessName, suburb });

  const displayedText = aiDraft ?? getCustomizedScriptText();

  const handleTailorWithAi = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/ai/tailor-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'outreach',
          contactName: ownerName,
          businessName,
          location: suburb,
          industry: selectedScript.industry,
          painPoint: selectedScript.painPoint,
          customNotes: `Channel: ${selectedScript.channel}. Observation: ${customObservation || 'No automated contact reply on website.'}`,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      setAiDraft(data.text || getCustomizedScriptText());
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate AI pitch.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    await copyTextToClipboard(displayedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogSent = () => {
    const cleanBusiness = businessName.trim() || 'Unnamed Prospect';
    const cleanOwner = ownerName.trim() || 'Owner';
    const entry: OutreachLogEntry = {
      id: `out-${Date.now()}`,
      date: todayIso,
      ownerName: cleanOwner,
      businessName: cleanBusiness,
      suburb: suburb.trim() || 'Brisbane, QLD',
      channel: selectedScript.channel,
      industry: selectedScript.industry,
      status: 'SENT',
      notes: customObservation.trim() || selectedScript.hookHeadline,
    };
    setOutreachLog((prev) => [entry, ...prev]);
    showNotice(`Logged outreach to ${cleanBusiness} (${sentTodayCount + 1}/${DAILY_OUTBOUND_CAP} today).`);
  };

  const handleUpdateEntryStatus = (id: string, status: OutreachLogEntry['status']) => {
    setOutreachLog((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  };

  const handleDeleteEntry = (id: string) => {
    setOutreachLog((prev) => prev.filter((e) => e.id !== id));
  };

  const handleQueueFollowUp = (entry: OutreachLogEntry) => {
    const task: KanbanTask = {
      id: `task-outreach-${Date.now()}`,
      title: `48h Follow-Up: ${entry.businessName} (${entry.ownerName})`,
      description: `Follow up on ${entry.channel.replace(/_/g, ' ')} outreach in ${entry.suburb}. Context: ${entry.notes || entry.industry}.`,
      status: 'NEXT',
      priority: 'HIGH',
      impactUrgencyScore: 86,
      category: 'REVENUE',
      estimatedHours: 0.5,
      costAud: 0,
    };
    setKanbanTasks((prev) => [task, ...prev]);
    showNotice(`Queued 48h follow-up for ${entry.businessName} in Kanban NEXT.`);
  };

  const handleExportCsv = () => {
    const csv = buildCsvDocument(
      ['Date', 'Business', 'Owner', 'Suburb', 'Industry', 'Channel', 'Status', 'Notes'],
      outreachLog.map((e) => [
        e.date,
        e.businessName,
        e.ownerName,
        e.suburb,
        e.industry,
        e.channel,
        e.status,
        e.notes || '',
      ])
    );
    triggerTextDownload(csv, `AusAI_Outbound_CRM_${todayIso}.csv`, 'text/csv;charset=utf-8');
    showNotice(`Exported ${outreachLog.length} outreach records to CSV.`);
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <MessageSquare className="w-4 h-4" />
              <span>Client Acquisition &amp; Outreach Studio</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              Australian Small-Business Pitch Engine
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Turn cold inquiries into paid $85–$480 jobs without hype or pushy tactics. Customize templates directly, tailor with Gemini, and log sent prospects against the 15/day anti-spam cap.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="text-right">
              <span className="text-zinc-500 text-[10px] block uppercase">Today&apos;s Outbound</span>
              <span
                className={`font-bold ${
                  sentTodayCount >= DAILY_OUTBOUND_CAP ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {sentTodayCount} / {DAILY_OUTBOUND_CAP} cap
              </span>
            </div>
            <div className="text-right border-l border-zinc-800 pl-4">
              <span className="text-zinc-500 text-[10px] block uppercase">Active / Won</span>
              <span className="text-cyan-400 font-bold">
                {activeRepliesCount} / {wonCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Script Channel Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {OUTREACH_SCRIPTS.map((script) => {
          const isSelected = selectedScript.id === script.id;
          return (
            <button
              type="button"
              key={script.id}
              aria-pressed={isSelected}
              onClick={() => setSelectedScript(script)}
              className={`p-3 rounded-lg text-left border transition-colors ${
                isSelected
                  ? 'bg-zinc-900 border-emerald-500/60 text-white'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <div className="text-[11px] font-mono text-zinc-500 truncate">{script.industry}</div>
              <div className="text-xs font-semibold mt-1 text-zinc-100 truncate">{script.hookHeadline}</div>
              <span className="text-[11px] font-mono text-emerald-400 mt-1 block">
                {script.channel.replace(/_/g, ' ')}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4 text-xs">
            <h3 className="text-xs font-mono font-bold text-white pb-2 border-b border-zinc-800">
              Personalization Fields
            </h3>

            <div className="space-y-3">
              <div>
                <label htmlFor="outreach-owner-name" className="text-zinc-400 font-mono text-[11px] block mb-1">Prospect Owner Name</label>
                <input
                  id="outreach-owner-name"
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label htmlFor="outreach-business-name" className="text-zinc-400 font-mono text-[11px] block mb-1">Business Name</label>
                <input
                  id="outreach-business-name"
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label htmlFor="outreach-suburb" className="text-zinc-400 font-mono text-[11px] block mb-1">Suburb / Region</label>
                <input
                  id="outreach-suburb"
                  type="text"
                  value={suburb}
                  onChange={(e) => setSuburb(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label htmlFor="outreach-observation" className="text-zinc-400 font-mono text-[11px] block mb-1">Observed Issue (for AI Tailoring &amp; CRM Log)</label>
                <input
                  id="outreach-observation"
                  type="text"
                  value={customObservation}
                  onChange={(e) => setCustomObservation(e.target.value)}
                  placeholder="e.g. Missing SPF record, slow contact form reply..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-emerald-500/60"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-800 space-y-1.5">
              <span className="text-zinc-400 text-[11px] font-mono font-semibold block">Target Pain Point</span>
              <p className="text-zinc-300 text-xs leading-relaxed">
                {selectedScript.painPoint}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
              <div>
                <span className="text-[11px] font-mono text-emerald-400">
                  {selectedScript.channel.replace(/_/g, ' ')}
                </span>
                <h4 className="text-sm font-bold text-white mt-0.5">
                  {selectedScript.hookHeadline}
                </h4>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTailorWithAi}
                  disabled={isGenerating}
                  className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-emerald-300 border border-zinc-700 text-xs font-medium rounded flex items-center space-x-1.5 transition-colors"
                >
                  {isGenerating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{isGenerating ? 'Tailoring...' : 'Tailor with AI'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded flex items-center space-x-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Script'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogSent}
                  className="px-3 py-1.5 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 font-semibold text-xs rounded flex items-center space-x-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Log Sent</span>
                </button>
              </div>
            </div>

            {actionNotice && (
              <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-500/40 text-xs font-mono text-emerald-300">
                {actionNotice}
              </div>
            )}

            {errorMsg && (
              <div className="p-2.5 rounded bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <textarea
              aria-label="Customized outreach script"
              readOnly
              value={displayedText}
              rows={11}
              className="w-full bg-zinc-900 border border-zinc-800 rounded p-3.5 text-xs font-mono text-zinc-200 leading-relaxed focus:outline-none resize-y"
            />

            <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-400">
              <span className="text-emerald-400 font-semibold">AusAI Delivery Standard: </span>
              Send during Australian business hours (08:00–17:00) and cap outbound volume at 15 tailored prospects per day.
            </div>
          </div>
        </div>
      </div>

      {/* Persisted Daily Outbound CRM Log */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
          <div>
            <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Daily Outbound Tracker &amp; Follow-Up Queue ({outreachLog.length} Logged)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Track every prospect sent, update response status, and push 48-hour follow-ups straight into your Master Kanban board.
            </p>
          </div>
          {outreachLog.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-mono flex items-center space-x-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {outreachLog.length === 0 ? (
          <div className="p-6 rounded border border-dashed border-zinc-800 text-center text-xs font-mono text-zinc-500">
            No outbound pitches logged yet. Personalize a prospect above and click <span className="text-cyan-400 font-semibold">Log Sent</span> after messaging them.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="text-[11px] text-zinc-500 border-b border-zinc-800">
                <tr>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Prospect</th>
                  <th className="py-2 pr-3">Channel</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {outreachLog.map((entry) => (
                  <tr key={entry.id} className="hover:bg-zinc-900/40">
                    <td className="py-2.5 pr-3 text-zinc-400 whitespace-nowrap">{entry.date}</td>
                    <td className="py-2.5 pr-3">
                      <div className="text-zinc-100 font-semibold">{entry.businessName}</div>
                      <div className="text-[11px] text-zinc-500">
                        {entry.ownerName} · {entry.suburb}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 text-zinc-400 whitespace-nowrap">
                      {entry.channel.replace(/_/g, ' ')}
                    </td>
                    <td className="py-2.5 pr-3">
                      <select
                        aria-label={`Outreach status for ${entry.businessName}`}
                        value={entry.status}
                        onChange={(e) =>
                          handleUpdateEntryStatus(
                            entry.id,
                            e.target.value as OutreachLogEntry['status']
                          )
                        }
                        className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-[11px] text-zinc-200 focus:outline-none focus:border-emerald-500/60"
                      >
                        <option value="SENT">SENT</option>
                        <option value="REPLIED">REPLIED</option>
                        <option value="QUOTED">QUOTED</option>
                        <option value="WON">WON</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleQueueFollowUp(entry)}
                          title="Queue 48h follow-up in Kanban"
                          className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-emerald-400 text-[11px] inline-flex items-center space-x-1 transition-colors"
                        >
                          <ListPlus className="w-3 h-3" />
                          <span>Kanban</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          aria-label={`Remove ${entry.businessName} from outbound log`}
                          className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-900 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
