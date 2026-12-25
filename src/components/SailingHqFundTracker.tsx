import React, { useEffect, useState } from 'react';
import {
  Plus,
  Anchor,
  RotateCcw,
  Trash2,
  Download,
} from 'lucide-react';
import { SAILING_FUND_LEDGER } from '../data/masterRebuildData';
import { SailingFundEntry } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import { recalculateSailingLedger } from '../utils/ausaiCalculators';
import { buildCsvDocument } from '../utils/workspaceBackup';

export const SailingHqFundTracker: React.FC = () => {
  const [entries, setEntries, resetEntries] = usePersistedState<SailingFundEntry[]>(
    'sailing_fund',
    SAILING_FUND_LEDGER
  );
  const [targetAud, setTargetAud] = usePersistedState<number>('boat_target_aud', 9200);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [desc, setDesc] = useState<string>('');
  const [amount, setAmount] = useState<number>(50);
  const [category, setCategory] = useState<SailingFundEntry['category']>('CUSTOMER_REVENUE_SPLIT');

  useEffect(() => {
    if (!showAddModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAddModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddModal]);

  const summary = recalculateSailingLedger(entries, targetAud);

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc.trim() || !Number.isFinite(amount) || amount <= 0) return;

    const newEntry: SailingFundEntry = {
      id: `fund-${Date.now()}`,
      date: new Date().toISOString().substring(0, 10),
      category,
      description: desc.trim(),
      amountAud: Number(amount),
      runningTotalAud: 0, // Computed chronologically by recalculateSailingLedger
    };

    const updated = recalculateSailingLedger([...entries, newEntry], targetAud);
    setEntries(updated.entriesNewestFirst);
    setDesc('');
    setAmount(50);
    setShowAddModal(false);
  };

  const handleDeleteEntry = (id: string) => {
    const remaining = entries.filter((e) => e.id !== id);
    const recalculated = recalculateSailingLedger(remaining, targetAud);
    setEntries(recalculated.entriesNewestFirst);
  };

  const handleExportCsv = () => {
    const csv = buildCsvDocument(
      ['Date', 'Category', 'Description', 'Amount (AUD)', 'Running Escrow (AUD)'],
      [...summary.entriesNewestFirst].reverse().map((row) => [
        row.date,
        row.category.replace(/_/g, ' '),
        row.description,
        row.amountAud.toFixed(2),
        row.runningTotalAud.toFixed(2),
      ])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AusAI_SailingHQ_Escrow_Ledger_${new Date().toISOString().substring(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-amber-400 mb-1">
              <Anchor className="w-4 h-4" />
              <span>Capital Accumulation &amp; Escrow Ledger</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              Dedicated Sailing HQ Acquisition &amp; Refit Fund
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Persisted automatically and synced live with the Financial Simulator and Boat Evaluator. Export clean CSV records for sole-trader bookkeeping anytime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium rounded border border-zinc-700 flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetEntries();
                setTargetAud(9200);
              }}
              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium rounded border border-zinc-700 flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs rounded flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record Inflow</span>
            </button>
          </div>
        </div>
      </div>

      {/* Progress to Target Card */}
      <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono">
          <div>
            <span className="text-zinc-500 text-xs">Total Fund Accumulated (Cash + Assets)</span>
            <div className="text-2xl font-bold text-amber-400 mt-0.5">
              ${summary.totalFundAud.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AUD
              <span className="text-xs text-zinc-500 font-normal"> / ${targetAud.toLocaleString()} Target</span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs text-zinc-400">Progress to Float Target</span>
            <div className="text-lg font-bold text-white">{summary.progressPercent}%</div>
          </div>
        </div>

        <div className="w-full bg-zinc-900 rounded-full h-3 overflow-hidden border border-zinc-800">
          <div
            className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full transition-all duration-300"
            style={{ width: `${summary.progressPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs font-mono">
          <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800">
            <span className="text-zinc-500 text-[11px] block">Liquid Cash Escrow</span>
            <span className="text-emerald-400 font-bold">${summary.cashTotalAud.toFixed(2)} AUD</span>
          </div>

          <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800">
            <span className="text-zinc-500 text-[11px] block">Hardware &amp; Tackle Value</span>
            <span className="text-cyan-400 font-bold">${summary.physicalGearTotalAud.toFixed(2)} AUD</span>
          </div>

          <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800">
            <span className="text-zinc-500 text-[11px] block">Remaining Gap</span>
            <span className="text-zinc-300 font-bold">${summary.remainingGapAud.toFixed(2)} AUD</span>
          </div>

          <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800">
            <span className="text-zinc-500 text-[11px] block">$350 Jobs @ 35% Split</span>
            <span className="text-amber-400 font-bold">
              {Math.ceil(summary.remainingGapAud / (350 * 0.35))} jobs
            </span>
          </div>
        </div>
      </div>

      {/* Audit Ledger Table */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4 font-mono text-xs">
        <h3 className="text-xs font-bold text-white pb-2 border-b border-zinc-800">
          Historical Fund Transactions &amp; Asset Ingestion Ledger (Newest First)
        </h3>

        {summary.entriesNewestFirst.length === 0 ? (
          <div className="py-8 text-center text-zinc-500">
            No escrow entries recorded yet. Click Record Inflow to log your first allocation.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-800 text-[11px] text-zinc-500">
                  <th className="pb-2">Date</th>
                  <th className="pb-2">Type</th>
                  <th className="pb-2">Description</th>
                  <th className="pb-2 text-right">Value (AUD)</th>
                  <th className="pb-2 text-right">Running Escrow</th>
                  <th className="pb-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {summary.entriesNewestFirst.map((entry) => (
                  <tr key={entry.id} className="hover:bg-zinc-900/40">
                    <td className="py-2.5 text-zinc-400 whitespace-nowrap pr-3">{entry.date}</td>
                    <td className="py-2.5 text-zinc-400 whitespace-nowrap pr-3">
                      {entry.category.replace(/_/g, ' ')}
                    </td>
                    <td className="py-2.5 text-zinc-200 font-sans pr-3">{entry.description}</td>
                    <td className="py-2.5 text-right font-bold text-emerald-400 whitespace-nowrap">
                      +${entry.amountAud.toFixed(2)}
                    </td>
                    <td className="py-2.5 text-right text-zinc-300 whitespace-nowrap">
                      ${entry.runningTotalAud.toFixed(2)}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(entry.id)}
                        aria-label={`Delete entry ${entry.description}`}
                        title="Delete entry"
                        className="text-zinc-500 hover:text-red-400 transition-colors p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fund-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
        >
          <form
            onSubmit={handleAddEntry}
            className="bg-zinc-950 border border-zinc-800 rounded-lg p-5 max-w-md w-full space-y-4 text-xs"
          >
            <h3 id="fund-modal-title" className="text-sm font-bold text-white">
              Record Sailing HQ Capital Inflow
            </h3>

            <div className="space-y-3">
              <div>
                <label htmlFor="fund-desc" className="text-zinc-400 font-mono block mb-1">
                  Allocation Description
                </label>
                <input
                  id="fund-desc"
                  type="text"
                  required
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="e.g. 30% split from Miller Electrical Quote Job"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-amber-500/60"
                />
              </div>

              <div>
                <label htmlFor="fund-amount" className="text-zinc-400 font-mono block mb-1">
                  Amount (AUD)
                </label>
                <input
                  id="fund-amount"
                  type="number"
                  min={1}
                  step={0.5}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-amber-500/60"
                />
              </div>

              <div>
                <label htmlFor="fund-category" className="text-zinc-400 font-mono block mb-1">
                  Inflow Category
                </label>
                <select
                  id="fund-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SailingFundEntry['category'])}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-amber-500/60"
                >
                  <option value="CUSTOMER_REVENUE_SPLIT">Customer Revenue (30–50% Split)</option>
                  <option value="EQUIPMENT_VALUATION">Donated Marine Equipment Valuation</option>
                  <option value="SPONSORSHIP">Sponsorship / Patronage Pledge</option>
                  <option value="BARTER_VALUE">Service Barter Exchange Value</option>
                  <option value="DONATION">Direct Financial Contribution</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
              >
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
