import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { ExecutiveOverview } from './components/ExecutiveOverview';
import { MarketResearchRadar } from './components/MarketResearchRadar';
import { ServiceCatalogueAndProposalGen } from './components/ServiceCatalogueAndProposalGen';
import { SolarAndBatteryCalculator } from './components/SolarAndBatteryCalculator';
import { BoatDealEvaluator } from './components/BoatDealEvaluator';
import { SafeDeduplicationEngine } from './components/SafeDeduplicationEngine';
import { MusicVideoReuseEngine } from './components/MusicVideoReuseEngine';
import { MasterKanbanBoard } from './components/MasterKanbanBoard';
import { ExecutionRoadmap } from './components/ExecutionRoadmap';
import { MasterDocumentViewer } from './components/MasterDocumentViewer';
import { DealRadarHunter } from './components/DealRadarHunter';
import { ClientOutreachStudio } from './components/ClientOutreachStudio';
import { WorkstationStorageTriage } from './components/WorkstationStorageTriage';
import { MarineSurveyChecklist } from './components/MarineSurveyChecklist';
import { LovableProjectsAudit } from './components/LovableProjectsAudit';
import { SailingHqFundTracker } from './components/SailingHqFundTracker';
import { AiNewsResearchAgent } from './components/AiNewsResearchAgent';
import { FinancialModelSimulator } from './components/FinancialModelSimulator';
import { AiCommandCenterDispatcher } from './components/AiCommandCenterDispatcher';
import { ExecutiveExportModal, type ModalExportFormat } from './components/ExecutiveExportModal';
import { Terminal } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [quickJumpOpen, setQuickJumpOpen] = useState<boolean>(false);
  const [globalExportOpen, setGlobalExportOpen] = useState<boolean>(false);
  const [globalExportFormat, setGlobalExportFormat] = useState<ModalExportFormat>('markdown');

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickJumpOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <ExecutiveOverview onNavigate={setActiveTab} />;
      case 'command-center':
        return <AiCommandCenterDispatcher />;
      case 'market':
        return <MarketResearchRadar />;
      case 'services':
        return <ServiceCatalogueAndProposalGen />;
      case 'outreach':
        return <ClientOutreachStudio />;
      case 'deal-radar':
        return <DealRadarHunter />;
      case 'storage-triage':
        return <WorkstationStorageTriage />;
      case 'solar':
        return <SolarAndBatteryCalculator />;
      case 'boats':
        return <BoatDealEvaluator />;
      case 'marine-survey':
        return <MarineSurveyChecklist />;
      case 'sailing-fund':
        return <SailingHqFundTracker />;
      case 'financial-model':
        return <FinancialModelSimulator />;
      case 'lovable-audit':
        return <LovableProjectsAudit />;
      case 'news-research':
        return <AiNewsResearchAgent />;
      case 'dedup':
        return <SafeDeduplicationEngine />;
      case 'creator':
        return <MusicVideoReuseEngine />;
      case 'kanban':
        return <MasterKanbanBoard />;
      case 'roadmap':
        return <ExecutionRoadmap />;
      case 'full-doc':
        return <MasterDocumentViewer />;
      default:
        return <ExecutiveOverview onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col lg:flex-row selection:bg-emerald-500 selection:text-zinc-950">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQuickJump={() => setQuickJumpOpen(true)}
      />

      <CommandPaletteModal
        isOpen={quickJumpOpen}
        onClose={() => setQuickJumpOpen(false)}
        onSelectTab={setActiveTab}
        onOpenExport={(format = 'markdown') => {
          setGlobalExportFormat(format);
          setGlobalExportOpen(true);
        }}
      />

      <ExecutiveExportModal
        isOpen={globalExportOpen}
        onClose={() => setGlobalExportOpen(false)}
        defaultFormat={globalExportFormat}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {renderContent()}
        </main>

        <footer className="border-t border-zinc-900 bg-zinc-950/80 py-5 text-xs font-mono text-zinc-500">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center space-x-1.5 text-zinc-400">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-zinc-300 font-bold">AusAI Operational Engine</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Moreton Bay / Brisbane, QLD</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400">ausai.tech</span>
            </div>

            <div className="text-[11px] text-zinc-500">
              They took the equipment · Not the knowledge
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
