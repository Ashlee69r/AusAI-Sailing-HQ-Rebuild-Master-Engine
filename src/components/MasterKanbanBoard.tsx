import React, { useEffect, useState } from 'react';
import {
  Kanban,
  Plus,
  ShieldAlert,
  RotateCcw,
  Trash2,
  Search,
  X,
} from 'lucide-react';
import { KANBAN_TASKS } from '../data/masterRebuildData';
import { KanbanTask, KanbanStatus } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';

export const MasterKanbanBoard: React.FC = () => {
  const [tasks, setTasks, resetTasks] = usePersistedState<KanbanTask[]>('kanban_tasks', KANBAN_TASKS);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newDesc, setNewDesc] = useState<string>('');
  const [newStatus, setNewStatus] = useState<KanbanStatus>('NOW');
  const [newCategory, setNewCategory] = useState<KanbanTask['category']>('REVENUE');
  const [newHours, setNewHours] = useState<number>(2);
  const [newCost, setNewCost] = useState<number>(0);
  const [newScore, setNewScore] = useState<number>(85);
  const [newBlockedReason, setNewBlockedReason] = useState<string>('');

  useEffect(() => {
    if (!showAddModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAddModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddModal]);

  const columns: { status: KanbanStatus; label: string; color: string }[] = [
    { status: 'NOW', label: 'NOW', color: 'text-emerald-400' },
    { status: 'NEXT', label: 'NEXT', color: 'text-cyan-400' },
    { status: 'WAITING', label: 'WAITING', color: 'text-amber-400' },
    { status: 'BLOCKED', label: 'BLOCKED', color: 'text-red-400' },
    { status: 'LATER', label: 'LATER', color: 'text-purple-400' },
    { status: 'SOMEDAY', label: 'SOMEDAY', color: 'text-sky-400' },
    { status: 'DONE', label: 'DONE', color: 'text-zinc-400' },
  ];

  const categories = ['ALL', 'SURVIVAL', 'REVENUE', 'COMMAND_CENTER', 'EQUIPMENT', 'BOAT_HQ', 'CONTENT'];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTasks = tasks.filter((t) => {
    const matchesCategory = selectedCategory === 'ALL' || t.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      t.title.toLowerCase().includes(normalizedQuery) ||
      t.description.toLowerCase().includes(normalizedQuery) ||
      t.category.toLowerCase().includes(normalizedQuery) ||
      (t.blockedReason ? t.blockedReason.toLowerCase().includes(normalizedQuery) : false)
    );
  });

  const moveTask = (taskId: string, targetStatus: KanbanStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t))
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const safeHours = Number.isFinite(newHours) ? Math.min(200, Math.max(0.25, newHours)) : 2;
    const safeCost = Number.isFinite(newCost) ? Math.min(50000, Math.max(0, newCost)) : 0;
    const safeScore = Number.isFinite(newScore) ? Math.min(100, Math.max(1, Math.round(newScore))) : 85;
    const trimmedReason = newBlockedReason.trim();

    const newTask: KanbanTask = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || 'Action item added to rebuild board.',
      status: newStatus,
      priority: safeScore >= 90 ? 'CRITICAL' : safeScore >= 75 ? 'HIGH' : safeScore >= 50 ? 'MEDIUM' : 'LOW',
      impactUrgencyScore: safeScore,
      category: newCategory,
      estimatedHours: safeHours,
      costAud: safeCost,
      ...(trimmedReason ? { blockedReason: trimmedReason } : {}),
    };

    setTasks((prev) => [newTask, ...prev]);
    setNewTitle('');
    setNewDesc('');
    setNewHours(2);
    setNewCost(0);
    setNewScore(85);
    setNewBlockedReason('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mb-1">
              <Kanban className="w-4 h-4" />
              <span>Project Governance &amp; Persistence</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              Master Execution Kanban &amp; Priority Engine
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Saved automatically in browser storage. Ranked by Impact × Urgency × Low Cost so survival and revenue tasks stay at the front.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={resetTasks}
              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium rounded border border-zinc-700 flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded flex items-center space-x-1.5 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {/* Category Filters & Live Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mt-4 pt-3 border-t border-zinc-800/80">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                aria-pressed={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-zinc-800 text-emerald-400 font-bold border border-zinc-700'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {cat.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search Kanban tasks"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks or blockers..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 pl-8 pr-7 text-xs font-mono text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear task search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 pb-4">
        {columns.map((col) => {
          const colTasks = filteredTasks
            .filter((t) => t.status === col.status)
            .sort((a, b) => b.impactUrgencyScore - a.impactUrgencyScore);

          return (
            <div key={col.status} className="bg-zinc-950/80 rounded-lg border border-zinc-800 flex flex-col min-w-0">
              <div className="p-3 border-b border-zinc-800/80 flex items-center justify-between">
                <div>
                  <span className={`font-mono font-bold text-xs ${col.color}`}>
                    {col.label}
                  </span>
                  <span className="ml-1.5 text-xs font-mono text-zinc-500">
                    ({colTasks.length})
                  </span>
                </div>
              </div>

              <div className="p-2 space-y-2 flex-1 overflow-y-auto max-h-[620px] scrollbar-none">
                {colTasks.length === 0 ? (
                  <div className="text-center py-6 text-xs font-mono text-zinc-600">
                    No active tasks
                  </div>
                ) : (
                  colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-3 rounded bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700 transition-all text-xs space-y-2 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-1">
                          <span>{task.category.replace('_', ' ')}</span>
                          <span className="text-emerald-400 font-semibold">
                            {task.impactUrgencyScore}
                          </span>
                        </div>

                        <h4 className="font-semibold text-zinc-100 text-xs leading-snug">
                          {task.title}
                        </h4>

                        <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                          {task.description}
                        </p>

                        {task.blockedReason && (
                          <div className="p-2 rounded bg-red-950/40 border border-red-900/50 text-[11px] font-mono text-red-300 mt-2 flex items-start space-x-1">
                            <ShieldAlert className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                            <span>{task.blockedReason}</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-zinc-800/80 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
                          <span>{task.estimatedHours}h · ${task.costAud}</span>
                          <button
                            type="button"
                            onClick={() => deleteTask(task.id)}
                            aria-label={`Delete task ${task.title}`}
                            title="Delete task"
                            className="text-zinc-600 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <select
                          aria-label={`Change status for ${task.title}`}
                          value={task.status}
                          onChange={(e) => moveTask(task.id, e.target.value as KanbanStatus)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-[11px] font-mono text-zinc-300 focus:outline-none"
                        >
                          {columns.map((c) => (
                            <option key={c.status} value={c.status}>
                              Move to {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-kanban-task-title"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
        >
          <form onSubmit={handleAddTask} className="bg-zinc-950 border border-zinc-800 rounded-lg p-5 max-w-md w-full space-y-4 text-xs">
            <h3 id="add-kanban-task-title" className="text-sm font-bold text-white">
              Add Action Item
            </h3>

            <div className="space-y-3">
              <div>
                <label htmlFor="kanban-new-title" className="text-zinc-400 font-mono block mb-1">Task Title</label>
                <input
                  id="kanban-new-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Call Miller Electrical about Quote Automation"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="kanban-new-desc" className="text-zinc-400 font-mono block mb-1">Details &amp; Expected Output</label>
                <textarea
                  id="kanban-new-desc"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  rows={3}
                  placeholder="Concrete expected output..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="kanban-new-category" className="text-zinc-400 font-mono block mb-1">Category</label>
                  <select
                    id="kanban-new-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as KanbanTask['category'])}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none"
                  >
                    <option value="REVENUE">REVENUE</option>
                    <option value="SURVIVAL">SURVIVAL</option>
                    <option value="COMMAND_CENTER">COMMAND_CENTER</option>
                    <option value="EQUIPMENT">EQUIPMENT</option>
                    <option value="BOAT_HQ">BOAT_HQ</option>
                    <option value="CONTENT">CONTENT</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="kanban-new-column" className="text-zinc-400 font-mono block mb-1">Column</label>
                  <select
                    id="kanban-new-column"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as KanbanStatus)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none"
                  >
                    <option value="NOW">NOW</option>
                    <option value="NEXT">NEXT</option>
                    <option value="WAITING">WAITING</option>
                    <option value="BLOCKED">BLOCKED</option>
                    <option value="LATER">LATER</option>
                    <option value="SOMEDAY">SOMEDAY</option>
                    <option value="DONE">DONE</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="kanban-new-hours" className="text-zinc-400 font-mono block mb-1">Est. Hours</label>
                  <input
                    id="kanban-new-hours"
                    type="number"
                    min={0.25}
                    max={200}
                    step={0.25}
                    value={newHours}
                    onChange={(e) => setNewHours(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="kanban-new-cost" className="text-zinc-400 font-mono block mb-1">Cost (AUD)</label>
                  <input
                    id="kanban-new-cost"
                    type="number"
                    min={0}
                    max={50000}
                    value={newCost}
                    onChange={(e) => setNewCost(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <div className="flex justify-between text-zinc-400 font-mono mb-1">
                    <label htmlFor="kanban-new-score">Impact × Urgency Score</label>
                    <span className="text-emerald-400 font-semibold">{newScore} / 100</span>
                  </div>
                  <input
                    id="kanban-new-score"
                    type="range"
                    min={1}
                    max={100}
                    value={newScore}
                    onChange={(e) => setNewScore(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div className="col-span-2">
                  <label htmlFor="kanban-new-blocked-reason" className="text-zinc-400 font-mono block mb-1">
                    Blocker / Dependency Note (optional)
                  </label>
                  <input
                    id="kanban-new-blocked-reason"
                    type="text"
                    value={newBlockedReason}
                    onChange={(e) => setNewBlockedReason(e.target.value)}
                    placeholder="e.g. Waiting for client domain DNS login or slipway quote"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none"
                  />
                </div>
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
                className="px-4 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold"
              >
                Save Task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
