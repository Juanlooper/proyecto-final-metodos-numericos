import { BookOpen, Compass, Cpu, GitCompare, Maximize2, Minimize2, Presentation, Sigma, TrendingUp } from 'lucide-react';
import { METHODS_NAV, PROJECT_META } from '../../data/projectMeta';
import type { NavSection } from '../../types/methods';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  presentationMode: boolean;
  onTogglePresentation: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  presentationMode,
  onTogglePresentation,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const block1 = METHODS_NAV.filter((m) => m.block.includes('Aproximación Funcional'));
  const block2 = METHODS_NAV.filter((m) => m.block.includes('Ecuaciones Diferenciales'));

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-slate-200 bg-white transition-all duration-300 ${
        collapsed ? 'w-[76px]' : 'w-[280px]'
      }`}
    >
      {/* Institutional Brand Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <img
            src="/logos/utp-logo.png"
            alt="Logo UTP"
            className="h-9 w-9 shrink-0 object-contain"
          />
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-[11px] font-bold tracking-wider text-[#5B1F69] uppercase">
                UTP · FISC
              </div>
              <div className="truncate text-xs font-semibold text-slate-800">
                Métodos Numéricos
              </div>
              <div className="truncate text-[11px] text-slate-500">
                Grupo {PROJECT_META.group}
              </div>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expandir panel lateral' : 'Contraer panel lateral'}
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          {collapsed ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <div>
          <button
            type="button"
            onClick={() => onSelectSection('portada')}
            className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all ${
              activeSection === 'portada'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">Portada & Resumen</span>}
          </button>
        </div>

        {/* Block I */}
        <div>
          {!collapsed && (
            <div className="mb-2 px-3 text-[10px] font-bold tracking-wider text-[#5B1F69] uppercase">
              I · Aproximación Funcional
            </div>
          )}
          <div className="space-y-1">
            {block1.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-all ${
                    active
                      ? 'bg-[#5B1F69]/10 font-semibold text-[#5B1F69] ring-1 ring-[#5B1F69]/25'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <TrendingUp
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#5B1F69]' : 'text-slate-400'
                    }`}
                  />
                  {!collapsed && (
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{item.shortTitle}</div>
                      <div className="truncate font-mono text-[10px] text-slate-400">
                        {item.cppFile}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Block II */}
        <div>
          {!collapsed && (
            <div className="mb-2 px-3 text-[10px] font-bold tracking-wider text-[#00722E] uppercase">
              II · Ecuaciones Diferenciales
            </div>
          )}
          <div className="space-y-1">
            {block2.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-all ${
                    active
                      ? 'bg-[#00722E]/10 font-semibold text-[#00722E] ring-1 ring-[#00722E]/25'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.id === 'metodo-euler' ? (
                    <Compass
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-[#00722E]' : 'text-slate-400'
                      }`}
                    />
                  ) : (
                    <Cpu
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-[#00722E]' : 'text-slate-400'
                      }`}
                    />
                  )}
                  {!collapsed && (
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{item.shortTitle}</div>
                      <div className="truncate font-mono text-[10px] text-slate-400">
                        {item.cppFile}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparison & Conclusions */}
        <div>
          {!collapsed && (
            <div className="mb-2 px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Síntesis Final
            </div>
          )}
          <button
            type="button"
            onClick={() => onSelectSection('comparativa')}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all ${
              activeSection === 'comparativa'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <GitCompare className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">Comparativa & Conclusiones</span>}
          </button>
        </div>
      </nav>

      {/* Presentation Mode Footer */}
      <div className="border-t border-slate-200 p-3">
        <button
          type="button"
          onClick={onTogglePresentation}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
            presentationMode
              ? 'bg-[#5B1F69] text-white shadow-sm'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
          title="Optimiza el tamaño visual para grabación y sustentación en video"
        >
          <Presentation className="h-4 w-4 shrink-0" />
          {!collapsed && (
            <span>{presentationMode ? 'Modo Exposición: Activo' : 'Activar Modo Exposición'}</span>
          )}
        </button>

        {!collapsed && (
          <div className="mt-2.5 flex items-center justify-between px-1 text-[10px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Sigma className="h-3 w-3" /> C++17 + KaTeX
            </span>
            <span>Atajos: Alt + 1..6</span>
          </div>
        )}
      </div>
    </aside>
  );
}
