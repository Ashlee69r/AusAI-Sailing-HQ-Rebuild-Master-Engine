import React, { useState } from 'react';
import {
  FolderGit2,
  Copy,
  Check,
  Database,
  Sparkles,
  Plus,
  RotateCcw,
  Trash2,
  Download,
} from 'lucide-react';
import { LOVABLE_PROJECTS_DATA } from '../data/masterRebuildData';
import { LovableProjectAuditItem } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import { copyTextToClipboard } from '../utils/workspaceBackup';
import { sanitizePowerShellComment, sanitizeRepoSlug } from '../utils/ausaiCalculators';
import { triggerTextDownload } from '../utils/executiveExport';

export const LovableProjectsAudit: React.FC = () => {
  const [projects, setProjects, resetProjects] = usePersistedState<LovableProjectAuditItem[]>(
    'lovable_projects',
    LOVABLE_PROJECTS_DATA
  );
  const [selectedId, setSelectedId] = useState<string>(LOVABLE_PROJECTS_DATA[0]?.id ?? '');
  const [copied, setCopied] = useState<boolean>(false);
  const [showAdd, setShowAdd] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');
  const [newWorkspace, setNewWorkspace] = useState<string>('Workspace A (Primary)');
  const [newNextAction, setNewNextAction] = useState<string>('');

  const selectedProject =
    projects.find((p) => p.id === selectedId) || projects[0] || LOVABLE_PROJECTS_DATA[0];

  const getStatusColor = (status: LovableProjectAuditItem['status']) => {
    switch (status) {
      case 'ACTIVE_SERVICE':
        return 'text-emerald-400';
      case 'CONSOLIDATE':
        return 'text-amber-400';
      case 'EXTRACT_CODE':
        return 'text-cyan-400';
      case 'DEPRECATED':
        return 'text-zinc-500';
    }
  };

  const handleUpdateStatus = (id: string, status: LovableProjectAuditItem['status']) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  const defaultProjectIds = new Set(LOVABLE_PROJECTS_DATA.map((p) => p.id));
  const handleDeleteProject = (id: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (selectedId === id && next.length > 0) {
        setSelectedId(next[0].id);
      }
      return next;
    });
  };

  const totalMonthlyBurn = projects.reduce((acc, p) => acc + (p.monthlyCostAud || 0), 0);
  const consolidatableCount = projects.filter(
    (p) => p.status === 'CONSOLIDATE' || p.status === 'EXTRACT_CODE'
  ).length;

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item: LovableProjectAuditItem = {
      id: `lov-${Date.now()}`,
      name: newName.trim(),
      workspace: newWorkspace.trim() || 'Workspace A',
      lastModified: 'Today',
      completionPercentage: 50,
      backend: 'Local Node',
      features: ['Initial UI prototype'],
      missingOrBroken: ['Needs local repo extraction'],
      monthlyCostAud: 0,
      monetisationPotential: 'MEDIUM',
      technicalDebtRisk: 'LOW',
      status: 'EXTRACT_CODE',
      nextAction: newNextAction.trim() || 'Audit components and export into local Vite workspace.',
    };
    setProjects((prev) => [item, ...prev]);
    setSelectedId(item.id);
    setNewName('');
    setNewNextAction('');
    setShowAdd(false);
  };

  const generateExportGuide = () => {
    const safeSlug = sanitizeRepoSlug(selectedProject.id);
    const safeName = sanitizePowerShellComment(selectedProject.name, 100);
    const safeWorkspace = sanitizePowerShellComment(selectedProject.workspace, 80);
    const safeNextAction = sanitizePowerShellComment(selectedProject.nextAction, 180);

    return `# AusAI Project Codebase Extraction Script
# Target: ${safeName} (${safeWorkspace})
# Prevents platform credit exhaustion & consolidates into local git repository

# 1. Clone repository to X:\\ai\\staging\\
git clone https://github.com/ausai/${safeSlug}-export.git "X:\\ai\\staging\\${safeSlug}"

# 2. Extract unique components into AusAI Vite app:
Copy-Item "X:\\ai\\staging\\${safeSlug}\\src\\components\\*" -Destination ".\\src\\components" -Recurse -Force

# 3. Backend audit:
# ${selectedProject.backend === 'Supabase' ? 'Export Supabase migrations & replace with local PostgreSQL/pgvector' : 'Native self-hosted Node/Express compatible'}
# Next action: ${safeNextAction}
`;
  };

  const handleCopy = async () => {
    await copyTextToClipboard(generateExportGuide());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPs1 = () => {
    const safeSlug = sanitizeRepoSlug(selectedProject.id);
    triggerTextDownload(
      generateExportGuide(),
      `AusAI_Extract_${safeSlug}.ps1`,
      'text/plain;charset=utf-8'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-purple-400 mb-1">
              <FolderGit2 className="w-4 h-4" />
              <span>CODEBASE CONSOLIDATION &amp; WORKSPACE AUDIT</span>
            </div>
            <h2 className="text-lg font-bold text-white font-mono">
              Lovable Projects Audit &amp; Feature Matrix
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Audits multiple workspaces to detect duplicate features, prevent redundant token consumption, and consolidate finished code into your sovereign local repository.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <div className="text-right">
              <span className="text-zinc-500 text-[10px] block uppercase">Tracked Burn</span>
              <span className="text-amber-400 font-bold">${totalMonthlyBurn}/mo</span>
            </div>
            <div className="text-right border-l border-zinc-800 pl-3">
              <span className="text-zinc-500 text-[10px] block uppercase">Extract / Merge</span>
              <span className="text-purple-400 font-bold">{consolidatableCount} / {projects.length}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAdd((prev) => !prev)}
              className="px-3 py-1.5 rounded bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center space-x-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Project</span>
            </button>
            <button
              type="button"
              onClick={resetProjects}
              aria-label="Reset Projects Audit"
              title="Reset Projects Audit"
              className="p-1.5 rounded bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {showAdd && (
          <form onSubmit={handleAddProject} className="mt-4 pt-4 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-4 gap-3 font-mono text-xs">
            <input
              type="text"
              required
              placeholder="Project name..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-zinc-200 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Workspace..."
              value={newWorkspace}
              onChange={(e) => setNewWorkspace(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-zinc-200 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Next extraction step..."
              value={newNextAction}
              onChange={(e) => setNewNextAction(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-zinc-200 focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded bg-purple-600 hover:bg-purple-500 text-white font-bold"
            >
              Save Project Audit
            </button>
          </form>
        )}
      </div>

      {/* Grid of Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-3">
          {projects.map((proj) => {
            const isSelected = selectedProject.id === proj.id;
            return (
              <div
                key={proj.id}
                className={`p-4 rounded-lg transition-all border space-y-3 ${
                  isSelected
                    ? 'bg-zinc-900 border-purple-500/60 shadow-sm'
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(proj.id)}
                  className="w-full text-left"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span className="text-zinc-400">{proj.workspace}</span>
                        <span className="text-zinc-600" aria-hidden="true">·</span>
                        <span className={`font-semibold ${getStatusColor(proj.status)}`}>
                          {proj.status.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 className="text-sm font-mono font-bold text-white mt-1">
                        {proj.name}
                      </h3>
                    </div>

                    <span className="text-xs font-mono font-bold text-emerald-400 shrink-0">
                      {proj.completionPercentage}% Done
                    </span>
                  </div>
                </button>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between text-zinc-400 text-[11px]">
                    <span className="flex items-center space-x-1.5">
                      <Database className="w-3 h-3 text-zinc-500" />
                      <span>Backend: {proj.backend} · ${proj.monthlyCostAud}/mo</span>
                    </span>
                    <div className="flex items-center space-x-1.5">
                      <select
                        aria-label={`Status for ${proj.name}`}
                        value={proj.status}
                        onChange={(e) =>
                          handleUpdateStatus(proj.id, e.target.value as LovableProjectAuditItem['status'])
                        }
                        className="bg-zinc-900 border border-zinc-800 rounded px-2 py-0.5 text-[11px] text-zinc-200 focus:outline-none"
                      >
                        <option value="ACTIVE_SERVICE">ACTIVE SERVICE</option>
                        <option value="EXTRACT_CODE">EXTRACT CODE</option>
                        <option value="CONSOLIDATE">CONSOLIDATE</option>
                        <option value="DEPRECATED">DEPRECATED</option>
                      </select>
                      {!defaultProjectIds.has(proj.id) && (
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj.id)}
                          aria-label={`Delete project ${proj.name}`}
                          className="p-1 rounded text-zinc-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-2 rounded bg-zinc-900/60 border border-zinc-800/80 text-[11px] text-zinc-300">
                    <span className="text-purple-400 font-bold block mb-0.5">NEXT ACTION:</span>
                    {proj.nextAction}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Feature Matrix & Code Extraction Preview */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>Selected Project Detail: {selectedProject.name}</span>
              </h3>

              <div className="flex items-center space-x-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadPs1}
                  className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 text-purple-300 border border-purple-500/40 font-bold rounded flex items-center space-x-1 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.PS1</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded flex items-center space-x-1.5 transition-colors whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied CLI' : 'Copy CLI'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800 space-y-1">
                <span className="text-emerald-400 font-bold text-[10px] uppercase block">
                  WORKING FEATURES
                </span>
                <ul className="list-disc list-inside text-[11px] text-zinc-300 space-y-0.5">
                  {selectedProject.features.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800 space-y-1">
                <span className="text-amber-400 font-bold text-[10px] uppercase block">
                  DEBT / DEFECTS
                </span>
                <ul className="list-disc list-inside text-[11px] text-zinc-300 space-y-0.5">
                  {selectedProject.missingOrBroken.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="lovable-export-cli" className="text-zinc-500 text-[10px] uppercase block">
                EXPORT &amp; LOCAL CONSOLIDATION POWERSHELL
              </label>
              <textarea
                id="lovable-export-cli"
                readOnly
                value={generateExportGuide()}
                rows={7}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2.5 text-[11px] font-mono text-purple-300 focus:outline-none resize-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
