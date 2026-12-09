import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './components/layout/Sidebar';
import { METHODS_NAV, PROJECT_META } from './data/projectMeta';
import type { MethodTab, NavSection } from './types/methods';
import { ComparisonConclusionsView } from './views/ComparisonConclusionsView';
import { CoverOverviewView } from './views/CoverOverviewView';
import { MethodWorkspaceView } from './views/MethodWorkspaceView';

const SECTIONS_ORDER: NavSection[] = [
  'portada',
  'minimos-cuadrados',
  'regresion-polinomial',
  'metodo-euler',
  'runge-kutta',
  'comparativa',
];

export function App() {
  const initialParams = new URLSearchParams(window.location.search);
  const paramSection = initialParams.get('section') as NavSection | null;
  const paramTab = initialParams.get('tab') as MethodTab | null;

  const [activeSection, setActiveSection] = useState<NavSection>(
    paramSection && SECTIONS_ORDER.includes(paramSection) ? paramSection : 'portada'
  );
  const [activeTab, setActiveTab] = useState<MethodTab>(
    paramTab && ['teoria', 'paso-a-paso', 'grafica', 'cpp-debugger'].includes(paramTab)
      ? paramTab
      : 'teoria'
  );
  const [presentationMode, setPresentationMode] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  const handleSelectSection = (section: NavSection) => {
    setActiveSection(section);
    if (section !== 'portada' && section !== 'comparativa') {
      setActiveTab('teoria');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Keyboard shortcuts for smooth video defense navigation (Alt + 1..6)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && ['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        e.preventDefault();
        const idx = Number(e.key) - 1;
        const target = SECTIONS_ORDER[idx];
        if (target) handleSelectSection(target);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentNavMeta = METHODS_NAV.find((m) => m.id === activeSection);

  return (
    <div className="flex min-h-screen bg-slate-50 bg-engineering-grid text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        presentationMode={presentationMode}
        onTogglePresentation={() => {
          setPresentationMode((p) => !p);
          setSidebarCollapsed((prev) => (!presentationMode ? true : prev));
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Crisp Top Context Strip */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-8 py-3 backdrop-blur-md">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-bold tracking-wide text-[#5B1F69]">UTP · FISC</span>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-600">{PROJECT_META.course}</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-slate-900">
              {activeSection === 'portada'
                ? 'Portada Institucional & Resumen'
                : activeSection === 'comparativa'
                ? 'Comparativa Global & Conclusiones'
                : currentNavMeta?.fullTitle}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {presentationMode && (
              <span className="rounded-full bg-[#5B1F69]/10 px-3 py-1 text-[11px] font-bold text-[#5B1F69]">
                Modo Exposición Activo
              </span>
            )}
            <span className="hidden font-mono text-[11px] text-slate-500 xl:inline">
              Prof. {PROJECT_META.professor} · Grupo {PROJECT_META.group}
            </span>
            <img
              src="/logos/fisc-logo.png"
              alt="FISC UTP"
              className="h-7 w-7 object-contain"
            />
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-8 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {activeSection === 'portada' && (
                <CoverOverviewView onNavigate={handleSelectSection} />
              )}

              {activeSection === 'comparativa' && <ComparisonConclusionsView />}

              {activeSection !== 'portada' && activeSection !== 'comparativa' && (
                <MethodWorkspaceView
                  methodId={activeSection}
                  activeTab={activeTab}
                  onChangeTab={setActiveTab}
                  presentationMode={presentationMode}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default App;
