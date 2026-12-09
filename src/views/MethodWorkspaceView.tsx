import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  HelpCircle,
  LineChart as LineChartIcon,
} from 'lucide-react';
import { RegressionChart } from '../components/charts/RegressionChart';
import { OdeChart } from '../components/charts/OdeChart';
import { CppDebuggerWorkspace } from '../components/cpp/CppDebuggerWorkspace';
import { KatexFormula } from '../components/math/KatexFormula';
import { METHODS_THEORY } from '../data/methodsContent';
import { METHODS_NAV } from '../data/projectMeta';
import { LATENCY_DATASET, solveLinearRegression, solvePolynomialRegression } from '../engine/regressionSolver';
import { ODE_PARAMS, solveEuler, solveRK4 } from '../engine/odeSolver';
import type { MethodId, MethodTab } from '../types/methods';

interface MethodWorkspaceViewProps {
  methodId: MethodId;
  activeTab: MethodTab;
  onChangeTab: (tab: MethodTab) => void;
  presentationMode: boolean;
}

const TABS: Array<{ id: MethodTab; label: string; shortIdx: string; icon: typeof BookOpen }> = [
  { id: 'teoria', shortIdx: '01', label: 'Teoría y Planteamiento Real', icon: BookOpen },
  { id: 'paso-a-paso', shortIdx: '02', label: 'Demostración Paso a Paso', icon: Calculator },
  { id: 'grafica', shortIdx: '03', label: 'Gráfica Interactiva', icon: LineChartIcon },
  { id: 'cpp-debugger', shortIdx: '04', label: 'Código C++ y Debugger Terminal', icon: Code2 },
];

