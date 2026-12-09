import { useEffect, useMemo, useRef, useState } from 'react';
import { scaleLinear } from 'd3-scale';
import { line } from 'd3-shape';
import gsap from 'gsap';
import { Play, SlidersHorizontal } from 'lucide-react';
import { ODE_PARAMS, solveEuler, solveRK4, thermalDerivative, thermalExact } from '../../engine/odeSolver';

interface OdeChartProps {
  method: 'metodo-euler' | 'runge-kutta';
}

export function OdeChart({ method }: OdeChartProps) {
  const isRk4 = method === 'runge-kutta';
  const [stepH, setStepH] = useState<number>(1.0);
  const [showExact, setShowExact] = useState<boolean>(true);
  const [showCompareOther, setShowCompareOther] = useState<boolean>(isRk4);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [inspectSlopeStep, setInspectSlopeStep] = useState<number>(0);
  const [animVersion, setAnimVersion] = useState<number>(0);

  const primaryPathRef = useRef<SVGPathElement | null>(null);
  const exactPathRef = useRef<SVGPathElement | null>(null);
  const slopesGroupRef = useRef<SVGGElement | null>(null);

  const eulerRes = useMemo(() => solveEuler(stepH, 10.0), [stepH]);
  const rk4Res = useMemo(() => solveRK4(stepH, 10.0), [stepH]);

  const activeRes = isRk4 ? rk4Res : eulerRes;
  const otherRes = isRk4 ? eulerRes : rk4Res;

  const width = 820;
  const height = 410;
  const margin = { top: 26, right: 36, bottom: 48, left: 64 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const xScale = useMemo(() => scaleLinear().domain([0, 10.3]).range([0, innerW]), [innerW]);
  const yScale = useMemo(() => scaleLinear().domain([30, 86]).range([innerH, 0]), [innerH]);

  const exactD = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let t = 0; t <= 10.05; t += 0.1) {
      pts.push([xScale(t), yScale(thermalExact(t))]);
    }
    return line<[number, number]>()(pts) ?? '';
  }, [xScale, yScale]);

  const primaryD = useMemo(() => {
    const pts: Array<[number, number]> = activeRes.rows.map((r) => [
      xScale(r.t),
      yScale(r.approx),
    ]);
    return line<[number, number]>()(pts) ?? '';
  }, [activeRes, xScale, yScale]);

  const otherD = useMemo(() => {
    const pts: Array<[number, number]> = otherRes.rows.map((r) => [
      xScale(r.t),
      yScale(r.approx),
    ]);
    return line<[number, number]>()(pts) ?? '';
  }, [otherRes, xScale, yScale]);

  useEffect(() => {
    const isStatic = new URLSearchParams(window.location.search).get('static') === '1';
    if (isStatic) return;
    if (primaryPathRef.current) {
      const len = primaryPathRef.current.getTotalLength();
      gsap.fromTo(
        primaryPathRef.current,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 1.2, ease: 'power2.out' }
      );
    }
    if (exactPathRef.current && showExact) {
      const len = exactPathRef.current.getTotalLength();
      gsap.fromTo(
        exactPathRef.current,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 0.9, ease: 'power1.out' }
      );
    }
  }, [primaryD, exactD, showExact, animVersion]);

  useEffect(() => {
    const isStatic = new URLSearchParams(window.location.search).get('static') === '1';
    if (isStatic) return;
    if (slopesGroupRef.current && isRk4) {
      gsap.fromTo(
        slopesGroupRef.current.querySelectorAll('.rk-slope-line'),
        { opacity: 0, strokeDashoffset: 80 },
        { opacity: 1, strokeDashoffset: 0, stagger: 0.16, duration: 0.55, ease: 'power2.out' }
      );
    }
  }, [inspectSlopeStep, stepH, isRk4, animVersion]);

  const safeInspectIdx = Math.min(inspectSlopeStep, Math.max(0, rk4Res.rows.length - 2));
  const inspectRow = rk4Res.rows[safeInspectIdx];
  const inspectNextRow = rk4Res.rows[safeInspectIdx + 1];

  const hoveredRow =
    hoveredStep !== null && hoveredStep < activeRes.rows.length
      ? activeRes.rows[hoveredStep]
      : null;

  const tTicks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const tempTicks = [35, 45, 55, 65, 75, 80, 85];

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
            <span className="inline-flex items-center gap-1 px-2 text-xs font-semibold text-slate-600">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Paso h:
            </span>
            {[0.25, 0.5, 1.0, 2.0].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setStepH(val);
                  setInspectSlopeStep(0);
                }}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  stepH === val
                    ? 'bg-[#00722E] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {val} min
              </button>
            ))}
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <input
              type="checkbox"
              checked={showExact}
              onChange={(e) => setShowExact(e.target.checked)}
              className="accent-[#00722E]"
            />
            Solución Analítica Exacta
          </label>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <input
              type="checkbox"
              checked={showCompareOther}
              onChange={(e) => setShowCompareOther(e.target.checked)}
              className="accent-[#00722E]"
            />
            {isRk4 ? 'Comparar vs. Euler' : 'Comparar vs. RK4'}
          </label>
        </div>

        <button
          type="button"
          onClick={() => setAnimVersion((v) => v + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
        >
          <Play className="h-3.5 w-3.5" />
          Animar Integración
        </button>
      </div>

      {/* Main Chart + Metrics */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-9 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Evolución Térmica T(t) del Servidor Blade (0 a 10 min)
              </h4>
              <p className="text-xs text-slate-500">
                Cambia el paso <span className="font-mono font-semibold">h</span> para observar la convergencia de orden O(h) en Euler frente a O(h⁴) en RK4.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              {showExact && (
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="h-0.5 w-4 bg-slate-900" /> Exacta
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#00722E]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#00722E]" />
                {isRk4 ? 'RK4' : 'Euler'}
              </span>
              {showCompareOther && (
                <span className="inline-flex items-center gap-1.5 text-amber-600">
                  <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-500" />
                  {isRk4 ? 'Euler' : 'RK4'}
                </span>
              )}
            </div>
          </div>

          <div className="relative">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full select-none">
              <g transform={`translate(${margin.left},${margin.top})`}>
                {/* Horizontal grid + thermal thresholds */}
                {tempTicks.map((tt) => (
                  <g key={`tg-${tt}`}>
                    <line
                      x1={0}
                      x2={innerW}
                      y1={yScale(tt)}
                      y2={yScale(tt)}
                      stroke={tt === 75 ? '#D97706' : tt === 80 ? '#DC2626' : '#E2E8F0'}
                      strokeDasharray={tt === 75 || tt === 80 ? '5 4' : undefined}
                      strokeWidth={tt === 75 || tt === 80 ? 1.4 : 1}
                    />
                    <text
                      x={-10}
                      y={yScale(tt)}
                      dy="0.32em"
                      textAnchor="end"
                      className={`font-mono text-[11px] ${
                        tt === 80
                          ? 'fill-red-600 font-bold'
                          : tt === 75
                          ? 'fill-amber-600 font-bold'
                          : 'fill-slate-500'
                      }`}
                    >
                      {tt}°C
                    </text>
                  </g>
                ))}

                {tTicks.map((t) => (
                  <g key={`xt-${t}`}>
                    <line x1={xScale(t)} x2={xScale(t)} y1={0} y2={innerH} stroke="#F1F5F9" />
                    <text
                      x={xScale(t)}
                      y={innerH + 18}
                      textAnchor="middle"
                      className="fill-slate-500 font-mono text-[11px]"
                    >
                      {t}
                    </text>
                  </g>
                ))}

                {/* Threshold Badges */}
                <text x={8} y={yScale(ODE_PARAMS.alertThreshold) - 6} className="fill-amber-700 font-mono text-[10.5px] font-semibold">
                  Alerta Preventiva (75 °C)
                </text>
                <text x={8} y={yScale(ODE_PARAMS.throttleThreshold) - 6} className="fill-red-700 font-mono text-[10.5px] font-semibold">
                  Thermal Throttling (80 °C)
                </text>

                {/* Axes */}
                <line x1={0} x2={innerW} y1={innerH} y2={innerH} stroke="#94A3B8" strokeWidth={1.2} />
                <line x1={0} x2={0} y1={0} y2={innerH} stroke="#94A3B8" strokeWidth={1.2} />

                <text x={innerW / 2} y={innerH + 38} textAnchor="middle" className="fill-slate-700 text-xs font-semibold">
                  Tiempo de Operación t (minutos)
                </text>
                <text
                  transform={`translate(-46, ${innerH / 2}) rotate(-90)`}
                  textAnchor="middle"
                  className="fill-slate-700 text-xs font-semibold"
                >
                  Temperatura del Procesador T (°C)
                </text>

                {/* Analytical Curve */}
                {showExact && (
                  <path
                    ref={exactPathRef}
                    d={exactD}
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth={2.2}
                    opacity={0.85}
                  />
                )}

                {/* Comparison Method */}
                {showCompareOther && (
                  <path
                    d={otherD}
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />
                )}

                {/* Primary Method Trajectory */}
                <path
                  ref={primaryPathRef}
                  d={primaryD}
                  fill="none"
                  stroke="#00722E"
                  strokeWidth={3}
                />

                {/* Nodes */}
                {activeRes.rows.map((row) => {
                  const isHov = hoveredStep === row.step;
                  return (
                    <g
                      key={`node-${row.step}`}
                      transform={`translate(${xScale(row.t)}, ${yScale(row.approx)})`}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredStep(row.step)}
                      onMouseLeave={() => setHoveredStep(null)}
                      onClick={() => {
                        if (isRk4 && row.step < rk4Res.rows.length - 1) {
                          setInspectSlopeStep(row.step);
                        }
                      }}
                    >
                      <circle r={11} fill="transparent" />
                      <circle
                        r={isHov ? 6.5 : stepH <= 0.25 ? 3 : 4.5}
                        fill={isHov ? '#00722E' : '#FFFFFF'}
                        stroke="#00722E"
                        strokeWidth={2}
                      />
                    </g>
                  );
                })}
              </g>
            </svg>

            {hoveredRow && (
              <div className="pointer-events-none absolute right-3 bottom-12 rounded-xl border border-slate-700 bg-slate-900/95 px-3.5 py-2.5 text-xs text-white shadow-lg">
                <div className="mb-1 font-bold text-emerald-300">
                  Paso i = {hoveredRow.step} · t = {hoveredRow.t.toFixed(2)} min
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 font-mono text-[11px]">
                  <span className="text-slate-400">T exacta:</span>
                  <span>{hoveredRow.exact.toFixed(4)} °C</span>
                  <span className="text-slate-400">T {isRk4 ? 'RK4' : 'Euler'}:</span>
                  <span>{hoveredRow.approx.toFixed(4)} °C</span>
                  <span className="text-slate-400">Error Abs (Ea):</span>
                  <span className="text-amber-300">{hoveredRow.errAbs.toFixed(6)} °C</span>
                  <span className="text-slate-400">Error Rel (Er):</span>
                  <span className="text-rose-300">{hoveredRow.errRelPct.toFixed(5)}%</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right KPI Column */}
        <div className="col-span-3 flex flex-col space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Precisión con h = {stepH} min
            </div>
            <div className="mt-2.5 space-y-3">
              <div>
                <div className="text-xs text-slate-500">Error Relativo Máximo</div>
                <div className="font-mono text-2xl font-bold text-[#00722E] tabular-nums">
                  {activeRes.maxErrRelPct.toFixed(isRk4 ? 5 : 3)}%
                </div>
              </div>
              <div className="border-t border-slate-100 pt-2">
                <div className="text-xs text-slate-500">Error Absoluto Máximo</div>
                <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {activeRes.maxErrAbs.toFixed(isRk4 ? 6 : 4)} °C
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Respuestas Clave
            </div>
            <div className="mt-2.5 space-y-2.5 text-xs">
              <div>
                <span className="text-slate-500">T(5 min):</span>
                <div className="font-mono text-sm font-bold text-slate-900">
                  {activeRes.t5.toFixed(4)} °C{' '}
                  <span className="font-normal text-slate-400">(Ex: {activeRes.exact5.toFixed(2)})</span>
                </div>
              </div>
              <div>
                <span className="text-slate-500">T(10 min):</span>
                <div className="font-mono text-sm font-bold text-slate-900">
                  {activeRes.t10.toFixed(4)} °C{' '}
                  <span className="font-normal text-slate-400">(Ex: {activeRes.exact10.toFixed(2)})</span>
                </div>
              </div>
              <div className="border-t border-slate-100 pt-2">
                <span className="text-slate-500">Cruce Alerta 75 °C:</span>
                <div className="font-mono text-base font-bold text-amber-700">
                  {activeRes.cross75 !== null ? `${activeRes.cross75.toFixed(4)} min` : 'N/A'}
                </div>
                <div className="font-mono text-[11px] text-slate-500">
                  Exacto: {activeRes.exactCross75.toFixed(4)} min
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Geometric RK4 4-Slopes Inspector */}
      {isRk4 && inspectRow && inspectNextRow && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold tracking-wider text-[#00722E] uppercase">
                Inspector Geométrico RK4 · Anatomía de 1 Paso
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                Evaluación de las 4 pendientes k₁, k₂, k₃, k₄ en el intervalo t ∈ [{inspectRow.t.toFixed(2)}, {inspectNextRow.t.toFixed(2)}] min
              </h4>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600">Seleccionar paso i:</span>
              <select
                value={safeInspectIdx}
                onChange={(e) => setInspectSlopeStep(Number(e.target.value))}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-800"
              >
                {rk4Res.rows.slice(0, -1).map((r) => (
                  <option key={r.step} value={r.step}>
                    i = {r.step} (t = {r.t.toFixed(2)} → {(r.t + stepH).toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-5">
            <div className="col-span-7">
              {(() => {
                const t0 = inspectRow.t;
                const t1 = inspectNextRow.t;
                const T0 = inspectRow.approx;
                const k1 = inspectRow.k1 ?? thermalDerivative(t0, T0);
                const k2 = inspectRow.k2 ?? 0;
                const k3 = inspectRow.k3 ?? 0;
                const k4 = inspectRow.k4 ?? 0;
                const T1 = inspectNextRow.approx;

                const minT = Math.min(T0, T1, thermalExact(t0)) - 1.5;
                const maxT = Math.max(T0, T1, T0 + stepH * k1, thermalExact(t1)) + 1.5;
                const zx = scaleLinear().domain([t0 - stepH * 0.1, t1 + stepH * 0.1]).range([44, 510]);
                const zy = scaleLinear().domain([minT, maxT]).range([205, 18]);
                const tMid = t0 + stepH * 0.5;

                const exactPts: Array<[number, number]> = [];
                for (let tt = t0; tt <= t1 + 0.001; tt += stepH / 20) {
                  exactPts.push([zx(tt), zy(thermalExact(tt))]);
                }

                const segHalf = stepH * 0.22;

                return (
                  <svg viewBox="0 0 540 230" className="w-full rounded-xl border border-slate-100 bg-slate-50/70">
                    {/* Exact curve */}
                    <path d={line<[number, number]>()(exactPts) ?? ''} fill="none" stroke="#0F172A" strokeWidth={2} />

                    {/* Euler single tangent comparison */}
                    <line
                      x1={zx(t0)}
                      y1={zy(T0)}
                      x2={zx(t1)}
                      y2={zy(T0 + stepH * k1)}
                      stroke="#F59E0B"
                      strokeWidth={1.8}
                      strokeDasharray="5 4"
                    />

                    <g ref={slopesGroupRef}>
                      {/* k1 at start */}
                      <line
                        className="rk-slope-line"
                        x1={zx(t0)}
                        y1={zy(T0)}
                        x2={zx(t0 + segHalf)}
                        y2={zy(T0 + segHalf * k1)}
                        stroke="#2563EB"
                        strokeWidth={3}
                        strokeDasharray="80"
                      />
                      {/* k2 at midpoint using k1 */}
                      <line
                        className="rk-slope-line"
                        x1={zx(tMid - segHalf * 0.7)}
                        y1={zy(T0 + 0.5 * stepH * k1 - segHalf * 0.7 * k2)}
                        x2={zx(tMid + segHalf * 0.7)}
                        y2={zy(T0 + 0.5 * stepH * k1 + segHalf * 0.7 * k2)}
                        stroke="#7C3AED"
                        strokeWidth={3}
                        strokeDasharray="80"
                      />
                      {/* k3 at midpoint using k2 */}
                      <line
                        className="rk-slope-line"
                        x1={zx(tMid - segHalf * 0.7)}
                        y1={zy(T0 + 0.5 * stepH * k2 - segHalf * 0.7 * k3)}
                        x2={zx(tMid + segHalf * 0.7)}
                        y2={zy(T0 + 0.5 * stepH * k2 + segHalf * 0.7 * k3)}
                        stroke="#DB2777"
                        strokeWidth={3}
                        strokeDasharray="80"
                      />
                      {/* k4 at end using k3 */}
                      <line
                        className="rk-slope-line"
                        x1={zx(t1 - segHalf)}
                        y1={zy(T0 + stepH * k3 - segHalf * k4)}
                        x2={zx(t1)}
                        y2={zy(T0 + stepH * k3)}
                        stroke="#059669"
                        strokeWidth={3}
                        strokeDasharray="80"
                      />
                    </g>

                    {/* Start & RK4 end points */}
                    <circle cx={zx(t0)} cy={zy(T0)} r={5} fill="#0F172A" stroke="#FFF" strokeWidth={1.5} />
                    <circle cx={zx(t1)} cy={zy(T1)} r={5.5} fill="#00722E" stroke="#FFF" strokeWidth={1.5} />

                    <text x={zx(t0)} y={222} textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                      tᵢ={t0.toFixed(2)}
                    </text>
                    <text x={zx(tMid)} y={222} textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                      tᵢ+h/2={tMid.toFixed(2)}
                    </text>
                    <text x={zx(t1)} y={222} textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                      tᵢ₊₁={t1.toFixed(2)}
                    </text>
                  </svg>
                );
              })()}
            </div>

            <div className="col-span-5 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-2.5">
                <div className="font-bold text-blue-700">k₁ (Inicio)</div>
                <div className="mt-0.5 font-mono text-base font-bold text-slate-900">
                  {(inspectRow.k1 ?? 0).toFixed(4)}
                </div>
                <div className="text-[10.5px] text-slate-500">Peso 1/6</div>
              </div>
              <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-2.5">
                <div className="font-bold text-violet-700">k₂ (Punto Medio 1)</div>
                <div className="mt-0.5 font-mono text-base font-bold text-slate-900">
                  {(inspectRow.k2 ?? 0).toFixed(4)}
                </div>
                <div className="text-[10.5px] text-slate-500">Peso 2/6</div>
              </div>
              <div className="rounded-xl border border-pink-200 bg-pink-50/70 p-2.5">
                <div className="font-bold text-pink-700">k₃ (Punto Medio 2)</div>
                <div className="mt-0.5 font-mono text-base font-bold text-slate-900">
                  {(inspectRow.k3 ?? 0).toFixed(4)}
                </div>
                <div className="text-[10.5px] text-slate-500">Peso 2/6</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5">
                <div className="font-bold text-emerald-700">k₄ (Extremo Final)</div>
                <div className="mt-0.5 font-mono text-base font-bold text-slate-900">
                  {(inspectRow.k4 ?? 0).toFixed(4)}
                </div>
                <div className="text-[10.5px] text-slate-500">Peso 1/6</div>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Pendiente Ponderada RK4:</span>
                  <span className="font-mono text-sm font-bold text-[#00722E]">
                    {inspectRow.slope.toFixed(4)} °C/min
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span>T_RK4({inspectNextRow.t.toFixed(2)}): {inspectNextRow.approx.toFixed(4)} °C</span>
                  <span className="text-amber-700">
                    vs Euler: {(inspectRow.approx + stepH * (inspectRow.k1 ?? 0)).toFixed(4)} °C
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
