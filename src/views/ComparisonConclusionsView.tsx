import { useMemo } from 'react';
import { BookOpen, CheckCircle2, Library } from 'lucide-react';
import { ComparisonChart } from '../components/charts/ComparisonChart';
import { BIBLIOGRAPHY, CONCLUSIONS } from '../data/projectMeta';
import { LATENCY_DATASET, solveLinearRegression, solvePolynomialRegression } from '../engine/regressionSolver';
import { solveEuler, solveRK4 } from '../engine/odeSolver';

export function ComparisonConclusionsView() {
  const linear = useMemo(() => solveLinearRegression(LATENCY_DATASET), []);
  const poly = useMemo(() => solvePolynomialRegression(LATENCY_DATASET, 2), []);
  const euler = useMemo(() => solveEuler(1.0, 10.0), []);
  const rk4 = useMemo(() => solveRK4(1.0, 10.0), []);

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="text-[11px] font-bold tracking-wider text-[#5B1F69] uppercase">
          Síntesis Técnica, Conclusiones y Referencias
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
          Laboratorio Comparativo Global y Conclusiones
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Contraste cuantitativo de precisión, error relativo porcentual y capacidad de predicción entre
          los cuatro métodos implementados.
        </p>
      </header>

      {/* Side-by-side Error Charts */}
      <ComparisonChart />

      {/* Executive Numerical Comparison Tables */}
      <div className="grid grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-[#5B1F69]">
            Resumen Bloque I · Aproximación Funcional
          </h3>
          <table className="mt-3 w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
              <tr>
                <th className="py-2">Criterio</th>
                <th className="py-2 text-right">Regresión Lineal</th>
                <th className="py-2 text-right">Polinomial (m=2)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              <tr>
                <td className="py-2 font-sans text-slate-700">Suma Residual (Sr)</td>
                <td className="py-2 text-right text-amber-700">{linear.sr.toFixed(4)}</td>
                <td className="py-2 text-right font-bold text-[#5B1F69]">{poly.sr.toFixed(4)}</td>
              </tr>
              <tr>
                <td className="py-2 font-sans text-slate-700">Error Estándar (Sy/x)</td>
                <td className="py-2 text-right text-amber-700">{linear.syx.toFixed(4)} ms</td>
                <td className="py-2 text-right font-bold text-[#5B1F69]">{poly.syx.toFixed(4)} ms</td>
              </tr>
              <tr>
                <td className="py-2 font-sans text-slate-700">Coeficiente R²</td>
                <td className="py-2 text-right">{linear.r2.toFixed(6)}</td>
                <td className="py-2 text-right font-bold text-[#5B1F69]">{poly.r2.toFixed(6)}</td>
              </tr>
              <tr>
                <td className="py-2 font-sans text-slate-700">Predicción x=10 (1,000 usr)</td>
                <td className="py-2 text-right text-amber-700">{linear.yAt10.toFixed(2)} ms</td>
                <td className="py-2 text-right font-bold text-red-600">{poly.yAt10.toFixed(2)} ms</td>
              </tr>
              <tr>
                <td className="py-2 font-sans text-slate-700">Capacidad SLA (150 ms)</td>
                <td className="py-2 text-right">{Math.round(linear.xAtSla150 * 100)} usuarios</td>
                <td className="py-2 text-right font-bold text-slate-900">
                  {Math.round((poly.xAtSla150 ?? 0) * 100)} usuarios
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-[#00722E]">
            Resumen Bloque II · Ecuaciones Diferenciales (h = 1.0 min)
          </h3>
          <table className="mt-3 w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
              <tr>
                <th className="py-2">Criterio</th>
                <th className="py-2 text-right">Euler (Orden 1)</th>
                <th className="py-2 text-right">Runge-Kutta RK4</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              <tr>
                <td className="py-2 font-sans text-slate-700">Orden de Error Global</td>
                <td className="py-2 text-right text-amber-700">O(h)</td>
                <td className="py-2 text-right font-bold text-[#00722E]">O(h⁴)</td>
              </tr>
              <tr>
                <td className="py-2 font-sans text-slate-700">Error Absoluto Máximo</td>
                <td className="py-2 text-right text-amber-700">{euler.maxErrAbs.toFixed(4)} °C</td>
                <td className="py-2 text-right font-bold text-[#00722E]">{rk4.maxErrAbs.toFixed(6)} °C</td>
              </tr>
              <tr>
                <td className="py-2 font-sans text-slate-700">Error Relativo Máximo</td>
                <td className="py-2 text-right text-amber-700">{euler.maxErrRelPct.toFixed(3)}%</td>
                <td className="py-2 text-right font-bold text-[#00722E]">{rk4.maxErrRelPct.toFixed(5)}%</td>
              </tr>
              <tr>
                <td className="py-2 font-sans text-slate-700">T(10 min) [Exacta: {rk4.exact10.toFixed(4)}]</td>
                <td className="py-2 text-right">{euler.t10.toFixed(4)} °C</td>
                <td className="py-2 text-right font-bold text-[#00722E]">{rk4.t10.toFixed(4)} °C</td>
              </tr>
              <tr>
                <td className="py-2 font-sans text-slate-700">Cruce 75 °C [Exacto: {rk4.exactCross75.toFixed(4)}]</td>
                <td className="py-2 text-right text-amber-700">{(euler.cross75 ?? 0).toFixed(4)} min</td>
                <td className="py-2 text-right font-bold text-[#00722E]">{(rk4.cross75 ?? 0).toFixed(4)} min</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Academic Conclusions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
          <CheckCircle2 className="h-4 w-4 text-[#00722E]" />
          Conclusiones del Proyecto Final
        </div>
        <div className="grid grid-cols-3 gap-4">
          {CONCLUSIONS.map((c, idx) => (
            <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="font-mono text-[11px] font-bold text-[#5B1F69]">0{idx + 1}</div>
              <h4 className="mt-1 text-sm font-bold text-slate-900">{c.title}</h4>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bibliography & Webgraphy */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
          <Library className="h-4 w-4 text-[#5B1F69]" />
          Bibliografía y Webgrafía
        </div>
        <div className="grid grid-cols-2 gap-4">
          {BIBLIOGRAPHY.map((b, idx) => (
            <div key={idx} className="flex gap-3 rounded-xl border border-slate-100 p-3.5">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div className="text-xs">
                <div className="font-bold text-slate-900">
                  {b.authors} ({b.year}). <span className="italic">{b.title}</span>.
                </div>
                <div className="text-slate-500">{b.publisher}</div>
                <div className="mt-1 text-[11px] text-slate-600">{b.note}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