export function MethodWorkspaceView({
  methodId,
  activeTab,
  onChangeTab,
  presentationMode,
}: MethodWorkspaceViewProps) {
  const navMeta = METHODS_NAV.find((m) => m.id === methodId)!;
  const theory = METHODS_THEORY[methodId];

  const [demoStep, setDemoStep] = useState<number>(1);
  const [showAllSteps, setShowAllSteps] = useState<boolean>(false);
  const [odeInspectStep, setOdeInspectStep] = useState<number>(0);

  useEffect(() => {
    setDemoStep(1);
    setShowAllSteps(false);
    setOdeInspectStep(0);
  }, [methodId]);

  const linearRes = useMemo(() => solveLinearRegression(LATENCY_DATASET), []);
  const polyRes = useMemo(() => solvePolynomialRegression(LATENCY_DATASET, 2), []);
  const eulerRes = useMemo(() => solveEuler(1.0, 10.0), []);
  const rk4Res = useMemo(() => solveRK4(1.0, 10.0), []);

  const isVisibleStep = (s: number) => showAllSteps || demoStep >= s;

  return (
    <div className="space-y-5">
      {/* Method Header + Sub-tabs */}
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: navMeta.accentHex }}
              >
                {navMeta.badgeText}
              </span>
              <span className="text-xs font-semibold text-slate-500">{navMeta.block}</span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                cpp/{navMeta.cppFile}
              </span>
            </div>
            <h1 className={`mt-2 font-extrabold tracking-tight text-slate-900 ${presentationMode ? 'text-2xl' : 'text-xl'}`}>
              {navMeta.fullTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              const isAct = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChangeTab(t.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    isAct
                      ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className="h-3.5 w-3.5"
                    style={isAct ? { color: navMeta.accentHex } : undefined}
                  />
                  <span className="font-mono text-[10.5px] text-slate-400">{t.shortIdx}</span>
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Active Sub-View Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${methodId}-${activeTab}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
        >
          {/* TAB 1: THEORY & REAL PROBLEM */}
          {activeTab === 'teoria' && (
            <div className="grid grid-cols-12 gap-5">
              {/* Left: Fundamentals & Equations */}
              <div className="col-span-7 space-y-5">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="text-[11px] font-bold tracking-wider uppercase" style={{ color: navMeta.accentHex }}>
                    Fundamento Matemático
                  </div>
                  <p className={`mt-2 leading-relaxed text-slate-700 ${presentationMode ? 'text-base' : 'text-sm'}`}>
                    {theory.overview}
                  </p>
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-600">
                    <strong className="text-slate-800">Intuición clave: </strong>
                    {theory.coreIdea}
                  </div>

                  <div className="mt-5 space-y-3">
                    {theory.formulas.map((f, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                          {f.label}
                        </div>
                        <div className="mt-1 overflow-x-auto text-slate-900">
                          <KatexFormula latex={f.latex} display />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    Criterios de Error Aplicados
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3.5">
                    {theory.errorCriteria.map((ec, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                        <div className="text-xs font-bold text-slate-900">{ec.name}</div>
                        <div className="my-2 overflow-x-auto text-slate-800">
                          <KatexFormula latex={ec.latex} display />
                        </div>
                        <p className="text-[11.5px] leading-relaxed text-slate-600">{ec.description}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right: Real-World Systems Engineering Problem */}
              <div className="col-span-5 space-y-5">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-white"
                    style={{ backgroundColor: navMeta.accentHex }}
                  >
                    Caso Real · Ingeniería en Sistemas
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900">{theory.problemTitle}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{theory.problemContext}</p>

                  {/* Dataset or Initial Conditions Preview */}
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    {methodId === 'minimos-cuadrados' || methodId === 'regresion-polinomial' ? (
                      <>
                        <div className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                          Datos Experimentales (Pruebas de Estrés · n = 8)
                        </div>
                        <div className="grid grid-cols-4 gap-2 font-mono text-xs">
                          {LATENCY_DATASET.map((pt) => (
                            <div
                              key={pt.x}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-center"
                            >
                              <div className="text-[10px] text-slate-400">x={pt.x} ({pt.x * 100}u)</div>
                              <div className="font-bold text-slate-800">{pt.y.toFixed(1)} ms</div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                          Parámetros del Problema de Valor Inicial
                        </div>
                        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                            <span className="text-slate-400">T(0):</span>{' '}
                            <strong className="text-slate-900">{ODE_PARAMS.T0.toFixed(1)} °C</strong>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                            <span className="text-slate-400">T_amb:</span>{' '}
                            <strong className="text-slate-900">{ODE_PARAMS.Tamb.toFixed(1)} °C</strong>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                            <span className="text-slate-400">Paso base h:</span>{' '}
                            <strong className="text-slate-900">1.0 min</strong>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                            <span className="text-slate-400">Alerta / Throttling:</span>{' '}
                            <strong className="text-amber-700">75 °C / 80 °C</strong>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-700 uppercase">
                    <HelpCircle className="h-4 w-4" style={{ color: navMeta.accentHex }} />
                    Preguntas del Planteamiento a Responder
                  </div>
                  <ol className="mt-3 space-y-2.5">
                    {theory.problemQuestions.map((q, i) => (
                      <li
                        key={i}
                        className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-700"
                      >
                        <span
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold text-white"
                          style={{ backgroundColor: navMeta.accentHex }}
                        >
                          {i + 1}
                        </span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ol>
                  <button
                    type="button"
                    onClick={() => onChangeTab('paso-a-paso')}
                    className="mt-4 w-full rounded-xl py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: navMeta.accentHex }}
                  >
                    Continuar a la Demostración Paso a Paso →
                  </button>
                </section>
              </div>
            </div>
          )}

          {/* TAB 2: STEP-BY-STEP DEMONSTRATION & ERROR TABLES */}
          {activeTab === 'paso-a-paso' && (
            <div className="space-y-4">
              {/* Step Navigator Bar */}
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-700">
                    Progreso de la Demostración:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setShowAllSteps(false);
                          setDemoStep(s);
                        }}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                          showAllSteps || demoStep === s
                            ? 'text-white shadow-2xs'
                            : demoStep > s
                            ? 'bg-slate-200 text-slate-800'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                        style={
                          showAllSteps || demoStep === s
                            ? { backgroundColor: navMeta.accentHex }
                            : undefined
                        }
                      >
                        Paso {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAllSteps(false);
                      setDemoStep((s) => Math.max(1, s - 1));
                    }}
                    disabled={demoStep <= 1 && !showAllSteps}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAllSteps(false);
                      setDemoStep((s) => Math.min(4, s + 1));
                    }}
                    disabled={demoStep >= 4 && !showAllSteps}
                    className="inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                    style={{ backgroundColor: navMeta.accentHex }}
                  >
                    Siguiente <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllSteps((v) => !v)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {showAllSteps ? 'Modo Guiado' : 'Ver Todo'}
                  </button>
                </div>
              </div>

              {/* LINEAR REGRESSION STEP-BY-STEP */}
              {methodId === 'minimos-cuadrados' && (
                <div className="space-y-4">
                  {isVisibleStep(1) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-[#5B1F69]">
                        Paso 1 · Cálculo de Sumatorias para las Ecuaciones Normales
                      </h3>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-right font-mono text-xs tabular-nums">
                          <thead className="border-b border-slate-200 bg-slate-50 font-sans text-[11px] font-bold text-slate-600 uppercase">
                            <tr>
                              <th className="px-3 py-2 text-center">i</th>
                              <th className="px-3 py-2">xᵢ (cientos usr)</th>
                              <th className="px-3 py-2">yᵢ (ms)</th>
                              <th className="px-3 py-2">xᵢ²</th>
                              <th className="px-3 py-2">xᵢ · yᵢ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {linearRes.rows.map((r) => (
                              <tr key={r.index} className="hover:bg-slate-50/80">
                                <td className="px-3 py-1.5 text-center text-slate-500">{r.index}</td>
                                <td className="px-3 py-1.5">{r.x.toFixed(1)}</td>
                                <td className="px-3 py-1.5">{r.y.toFixed(2)}</td>
                                <td className="px-3 py-1.5">{r.x2.toFixed(1)}</td>
                                <td className="px-3 py-1.5 font-semibold text-slate-800">{r.xy.toFixed(2)}</td>
                              </tr>
                            ))}
                            <tr className="border-t-2 border-slate-300 bg-purple-50/60 font-bold text-[#5B1F69]">
                              <td className="px-3 py-2 text-center">Σ</td>
                              <td className="px-3 py-2">{linearRes.sumX.toFixed(2)}</td>
                              <td className="px-3 py-2">{linearRes.sumY.toFixed(2)}</td>
                              <td className="px-3 py-2">{linearRes.sumX2.toFixed(2)}</td>
                              <td className="px-3 py-2">{linearRes.sumXY.toFixed(2)}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {isVisibleStep(2) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-[#5B1F69]">
                        Paso 2 · Sustitución Numérica y Obtención de Coeficientes (a₁, a₀)
                      </h3>
                      <div className="mt-3 grid grid-cols-2 gap-4">
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                          <KatexFormula
                            display
                            latex={String.raw`a_1 = \frac{8(2971.9) - (36)(519.4)}{8(204) - (36)^2} = \frac{5076.8}{336} = 15.1095`}
                          />
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                          <KatexFormula
                            display
                            latex={String.raw`a_0 = \bar{y} - a_1\bar{x} = 64.9250 - 15.1095(4.5) = -3.0679`}
                          />
                        </div>
                      </div>
                      <div className="mt-3 rounded-xl border border-purple-200 bg-purple-50/60 px-4 py-3 text-center">
                        <KatexFormula
                          display
                          latex={String.raw`\hat{y} = -3.0679 + 15.1095\,x \qquad \left(R^2 = 0.958500,\; S_{y/x} = 8.3182\text{ ms}\right)`}
                        />
                      </div>
                    </div>
                  )}

                  {isVisibleStep(3) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-[#5B1F69]">
                        Paso 3 · Evaluación de Residuos, Error Absoluto (Eₐ) y Error Relativo (Eᵣ%)
                      </h3>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-right font-mono text-xs tabular-nums">
                          <thead className="border-b border-slate-200 bg-slate-50 font-sans text-[11px] font-bold text-slate-600 uppercase">
                            <tr>
                              <th className="px-3 py-2 text-center">i</th>
                              <th className="px-3 py-2">xᵢ</th>
                              <th className="px-3 py-2">yᵢ Real</th>
                              <th className="px-3 py-2">ŷᵢ Lineal</th>
                              <th className="px-3 py-2">(yᵢ − ȳ)²</th>
                              <th className="px-3 py-2">(yᵢ − ŷᵢ)²</th>
                              <th className="px-3 py-2 text-amber-700">Eₐ (ms)</th>
                              <th className="px-3 py-2 text-rose-700">Eᵣ (%)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {linearRes.rows.map((r) => (
                              <tr key={r.index}>
                                <td className="px-3 py-1.5 text-center text-slate-500">{r.index}</td>
                                <td className="px-3 py-1.5">{r.x.toFixed(1)}</td>
                                <td className="px-3 py-1.5">{r.y.toFixed(4)}</td>
                                <td className="px-3 py-1.5 font-semibold">{r.yEst.toFixed(4)}</td>
                                <td className="px-3 py-1.5 text-slate-500">{r.stTerm.toFixed(4)}</td>
                                <td className="px-3 py-1.5 text-slate-500">{r.srTerm.toFixed(4)}</td>
                                <td className="px-3 py-1.5 font-semibold text-amber-700">{r.errAbs.toFixed(4)}</td>
                                <td className="px-3 py-1.5 font-bold text-rose-700">{r.errRelPct.toFixed(2)}%</td>
                              </tr>
                            ))}
                            <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold">
                              <td colSpan={4} className="px-3 py-2 text-left font-sans text-slate-700">
                                Totales: St = {linearRes.st.toFixed(4)} | Sr = {linearRes.sr.toFixed(4)}
                              </td>
                              <td className="px-3 py-2">{linearRes.st.toFixed(4)}</td>
                              <td className="px-3 py-2">{linearRes.sr.toFixed(4)}</td>
                              <td colSpan={2} className="px-3 py-2 text-center text-[#5B1F69]">
                                Sy/x = {linearRes.syx.toFixed(4)} ms
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {isVisibleStep(4) && (
                    <div className="rounded-2xl border border-purple-200 bg-white p-5 shadow-xs">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#5B1F69]">
                        <CheckCircle2 className="h-4 w-4" />
                        Paso 4 · Respuestas a las Preguntas del Planteamiento
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-4 text-xs leading-relaxed">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <div className="font-bold text-slate-900">1. Predicción para 1,000 usuarios (x = 10)</div>
                          <p className="mt-1.5 text-slate-600">
                            Sustituyendo x = 10 obtenemos{' '}
                            <strong className="font-mono text-amber-700">ŷ(10) = 148.03 ms</strong>, lo que
                            aparentaría cumplir por poco el SLA de 150 ms.
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <div className="font-bold text-slate-900">2. Concurrencia límite para SLA 150 ms</div>
                          <p className="mt-1.5 text-slate-600">
                            Despejando <span className="font-mono">150 = -3.0679 + 15.1095x</span> resulta{' '}
                            <strong className="font-mono text-slate-900">x = 10.13 (1,013 usuarios)</strong>.
                          </p>
                        </div>
                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                          <div className="flex items-center gap-1.5 font-bold text-amber-900">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            3. Diagnóstico de Error y Sesgo
                          </div>
                          <p className="mt-1.5 text-amber-950/80">
                            El error relativo alcanza <strong>47.19%</strong> en x=1, el intercepto es negativo (-3.07 ms) y Sy/x = 8.32 ms: la curvatura del sistema exige una regresión polinomial.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* POLYNOMIAL REGRESSION STEP-BY-STEP */}
              {methodId === 'regresion-polinomial' && (
                <div className="space-y-4">
                  {isVisibleStep(1) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-[#5B1F69]">
                        Paso 1 · Cálculo de Potencias y Momentos (x², x³, x⁴, x·y, x²·y)
                      </h3>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-right font-mono text-xs tabular-nums">
                          <thead className="border-b border-slate-200 bg-slate-50 font-sans text-[11px] font-bold text-slate-600 uppercase">
                            <tr>
                              <th className="px-3 py-2 text-center">i</th>
                              <th className="px-3 py-2">xᵢ</th>
                              <th className="px-3 py-2">yᵢ</th>
                              <th className="px-3 py-2">xᵢ²</th>
                              <th className="px-3 py-2">xᵢ³</th>
                              <th className="px-3 py-2">xᵢ⁴</th>
                              <th className="px-3 py-2">xᵢ·yᵢ</th>
                              <th className="px-3 py-2">xᵢ²·yᵢ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {polyRes.rows.map((r) => (
                              <tr key={r.index}>
                                <td className="px-3 py-1.5 text-center text-slate-500">{r.index}</td>
                                <td className="px-3 py-1.5">{r.x.toFixed(0)}</td>
                                <td className="px-3 py-1.5">{r.y.toFixed(1)}</td>
                                <td className="px-3 py-1.5">{r.x2.toFixed(0)}</td>
                                <td className="px-3 py-1.5">{r.x3.toFixed(0)}</td>
                                <td className="px-3 py-1.5">{r.x4.toFixed(0)}</td>
                                <td className="px-3 py-1.5">{r.xy.toFixed(1)}</td>
                                <td className="px-3 py-1.5 font-semibold">{r.x2y.toFixed(1)}</td>
                              </tr>
                            ))}
                            <tr className="border-t-2 border-slate-300 bg-purple-50/60 font-bold text-[#5B1F69]">
                              <td className="px-3 py-2 text-center">Σ</td>
                              <td className="px-3 py-2">{polyRes.normalMatrix[0][1].toFixed(0)}</td>
                              <td className="px-3 py-2">{polyRes.normalRhs[0].toFixed(1)}</td>
                              <td className="px-3 py-2">{polyRes.normalMatrix[0][2].toFixed(0)}</td>
                              <td className="px-3 py-2">{polyRes.normalMatrix[1][2].toFixed(0)}</td>
                              <td className="px-3 py-2">{polyRes.normalMatrix[2][2].toFixed(0)}</td>
                              <td className="px-3 py-2">{polyRes.normalRhs[1].toFixed(1)}</td>
                              <td className="px-3 py-2">{polyRes.normalRhs[2].toFixed(1)}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {isVisibleStep(2) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-[#5B1F69]">
                        Paso 2 · Resolución del Sistema Normal 3×3 por Eliminación Gaussiana
                      </h3>
                      <div className="mt-3 grid grid-cols-3 gap-3">
                        {polyRes.gaussSteps.map((gs, idx) => (
                          <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                            <div className="mb-2 text-[11px] font-bold text-slate-600">{gs.label}</div>
                            <table className="w-full font-mono text-[11px] tabular-nums">
                              <tbody>
                                {gs.matrix.map((row, rIdx) => (
                                  <tr key={rIdx} className="border-b border-slate-200/70 last:border-0">
                                    {row.map((val, cIdx) => (
                                      <td key={cIdx} className="px-1.5 py-1 text-right text-slate-800">
                                        {val.toFixed(2)}
                                      </td>
                                    ))}
                                    <td className="border-l border-slate-300 px-2 py-1 text-right font-bold text-[#5B1F69]">
                                      {gs.rhs[rIdx].toFixed(2)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 rounded-xl border border-purple-200 bg-purple-50/60 px-4 py-3 text-center">
                        <KatexFormula
                          display
                          latex={String.raw`\hat{y} = 20.5036 + 0.9667\,x + 1.5714\,x^2 \qquad \left(R^2 = 0.999971,\; S_{y/x} = 0.2425\text{ ms}\right)`}
                        />
                      </div>
                    </div>
                  )}

                  {isVisibleStep(3) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-[#5B1F69]">
                        Paso 3 · Tabla de Verificación de Errores (Eₐ y Eᵣ%)
                      </h3>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-right font-mono text-xs tabular-nums">
                          <thead className="border-b border-slate-200 bg-slate-50 font-sans text-[11px] font-bold text-slate-600 uppercase">
                            <tr>
                              <th className="px-3 py-2 text-center">i</th>
                              <th className="px-3 py-2">xᵢ</th>
                              <th className="px-3 py-2">yᵢ Real</th>
                              <th className="px-3 py-2">ŷᵢ Polinomial</th>
                              <th className="px-3 py-2">(yᵢ − ŷᵢ)²</th>
                              <th className="px-3 py-2 text-emerald-700">Eₐ (ms)</th>
                              <th className="px-3 py-2 text-emerald-700">Eᵣ (%)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {polyRes.rows.map((r) => (
                              <tr key={r.index}>
                                <td className="px-3 py-1.5 text-center text-slate-500">{r.index}</td>
                                <td className="px-3 py-1.5">{r.x.toFixed(1)}</td>
                                <td className="px-3 py-1.5">{r.y.toFixed(4)}</td>
                                <td className="px-3 py-1.5 font-semibold text-[#5B1F69]">{r.yEst.toFixed(4)}</td>
                                <td className="px-3 py-1.5 text-slate-500">{r.srTerm.toFixed(4)}</td>
                                <td className="px-3 py-1.5 font-semibold text-emerald-700">{r.errAbs.toFixed(4)}</td>
                                <td className="px-3 py-1.5 font-bold text-emerald-700">{r.errRelPct.toFixed(2)}%</td>
                              </tr>
                            ))}
                            <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold">
                              <td colSpan={4} className="px-3 py-2 text-left font-sans text-slate-700">
                                Sr = {polyRes.sr.toFixed(4)} (reducción del 99.93% frente a Sr lineal = 415.15)
                              </td>
                              <td className="px-3 py-2">{polyRes.sr.toFixed(4)}</td>
                              <td colSpan={2} className="px-3 py-2 text-center text-[#5B1F69]">
                                Sy/x = {polyRes.syx.toFixed(4)} ms
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {isVisibleStep(4) && (
                    <div className="rounded-2xl border border-purple-200 bg-white p-5 shadow-xs">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#5B1F69]">
                        <CheckCircle2 className="h-4 w-4" />
                        Paso 4 · Respuestas a las Preguntas del Planteamiento
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-4 text-xs leading-relaxed">
                        <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
                          <div className="font-bold text-red-900">1. Predicción real para 1,000 usuarios</div>
                          <p className="mt-1.5 text-red-950/80">
                            El polinomio predice <strong className="font-mono">ŷ(10) = 187.31 ms</strong>: el
                            clúster incumple severamente el SLA (+37.3 ms sobre el límite), exponiendo el
                            riesgo que el modelo lineal ocultaba.
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <div className="font-bold text-slate-900">2. Capacidad máxima segura (SLA 150 ms)</div>
                          <p className="mt-1.5 text-slate-600">
                            Resolviendo <span className="font-mono">1.5714x² + 0.9667x - 129.4964 = 0</span> se
                            obtiene <strong className="font-mono text-slate-900">x = 8.7755 (878 usuarios)</strong> antes
                            de requerir autoescalado.
                          </p>
                        </div>
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                          <div className="font-bold text-emerald-900">3. Reducción drástica del error</div>
                          <p className="mt-1.5 text-emerald-950/80">
                            Sy/x cae en un <strong>97.1%</strong> (de 8.3182 ms a 0.2425 ms), y el error
                            relativo máximo pasa de 47.19% a apenas <strong>1.06%</strong>.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* EULER ODE STEP-BY-STEP */}
              {methodId === 'metodo-euler' && (
                <div className="space-y-4">
                  {isVisibleStep(1) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-[#00722E]">
                        Paso 1 · Problema de Valor Inicial y Solución Analítica de Control
                      </h3>
                      <div className="mt-3 grid grid-cols-2 gap-4">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <KatexFormula
                            display
                            latex={String.raw`f(t, T) = 20.5 - 0.25\,T, \qquad T_0 = 35.0\,^\circ\text{C},\quad h = 1.0\text{ min}`}
                          />
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <KatexFormula
                            display
                            latex={String.raw`T_{\text{exacta}}(t) = 82 - 47\,e^{-0.25\,t}`}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {isVisibleStep(2) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#00722E]">
                          Paso 2 · Inspector Aritmético de Cada Iteración de Euler
                        </h3>
                        <select
                          value={Math.min(odeInspectStep, eulerRes.rows.length - 2)}
                          onChange={(e) => setOdeInspectStep(Number(e.target.value))}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-semibold text-slate-800"
                        >
                          {eulerRes.rows.slice(0, -1).map((r) => (
                            <option key={r.step} value={r.step}>
                              Iteración i = {r.step} → {r.step + 1} (t = {r.t} → {r.t + 1} min)
                            </option>
                          ))}
                        </select>
                      </div>
                      {(() => {
                        const r = eulerRes.rows[Math.min(odeInspectStep, eulerRes.rows.length - 2)];
                        const next = eulerRes.rows[Math.min(odeInspectStep, eulerRes.rows.length - 2) + 1];
                        return (
                          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                            <KatexFormula
                              display
                              latex={String.raw`\begin{aligned}
f(${r.t.toFixed(1)},\; ${r.approx.toFixed(4)}) &= 20.5 - 0.25(${r.approx.toFixed(4)}) = ${r.slope.toFixed(4)}\;^\circ\text{C/min} \\
T_{${r.step + 1}} &= ${r.approx.toFixed(4)} + (1.0)(${r.slope.toFixed(4)}) = ${next.approx.toFixed(4)}\;^\circ\text{C} \\
E_a &= |${next.exact.toFixed(4)} - ${next.approx.toFixed(4)}| = ${next.errAbs.toFixed(4)}\;^\circ\text{C} \quad (E_r = ${next.errRelPct.toFixed(3)}\%)
\end{aligned}`}
                            />
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {isVisibleStep(3) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-[#00722E]">
                        Paso 3 · Tabla Completa de Euler (h = 1.0 min) y Errores Acumulados
                      </h3>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-right font-mono text-xs tabular-nums">
                          <thead className="border-b border-slate-200 bg-slate-50 font-sans text-[11px] font-bold text-slate-600 uppercase">
                            <tr>
                              <th className="px-3 py-2 text-center">i</th>
                              <th className="px-3 py-2">t (min)</th>
                              <th className="px-3 py-2">T_exacta (°C)</th>
                              <th className="px-3 py-2">T_Euler (°C)</th>
                              <th className="px-3 py-2">f(tᵢ, Tᵢ)</th>
                              <th className="px-3 py-2 text-amber-700">Eₐ (°C)</th>
                              <th className="px-3 py-2 text-rose-700">Eᵣ (%)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {eulerRes.rows.map((r) => (
                              <tr key={r.step}>
                                <td className="px-3 py-1.5 text-center text-slate-500">{r.step}</td>
                                <td className="px-3 py-1.5">{r.t.toFixed(2)}</td>
                                <td className="px-3 py-1.5">{r.exact.toFixed(4)}</td>
                                <td className="px-3 py-1.5 font-semibold text-[#00722E]">{r.approx.toFixed(4)}</td>
                                <td className="px-3 py-1.5 text-slate-500">{r.slope.toFixed(4)}</td>
                                <td className="px-3 py-1.5 font-semibold text-amber-700">{r.errAbs.toFixed(4)}</td>
                                <td className="px-3 py-1.5 font-bold text-rose-700">{r.errRelPct.toFixed(3)}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {isVisibleStep(4) && (
                    <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#00722E]">
                        <CheckCircle2 className="h-4 w-4" />
                        Paso 4 · Respuestas a las Preguntas del Planteamiento
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-4 text-xs leading-relaxed">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <div className="font-bold text-slate-900">1. Temperaturas en t = 5 y t = 10 min</div>
                          <p className="mt-1.5 text-slate-600">
                            Euler estima <strong className="font-mono">T(5) = 70.8467 °C</strong> (exacta 68.5343 °C) y{' '}
                            <strong className="font-mono">T(10) = 79.3533 °C</strong> (exacta 78.1420 °C).
                          </p>
                        </div>
                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                          <div className="font-bold text-amber-900">2. Cruce de alerta preventiva (75 °C)</div>
                          <p className="mt-1.5 text-amber-950/80">
                            Por sobreestimación, Euler anticipa la alerta en{' '}
                            <strong className="font-mono">t = 6.6527 min</strong>, casi 1 minuto antes del tiempo real exacto (7.6169 min).
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <div className="font-bold text-slate-900">3. Error relativo máximo con h = 1.0</div>
                          <p className="mt-1.5 text-slate-600">
                            Alcanza <strong className="font-mono text-rose-700">Er = 3.968%</strong> (Ea = 2.4192 °C en t=4). Al bajar h en la pestaña Gráfica, el error decrece linealmente O(h).
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* RUNGE-KUTTA RK4 STEP-BY-STEP */}
              {methodId === 'runge-kutta' && (
                <div className="space-y-4">
                  {isVisibleStep(1) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-[#00722E]">
                        Paso 1 · Esquema Ponderado RK4 (Orden O(h⁴)) sobre la EDO Térmica
                      </h3>
                      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <KatexFormula
                          display
                          latex={String.raw`T_{i+1} = T_i + \frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4), \qquad f(t, T) = 20.5 - 0.25\,T,\quad h = 1.0\text{ min}`}
                        />
                      </div>
                    </div>
                  )}

                  {isVisibleStep(2) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#00722E]">
                          Paso 2 · Desglose de las 4 Pendientes (k₁, k₂, k₃, k₄) por Iteración
                        </h3>
                        <select
                          value={Math.min(odeInspectStep, rk4Res.rows.length - 2)}
                          onChange={(e) => setOdeInspectStep(Number(e.target.value))}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-semibold text-slate-800"
                        >
                          {rk4Res.rows.slice(0, -1).map((r) => (
                            <option key={r.step} value={r.step}>
                              Iteración i = {r.step} → {r.step + 1} (t = {r.t} → {r.t + 1} min)
                            </option>
                          ))}
                        </select>
                      </div>
                      {(() => {
                        const idx = Math.min(odeInspectStep, rk4Res.rows.length - 2);
                        const r = rk4Res.rows[idx];
                        const next = rk4Res.rows[idx + 1];
                        return (
                          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                            <KatexFormula
                              display
                              latex={String.raw`\begin{aligned}
k_1 &= f(${r.t.toFixed(1)},\; ${r.approx.toFixed(4)}) = ${(r.k1 ?? 0).toFixed(4)} \\
k_2 &= f(${(r.t + 0.5).toFixed(1)},\; ${(r.approx + 0.5 * (r.k1 ?? 0)).toFixed(4)}) = ${(r.k2 ?? 0).toFixed(4)} \\
k_3 &= f(${(r.t + 0.5).toFixed(1)},\; ${(r.approx + 0.5 * (r.k2 ?? 0)).toFixed(4)}) = ${(r.k3 ?? 0).toFixed(4)} \\
k_4 &= f(${(r.t + 1.0).toFixed(1)},\; ${(r.approx + (r.k3 ?? 0)).toFixed(4)}) = ${(r.k4 ?? 0).toFixed(4)} \\
T_{${idx + 1}} &= ${r.approx.toFixed(4)} + \frac{1}{6}\big(${(r.k1 ?? 0).toFixed(4)} + 2(${(r.k2 ?? 0).toFixed(4)}) + 2(${(r.k3 ?? 0).toFixed(4)}) + ${(r.k4 ?? 0).toFixed(4)}\big) = ${next.approx.toFixed(4)}\;^\circ\text{C}
\end{aligned}`}
                            />
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {isVisibleStep(3) && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-[#00722E]">
                        Paso 3 · Tabla Completa RK4 (h = 1.0 min) y Verificación de Alta Precisión
                      </h3>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-right font-mono text-xs tabular-nums">
                          <thead className="border-b border-slate-200 bg-slate-50 font-sans text-[11px] font-bold text-slate-600 uppercase">
                            <tr>
                              <th className="px-2.5 py-2 text-center">i</th>
                              <th className="px-2.5 py-2">t</th>
                              <th className="px-2.5 py-2">T_exacta</th>
                              <th className="px-2.5 py-2">T_RK4</th>
                              <th className="px-2.5 py-2">k₁</th>
                              <th className="px-2.5 py-2">k₂</th>
                              <th className="px-2.5 py-2">k₃</th>
                              <th className="px-2.5 py-2">k₄</th>
                              <th className="px-2.5 py-2 text-emerald-700">Eₐ (°C)</th>
                              <th className="px-2.5 py-2 text-emerald-700">Eᵣ (%)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {rk4Res.rows.map((r) => (
                              <tr key={r.step}>
                                <td className="px-2.5 py-1.5 text-center text-slate-500">{r.step}</td>
                                <td className="px-2.5 py-1.5">{r.t.toFixed(1)}</td>
                                <td className="px-2.5 py-1.5">{r.exact.toFixed(4)}</td>
                                <td className="px-2.5 py-1.5 font-semibold text-[#00722E]">{r.approx.toFixed(4)}</td>
                                <td className="px-2.5 py-1.5 text-slate-500">{(r.k1 ?? 0).toFixed(4)}</td>
                                <td className="px-2.5 py-1.5 text-slate-500">{(r.k2 ?? 0).toFixed(4)}</td>
                                <td className="px-2.5 py-1.5 text-slate-500">{(r.k3 ?? 0).toFixed(4)}</td>
                                <td className="px-2.5 py-1.5 text-slate-500">{(r.k4 ?? 0).toFixed(4)}</td>
                                <td className="px-2.5 py-1.5 font-semibold text-emerald-700">{r.errAbs.toFixed(6)}</td>
                                <td className="px-2.5 py-1.5 font-bold text-emerald-700">{r.errRelPct.toFixed(5)}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {isVisibleStep(4) && (
                    <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#00722E]">
                        <CheckCircle2 className="h-4 w-4" />
                        Paso 4 · Respuestas a las Preguntas del Planteamiento
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-4 text-xs leading-relaxed">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <div className="font-bold text-slate-900">1. Temperaturas en t = 5 y t = 10 min</div>
                          <p className="mt-1.5 text-slate-600">
                            RK4 calcula <strong className="font-mono text-[#00722E]">T(5) = 68.5336 °C</strong> (exacta 68.5343 °C) y{' '}
                            <strong className="font-mono text-[#00722E]">T(10) = 78.1416 °C</strong> (exacta 78.1420 °C).
                          </p>
                        </div>
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                          <div className="font-bold text-emerald-900">2. Cruce real de alerta 75 °C</div>
                          <p className="mt-1.5 text-emerald-950/80">
                            RK4 sitúa el cruce en <strong className="font-mono">t = 7.6465 min</strong> (error de apenas 1.7 segundos frente al valor exacto de 7.6169 min).
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <div className="font-bold text-slate-900">3. Superioridad frente a Euler</div>
                          <p className="mt-1.5 text-slate-600">
                            Con el mismo paso h=1.0 min, RK4 reduce el error máximo de 2.4192 °C a apenas{' '}
                            <strong className="font-mono text-[#00722E]">0.000694 °C</strong> (más de 3,480 veces más preciso).
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: INTERACTIVE CHARTS */}
          {activeTab === 'grafica' && (
            <>
              {methodId === 'minimos-cuadrados' || methodId === 'regresion-polinomial' ? (
                <RegressionChart method={methodId} />
              ) : (
                <OdeChart method={methodId} />
              )}
            </>
          )}

          {/* TAB 4: C++ CODE & LINE-BY-LINE DEBUGGER TERMINAL */}
          {activeTab === 'cpp-debugger' && (
            <CppDebuggerWorkspace methodId={methodId} accentHex={navMeta.accentHex} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
