import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Circle,
  Flame,
  RotateCcw,
  FileDown,
} from 'lucide-react';
import {
  SEVEN_DAY_PLAN,
  REVENUE_LADDER,
  TODAY_SURVIVAL_ACTIONS,
  MACRO_HORIZONS,
} from '../data/masterRebuildData';
import { usePersistedState } from '../hooks/usePersistedState';
import { ExecutiveExportModal } from './ExecutiveExportModal';

export const ExecutionRoadmap: React.FC = () => {
  const [activePlanTab, setActivePlanTab] = useState<'today' | '7days' | 'ladder' | 'macro'>('today');
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [todayCompleted, setTodayCompleted, resetToday] = usePersistedState<Record<string, boolean>>('today_actions', {
    't-1': false,
    't-2': false,
    't-3': false,
    't-4': false,
    't-5': false,
  });
  const [sevenDayCompleted, setSevenDayCompleted, resetSevenDay] = usePersistedState<
    Record<string, boolean>
  >('seven_day_completed', {});

  const toggleToday = (id: string) => {
    setTodayCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleDay = (dayNumber: number) => {
    const key = `day-${dayNumber}`;
    setSevenDayCompleted((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedDaysCount = SEVEN_DAY_PLAN.filter((d) =>
    Boolean(sevenDayCompleted[`day-${d.day}`])
  ).length;

  const todayTasks = TODAY_SURVIVAL_ACTIONS;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <CalendarCheck className="w-4 h-4" />
              <span>TIME-BOUND EXECUTION SYSTEM</span>
            </div>
            <h2 className="text-lg font-bold text-white font-mono">
              Action Blueprint: Today, 7-Day &amp; Revenue Ladder
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Concrete operational sequences designed for immediate execution starting from $0 capital. No vague theories—only real tasks, exact tools, and measurable milestones.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex flex-wrap gap-1 bg-zinc-950 p-1 rounded border border-zinc-800">
              <button
                type="button"
                aria-pressed={activePlanTab === 'today'}
                onClick={() => setActivePlanTab('today')}
                className={`px-3 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap ${
                  activePlanTab === 'today'
                    ? 'bg-zinc-800 text-emerald-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Today&apos;s Actions
              </button>
              <button
                type="button"
                aria-pressed={activePlanTab === '7days'}
                onClick={() => setActivePlanTab('7days')}
                className={`px-3 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap ${
                  activePlanTab === '7days'
                    ? 'bg-zinc-800 text-emerald-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                7-Day Plan ({completedDaysCount}/7)
              </button>
              <button
                type="button"
                aria-pressed={activePlanTab === 'ladder'}
                onClick={() => setActivePlanTab('ladder')}
                className={`px-3 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap ${
                  activePlanTab === 'ladder'
                    ? 'bg-zinc-800 text-emerald-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                First $10 to $10k
              </button>
              <button
                type="button"
                aria-pressed={activePlanTab === 'macro'}
                onClick={() => setActivePlanTab('macro')}
                className={`px-3 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap ${
                  activePlanTab === 'macro'
                    ? 'bg-zinc-800 text-emerald-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                30d / 90d / 12mo
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowExportModal(true)}
              className="px-3 py-1.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-mono text-xs flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export Package</span>
            </button>
          </div>
        </div>
      </div>

      {/* TODAY'S TAB */}
      {activePlanTab === 'today' && (
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-zinc-950 border border-emerald-500/40 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-emerald-400 font-bold flex items-center space-x-1.5">
                <Flame className="w-4 h-4 text-emerald-400" />
                <span>WHAT TO DO TODAY: THE 5 SURVIVAL &amp; CASH TRIGGERS</span>
              </span>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-mono text-zinc-500">
                  {Object.values(todayCompleted).filter(Boolean).length} of 5 Completed
                </span>
                <button
                  type="button"
                  onClick={resetToday}
                  aria-label="Reset Today's Checklist"
                  title="Reset Today's Checklist"
                  className="p-1 rounded bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            </div>
            <p className="text-xs text-zinc-400">
              Focus entirely on these 5 steps today. Do not get distracted by boat searches or theoretical tech stacks until these concrete survival and cash steps are locked in.
            </p>
          </div>

          <div className="space-y-3">
            {todayTasks.map((t) => {
              const isDone = Boolean(todayCompleted[t.id]);
              return (
                <button
                  type="button"
                  key={t.id}
                  aria-pressed={isDone}
                  onClick={() => toggleToday(t.id)}
                  className={`w-full text-left p-4 rounded-lg border transition-all flex items-start space-x-3 ${
                    isDone 
                      ? 'bg-zinc-900/30 border-zinc-800/60 opacity-60' 
                      : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <span className="mt-0.5 text-emerald-400 shrink-0" aria-hidden="true">
                    {isDone ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <Circle className="w-5 h-5 text-zinc-600" />}
                  </span>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-mono font-bold ${isDone ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                        {t.action}
                      </span>
                      <span className="text-[11px] font-mono text-emerald-400 shrink-0">{t.time}</span>
                    </div>

                    <p className={`text-xs leading-relaxed ${isDone ? 'line-through text-zinc-600' : 'text-zinc-400'}`}>
                      {t.detail}
                    </p>

                    <div className="pt-1 text-[10px] font-mono text-zinc-500">
                      TOOL: {t.tool}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 7-DAY PLAN TAB */}
      {activePlanTab === '7days' && (
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-mono font-bold text-emerald-400">
                7-DAY SPRINT EXECUTION TRACKER
              </span>
              <p className="text-xs text-zinc-400">
                Mark each day complete as you hit its success condition. Progress persists locally.
              </p>
            </div>
            <div className="flex items-center space-x-2 font-mono text-xs">
              <span className="text-emerald-400 font-bold">{completedDaysCount} / 7 Days Done</span>
              <button
                type="button"
                onClick={resetSevenDay}
                aria-label="Reset 7-day sprint progress"
                title="Reset 7-Day Progress"
                className="p-1.5 rounded bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SEVEN_DAY_PLAN.map((day) => {
              const isDayDone = Boolean(sevenDayCompleted[`day-${day.day}`]);
              return (
                <div
                  key={day.day}
                  className={`p-4 rounded-lg border space-y-3 flex flex-col justify-between transition-colors ${
                    isDayDone
                      ? 'bg-zinc-900/40 border-emerald-500/40'
                      : 'bg-zinc-950 border-zinc-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-800/60">
                      <button
                        type="button"
                        aria-pressed={isDayDone}
                        onClick={() => toggleDay(day.day)}
                        className="flex items-center space-x-2 text-xs font-mono font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
                      >
                        {isDayDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-zinc-600 shrink-0" />
                        )}
                        <span>
                          DAY {day.day}: {day.timeCommitment}
                        </span>
                      </button>
                      <span className="text-[11px] font-mono text-zinc-400 shrink-0">
                        CAPEX: ${day.cashRequiredAud}
                      </span>
                    </div>

                    <h3
                      className={`text-sm font-mono font-bold mt-2 ${
                        isDayDone ? 'line-through text-zinc-400' : 'text-white'
                      }`}
                    >
                      {day.title}
                    </h3>

                    <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                      {day.exactTask}
                    </p>

                    {day.actionScriptOrChecklist.length > 0 && (
                      <ul className="mt-2.5 space-y-1 text-[11px] text-zinc-400 list-disc list-inside">
                        {day.actionScriptOrChecklist.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-3 p-2.5 rounded bg-zinc-900/60 border border-zinc-800/80 text-[11px] font-mono text-zinc-400 space-y-1">
                      <span className="text-emerald-400 font-bold block">SUCCESS CONDITION:</span>
                      <p className="text-zinc-300">{day.successCondition}</p>
                      <span className="text-zinc-500 block pt-1">
                        Output: {day.expectedOutput}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-800/60 text-[10px] font-mono text-zinc-500">
                    <span>TOOLS: {day.toolsNeeded.join(', ')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* REVENUE LADDER TAB */}
      {activePlanTab === 'ladder' && (
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
            <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-2">
              The Pragmatic Reinvestment Escalator ($10 to $10,000 AUD)
            </h3>
            <p className="text-xs text-zinc-400">
              Every single dollar is accounted for. Surplus cash flows directly from living security to hardware resilience, then straight into the Sailing HQ acquisition fund.
            </p>
          </div>

          <div className="space-y-3">
            {REVENUE_LADDER.map((step, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-zinc-800/60">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {step.milestone}
                    </span>
                    <span className="text-zinc-600" aria-hidden="true">·</span>
                    <h4 className="text-sm font-bold text-white font-mono">{step.exactOffer}</h4>
                  </div>
                  <span className="text-xs font-mono text-zinc-400 font-bold">
                    Margin: {step.grossMarginPercent}%
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
                  <div>
                    <span className="text-zinc-500 text-[10px] block">TARGET CUSTOMER</span>
                    <span className="text-zinc-300">{step.customerProfile}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block">ACQUISITION CHANNEL</span>
                    <span className="text-zinc-300">{step.acquisitionChannel}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block">REINVESTMENT ALLOCATION</span>
                    <span className="text-emerald-400">{step.reinvestmentSplit}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MACRO HORIZONS TAB */}
      {activePlanTab === 'macro' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MACRO_HORIZONS.map((horizon, idx) => {
            const accentClass =
              idx === 0 ? 'text-cyan-400' : idx === 1 ? 'text-emerald-400' : 'text-amber-400';
            return (
              <div key={horizon.horizon} className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-3">
                <span className={`text-xs font-mono font-bold ${accentClass}`}>{horizon.horizon}</span>
                <h3 className="text-base font-mono font-bold text-white">{horizon.title}</h3>
                <ul className="list-disc list-inside text-xs text-zinc-400 space-y-2 leading-relaxed font-sans">
                  {horizon.outcomes.map((outcome) => (
                    <li key={outcome}>{outcome}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      <ExecutiveExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
    </div>
  );
};
