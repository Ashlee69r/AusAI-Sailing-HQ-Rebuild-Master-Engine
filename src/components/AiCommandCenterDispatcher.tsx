import React, { useState } from 'react';
import {
  Play,
  Bot,
  AlertCircle,
  Plus,
  Check,
  Copy,
  Loader2,
} from 'lucide-react';
import { usePersistedState } from '../hooks/usePersistedState';
import { KANBAN_TASKS } from '../data/masterRebuildData';
import { KanbanTask } from '../types';
import { copyTextToClipboard } from '../utils/workspaceBackup';

interface AgentRole {
  id: string;
  name: string;
  roleTitle: string;
  engine: string;
  sampleTask: string;
}

interface SuggestedTask {
  title: string;
  description: string;
  category: KanbanTask['category'];
  estimatedHours: number;
  costAud: number;
}

export const AiCommandCenterDispatcher: React.FC = () => {
  const agentRoles: AgentRole[] = [
    {
      id: 'commander',
      name: 'Paperclip Commander',
      roleTitle: 'Strategic Task Decomposition & Priority Scoring',
      engine: 'Gemini 4 Hydrogen · Strategic Router',
      sampleTask:
        'Analyze today’s $0 start priorities for Brisbane tradies and generate 3 concrete outreach and cash-flow tasks for the NOW column.',
    },
    {
      id: 'operator',
      name: 'OpenClaw Operator',
      roleTitle: 'Terminal, Filesystem & Docker Execution Engine',
      engine: 'PowerShell · Docker · X:\\ai\\ Storage',
      sampleTask:
        'Provide exact PowerShell commands to verify C: drive space, check Ollama models on X:\\ai\\ollama\\models, and inspect Docker WSL2 disk usage.',
    },
    {
      id: 'intelligence',
      name: 'Hermes Research Agent',
      roleTitle: 'Australian Market & Grant Synthesizer',
      engine: 'AusAI QLD Compliance & Grant Analyst',
      sampleTask:
        'Outline how AusAI can position its $350 Tradie Automation and $480 RAG Knowledge Base to align with Business Queensland SME AI Uplift priorities.',
    },
    {
      id: 'coding',
      name: 'Gemini CLI & OpenCode',
      roleTitle: 'Zero-Cost Script & FFmpeg Generator',
      engine: 'Node.js · Python · FFmpeg Pipeline',
      sampleTask:
        'Write a clean Python or PowerShell script that hashes media files in a folder using SHA-256 and outputs a JSONL audit manifest without deleting any files.',
    },
  ];

  const [activeAgent, setActiveAgent] = useState<AgentRole>(agentRoles[0]);
  const [taskPrompt, setTaskPrompt] = useState<string>(agentRoles[0].sampleTask);
  const [terminalOutput, setTerminalOutput] = useState<string>(
    'Select an agent role, enter a directive, and click Run Directive to generate an operational plan and actionable Kanban tasks.'
  );
  const [suggestedTasks, setSuggestedTasks] = useState<SuggestedTask[]>([]);
  const [addedTaskIndices, setAddedTaskIndices] = useState<Record<number, boolean>>({});
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedOutput, setCopiedOutput] = useState<boolean>(false);

  const [kanbanTasks, setKanbanTasks] = usePersistedState<KanbanTask[]>('kanban_tasks', KANBAN_TASKS);

  const handleCopyOutput = async () => {
    const ok = await copyTextToClipboard(terminalOutput);
    if (ok) {
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 2000);
    }
  };

  const handleSelectAgent = (agent: AgentRole) => {
    setActiveAgent(agent);
    setTaskPrompt(agent.sampleTask);
    setErrorMsg(null);
  };

  const handleExecute = async () => {
    if (!taskPrompt.trim()) return;
    setIsExecuting(true);
    setErrorMsg(null);
    setSuggestedTasks([]);
    setAddedTaskIndices({});
    setTerminalOutput(`Dispatching directive to ${activeAgent.name}...`);

    try {
      const response = await fetch('/api/ai/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: activeAgent.id,
          agentName: activeAgent.name,
          roleTitle: activeAgent.roleTitle,
          prompt: taskPrompt,
          context: `Current Kanban NOW tasks: ${kanbanTasks
            .filter((t) => t.status === 'NOW')
            .map((t) => t.title)
            .join('; ')}`,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }

      setTerminalOutput(data.executionLog || 'No output returned.');
      setSuggestedTasks(Array.isArray(data.suggestedTasks) ? data.suggestedTasks : []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI dispatcher endpoint.';
      setErrorMsg(msg);
      setTerminalOutput(`Execution failed: ${msg}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handlePushToKanban = (task: SuggestedTask, idx: number) => {
    const validCategories: KanbanTask['category'][] = [
      'SURVIVAL',
      'REVENUE',
      'COMMAND_CENTER',
      'EQUIPMENT',
      'BOAT_HQ',
      'CONTENT',
    ];
    const safeCategory = validCategories.includes(task.category) ? task.category : 'REVENUE';

    const newTask: KanbanTask = {
      id: `ai-${Date.now()}-${idx}`,
      title: task.title,
      description: task.description,
      status: 'NOW',
      priority: 'HIGH',
      impactUrgencyScore: 88,
      category: safeCategory,
      estimatedHours: Number(task.estimatedHours) || 1.5,
      costAud: Number(task.costAud) || 0,
    };

    setKanbanTasks((prev) => [newTask, ...prev]);
    setAddedTaskIndices((prev) => ({ ...prev, [idx]: true }));
  };

  const handlePushAllToKanban = () => {
    const validCategories: KanbanTask['category'][] = [
      'SURVIVAL',
      'REVENUE',
      'COMMAND_CENTER',
      'EQUIPMENT',
      'BOAT_HQ',
      'CONTENT',
    ];
    const nowStamp = Date.now();
    const pendingTasks: KanbanTask[] = [];
    const nextAdded: Record<number, boolean> = { ...addedTaskIndices };

    suggestedTasks.forEach((task, idx) => {
      if (addedTaskIndices[idx]) return;
      const safeCategory = validCategories.includes(task.category) ? task.category : 'REVENUE';
      pendingTasks.push({
        id: `ai-${nowStamp}-${idx}`,
        title: task.title,
        description: task.description,
        status: 'NOW',
        priority: 'HIGH',
        impactUrgencyScore: 88,
        category: safeCategory,
        estimatedHours: Number(task.estimatedHours) || 1.5,
        costAud: Number(task.costAud) || 0,
      });
      nextAdded[idx] = true;
    });

    if (pendingTasks.length === 0) return;
    setKanbanTasks((prev) => [...pendingTasks, ...prev]);
    setAddedTaskIndices(nextAdded);
  };

  const allSuggestedAdded =
    suggestedTasks.length > 0 && suggestedTasks.every((_, idx) => Boolean(addedTaskIndices[idx]));

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <Bot className="w-4 h-4" />
              <span>Agent Orchestration Console</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              AusAI Command Centre Dispatcher
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
              Run real operational directives through specialized AusAI roles powered by Gemini on the server. Push returned action items straight into your persistent Master Kanban board.
            </p>
          </div>

          <div className="text-xs font-mono text-zinc-400">
            Active Kanban NOW items: <span className="text-emerald-400 font-bold">{kanbanTasks.filter((t) => t.status === 'NOW').length}</span>
          </div>
        </div>
      </div>

      {/* Agent Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {agentRoles.map((agent) => {
          const isSelected = activeAgent.id === agent.id;
          return (
            <button
              type="button"
              key={agent.id}
              aria-pressed={isSelected}
              onClick={() => handleSelectAgent(agent)}
              className={`p-4 rounded-lg text-left border transition-colors ${
                isSelected
                  ? 'bg-zinc-900 border-emerald-500/60 text-white'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <div className="text-xs font-mono text-emerald-400">{agent.id}</div>
              <h4 className="text-sm font-bold text-white mt-1">{agent.name}</h4>
              <p className="text-xs text-zinc-400 mt-1 leading-snug">{agent.roleTitle}</p>
              <div className="mt-3 pt-2 border-t border-zinc-800/80 text-[11px] font-mono text-zinc-500 truncate">
                {agent.engine}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Task Terminal */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
          <div>
            <span className="text-[11px] font-mono text-zinc-500">Target Agent</span>
            <h3 className="text-sm font-bold text-white mt-0.5">{activeAgent.name}</h3>
          </div>

          <button
            type="button"
            onClick={handleExecute}
            disabled={isExecuting || !taskPrompt.trim()}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-semibold rounded flex items-center space-x-2 transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            {isExecuting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{isExecuting ? 'Running Directive...' : 'Run Directive'}</span>
          </button>
        </div>

        <div>
          <label htmlFor="dispatcher-prompt" className="text-zinc-400 text-[11px] font-mono block mb-1.5">
            Directive Prompt
          </label>
          <textarea
            id="dispatcher-prompt"
            rows={2}
            value={taskPrompt}
            onChange={(e) => setTaskPrompt(e.target.value)}
            placeholder="Enter a specific task, client scenario, or script request..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded p-2.5 text-zinc-200 font-mono text-xs focus:outline-none focus:border-emerald-500/50 resize-y"
          />
        </div>

        {errorMsg && (
          <div className="p-3 rounded bg-red-950/40 border border-red-900/60 text-red-300 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">AI Request Error: </span>
              <span>{errorMsg}</span>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-zinc-400 text-[11px] font-mono">
              Agent Output
            </span>
            <button
              type="button"
              onClick={handleCopyOutput}
              className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-mono text-zinc-300 flex items-center space-x-1 transition-colors"
            >
              {copiedOutput ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedOutput ? 'Copied' : 'Copy Output'}</span>
            </button>
          </div>
          <pre className="w-full bg-zinc-900 border border-zinc-800 rounded p-3.5 text-xs font-mono text-emerald-300 leading-relaxed overflow-x-auto whitespace-pre-wrap select-text">
            {terminalOutput}
          </pre>
        </div>

        {suggestedTasks.length > 0 && (
          <div className="pt-3 border-t border-zinc-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-mono font-semibold text-zinc-200">
                Suggested Action Items ({suggestedTasks.length})
              </h4>
              <button
                type="button"
                onClick={handlePushAllToKanban}
                disabled={allSuggestedAdded}
                className={`px-3 py-1 rounded text-[11px] font-mono font-semibold flex items-center space-x-1.5 transition-colors ${
                  allSuggestedAdded
                    ? 'bg-zinc-800 text-emerald-400 cursor-default'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                }`}
              >
                {allSuggestedAdded ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                <span>{allSuggestedAdded ? 'All Added to Kanban NOW' : 'Push All to Kanban NOW'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {suggestedTasks.map((task, idx) => {
                const isAdded = Boolean(addedTaskIndices[idx]);
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded bg-zinc-900/80 border border-zinc-800 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
                        <span>{task.category}</span>
                        <span>{task.estimatedHours}h · ${task.costAud}</span>
                      </div>
                      <h5 className="text-xs font-semibold text-white">{task.title}</h5>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">{task.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePushToKanban(task, idx)}
                      disabled={isAdded}
                      className={`w-full py-1.5 px-3 rounded text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors ${
                        isAdded
                          ? 'bg-zinc-800 text-emerald-400 cursor-default'
                          : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>{isAdded ? 'Added to Kanban NOW' : 'Push to Kanban NOW'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
