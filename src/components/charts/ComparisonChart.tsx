import { useMemo } from 'react';
import { scaleBand, scaleLinear } from 'd3-scale';
import { motion } from 'framer-motion';
import { LATENCY_DATASET, solveLinearRegression, solvePolynomialRegression } from '../../engine/regressionSolver';
import { solveEuler, solveRK4 } from '../../engine/odeSolver';

export function ComparisonChart() {
  const linear = useMemo(() => solveLinearRegression(LATENCY_DATASET), []);
  const poly = useMemo(() => solvePolynomialRegression(LATENCY_DATASET, 2), []);
  const euler = useMemo(() => solveEuler(1.0, 10.0), []);
  const rk4 = useMemo(() => solveRK4(1.0, 10.0), []);

  // Chart 1: Regression Er% per x_i
  const w = 520;
  const h = 250;
  const m = { top: 24, right: 20, bottom: 38, left: 48 };
  const iw = w - m.left - m.right;
  const ih = h - m.top - m.bottom;

  const regX = scaleBand<string>()
    .domain(linear.rows.map((r) => `x=${r.x}`))
    .range([0, iw])
    .padding(0.28);

  const regY = scaleLinear().domain([0, 50]).range([ih, 0]);

  const odeX = scaleBand<string>()
    .domain(euler.rows.slice(1).map((r) => `t=${r.t}`))
    .range([0, iw])
    .padding(0.28);

  const odeY = scaleLinear().domain([0, 4.5]).range([ih, 0]);

  return (
    <div className="grid grid-cols-2 gap-5">
      {/* Regression Comparison */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold tracking-wider text-[#5B1F69] uppercase">
              Bloque I · Error Relativo Porcentual (Er%)
            </div>
            <h4 className="text-sm font-bold text-slate-900">
              Regresión Lineal vs. Polinomial (Grado 2)
            </h4>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" /> Lineal
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#5B1F69]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#5B1F69]" /> Polinomial
            </span>
          </div>
        </div>

        <svg viewBox={`0 0 ${w} ${h}`} className="w-full select-none">
          <g transform={`translate(${m.left},${m.top})`}>
            {[0, 10, 20, 30, 40, 50].map((tick) => (
              <g key={tick}>
                <line x1={0} x2={iw} y1={regY(tick)} y2={regY(tick)} stroke="#F1F5F9" />
                <text x={-8} y={regY(tick)} dy="0.32em" textAnchor="end" className="fill-slate-400 font-mono text-[10px]">
                  {tick}%
                </text>
              </g>
            ))}

            {linear.rows.map((lr, idx) => {
              const pr = poly.rows[idx];
              const gx = regX(`x=${lr.x}`) ?? 0;
              const bw = regX.bandwidth() / 2 - 1;
              const hLin = Math.max(2, ih - regY(lr.errRelPct));
              const hPoly = Math.max(2, ih - regY(pr.errRelPct));

              return (
                <g key={lr.index} transform={`translate(${gx}, 0)`}>
                  <motion.rect
                    initial={{ height: 0, y: ih }}
                    animate={{ height: hLin, y: regY(lr.errRelPct) }}
                    transition={{ duration: 0.55, delay: idx * 0.05 }}
                    x={0}
                    width={bw}
                    rx={3}
                    fill="#F59E0B"
                  />
                  <motion.rect
                    initial={{ height: 0, y: ih }}
                    animate={{ height: hPoly, y: regY(pr.errRelPct) }}
                    transition={{ duration: 0.55, delay: idx * 0.05 + 0.1 }}
                    x={bw + 2}
                    width={bw}
                    rx={3}
                    fill="#5B1F69"
                  />
                  <text
                    x={regX.bandwidth() / 2}
                    y={ih + 16}
                    textAnchor="middle"
                    className="fill-slate-500 font-mono text-[10px]"
                  >
                    x={lr.x}
                  </text>
                </g>
              );
            })}
            <line x1={0} x2={iw} y1={ih} y2={ih} stroke="#94A3B8" />
          </g>
        </svg>
      </div>

      {/* ODE Comparison */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold tracking-wider text-[#00722E] uppercase">
              Bloque II · Error Relativo (h = 1.0 min)
            </div>
            <h4 className="text-sm font-bold text-slate-900">
              Euler vs. Runge-Kutta RK4 (t = 1..10 min)
            </h4>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" /> Euler
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#00722E]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#00722E]" /> RK4 (&lt;0.0012%)
            </span>
          </div>
        </div>

        <svg viewBox={`0 0 ${w} ${h}`} className="w-full select-none">
          <g transform={`translate(${m.left},${m.top})`}>
            {[0, 1, 2, 3, 4].map((tick) => (
              <g key={tick}>
                <line x1={0} x2={iw} y1={odeY(tick)} y2={odeY(tick)} stroke="#F1F5F9" />
                <text x={-8} y={odeY(tick)} dy="0.32em" textAnchor="end" className="fill-slate-400 font-mono text-[10px]">
                  {tick}%
                </text>
              </g>
            ))}

            {euler.rows.slice(1).map((er, idx) => {
              const rr = rk4.rows[idx + 1];
              const gx = odeX(`t=${er.t}`) ?? 0;
              const bw = odeX.bandwidth() / 2 - 1;
              const hEu = Math.max(2, ih - odeY(er.errRelPct));
              const hRk = Math.max(2, ih - odeY(rr.errRelPct));

              return (
                <g key={er.step} transform={`translate(${gx}, 0)`}>
                  <motion.rect
                    initial={{ height: 0, y: ih }}
                    animate={{ height: hEu, y: odeY(er.errRelPct) }}
                    transition={{ duration: 0.55, delay: idx * 0.04 }}
                    x={0}
                    width={bw}
                    rx={3}
                    fill="#F59E0B"
                  />
                  <motion.rect
                    initial={{ height: 0, y: ih }}
                    animate={{ height: hRk, y: ih - hRk }}
                    transition={{ duration: 0.55, delay: idx * 0.04 + 0.1 }}
                    x={bw + 2}
                    width={bw}
                    rx={2}
                    fill="#00722E"
                  />
                  <text
                    x={odeX.bandwidth() / 2}
                    y={ih + 16}
                    textAnchor="middle"
                    className="fill-slate-500 font-mono text-[10px]"
                  >
                    t={er.t}
                  </text>
                </g>
              );
            })}
            <line x1={0} x2={iw} y1={ih} y2={ih} stroke="#94A3B8" />
          </g>
        </svg>
      </div>
    </div>
  );
}
