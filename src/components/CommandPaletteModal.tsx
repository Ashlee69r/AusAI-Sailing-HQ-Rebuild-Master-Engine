import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowRight, X, FileDown } from 'lucide-react';
import { NAV_GROUPS } from './Navbar';
import type { ModalExportFormat } from './ExecutiveExportModal';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tabId: string) => void;
  onOpenExport?: (format?: ModalExportFormat) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onSelectTab,
  onOpenExport,
}) => {
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const flatItems = useMemo(() => {
    const navItems = NAV_GROUPS.flatMap((group) =>
      group.items.map((item) => ({
        ...item,
        groupLabel: group.groupLabel,
        exportFormat: null as ModalExportFormat | null,
      }))
    );
    if (!onOpenExport) return navItems;
    return [
      {
        id: '__action_export_pdf',
        label: 'Export Executive Report as PDF (.PDF)',
        keywords: 'pdf report download executive print offline dossier summary roadmap a4',
        icon: FileDown,
        groupLabel: 'Quick Action',
        exportFormat: 'pdf' as ModalExportFormat,
      },
      {
        id: '__action_export_package',
        label: 'Export Executive & Roadmap Package (.PDF / .MD / .JSON)',
        keywords: 'export download pdf markdown json offline review package dossier summary roadmap',
        icon: FileDown,
        groupLabel: 'Quick Action',
        exportFormat: 'markdown' as ModalExportFormat,
      },
      ...navItems,
    ];
  }, [onOpenExport]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return flatItems;
    return flatItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.groupLabel.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [flatItems, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setHighlightedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[highlightedIndex]) {
      e.preventDefault();
      const chosen = results[highlightedIndex];
      onClose();
      if (chosen.exportFormat && onOpenExport) {
        onOpenExport(chosen.exportFormat);
      } else {
        onSelectTab(chosen.id);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Command Palette"
    >
      <div
        className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center px-4 py-3 border-b border-zinc-800 gap-2.5">
          <Search className="w-4 h-4 text-emerald-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to module (e.g. Financial, Solar, Grants, Kanban, Survey)..."
            aria-label="Search operational modules"
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none font-mono"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick jump"
            className="p-1 rounded text-zinc-500 hover:text-zinc-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
          {results.length === 0 ? (
            <div className="py-8 text-center text-xs font-mono text-zinc-500">
              No matching operational module for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon;
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => {
                    onClose();
                    if (item.exportFormat && onOpenExport) {
                      onOpenExport(item.exportFormat);
                    } else {
                      onSelectTab(item.id);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors ${
                    isHighlighted
                      ? 'bg-zinc-900 text-emerald-400'
                      : 'text-zinc-300 hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isHighlighted ? 'text-emerald-400' : 'text-zinc-500'}`} />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.label}</div>
                      <div className="text-[11px] font-mono text-zinc-500 truncate">
                        {item.groupLabel}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${isHighlighted ? 'text-emerald-400' : 'text-zinc-600'}`} />
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-zinc-800 bg-zinc-900/40 flex items-center justify-between text-[11px] font-mono text-zinc-500">
          <span>↑↓ Navigate · Enter Open</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
};
