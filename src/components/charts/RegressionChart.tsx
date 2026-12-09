import { useEffect, useMemo, useRef, useState } from 'react';
import { scaleLinear } from 'd3-scale';
import { line } from 'd3-shape';
import gsap from 'gsap';
import { Play, RotateCcw } from 'lucide-react';
import {
  LATENCY_DATASET,
  evalPolynomial,
  solveLinearRegression,
  solvePolynomialRegression,
} from '../../engine/regressionSolver';

interface RegressionChartProps {
  method: 'minimos-cuadrados' | 'regresion-polinomial';
}

export function RegressionChart({ method }: RegressionChartProps) {
  const isPoly = method === 'regresion-polinomial';
  const [polyDegree, setPolyDegree] = useState<number>(2);
  const [showResiduals, setShowResiduals] = useState<boolean>(true);
  const [showOverlayCompare, setShowOverlayCompare] = useState<boolean>(isPoly);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [animVersion, setAnimVersion] = useState<number>(0);

  const primaryPathRef = useRef<SVGPathElement | null>(null);
  const overlayPathRef = useRef<SVGPathElement | null>(null);
  const residualsRef = useRef<SVGGElement | null>(null);

  const linearRes = useMemo(() => solveLinearRegression(LATENCY_DATASET), []);
  const polyRes = useMemo(
    () => solvePolynomialRegression(LATENCY_DATASET, polyDegree),
    [polyDegree]
  );

  const width = 820;
  const height = 430;
  const margin = { top: 28, right: 42, bottom: 52, left: 66 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const xScale = useMemo(
    () => scaleLinear().domain([0, 10.6]).range([0, innerW]),
    [innerW]
  );
  const yScale = useMemo(
    () => scaleLinear().domain([0, 210]).range([innerH, 0]),
    [innerH]
  );

  const primaryCurveD = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let x = 0; x <= 10.3; x += 0.1) {
      const y = isPoly
        ? evalPolynomial(polyRes.coefficients, x)
        : linearRes.a0 + linearRes.a1 * x;
      pts.push([xScale(x), yScale(y)]);
    }
    return line<[number, number]>()(pts) ?? '';
  }, [isPoly, polyRes, linearRes, xScale, yScale]);

  const overlayCurveD = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let x = 0; x <= 10.3; x += 0.1) {
      const y = isPoly
        ? linearRes.a0 + linearRes.a1 * x
        : evalPolynomial(polyRes.coefficients, x);
      pts.push([xScale(x), yScale(y)]);
    }
    return line<[number, number]>()(pts) ?? '';
  }, [isPoly, polyRes, linearRes, xScale, yScale]);

  useEffect(() => {
    const isStatic = new URLSearchParams(window.location.search).get('static') === '1';
    if (isStatic) return;
    const pathEl = primaryPathRef.current;
    if (pathEl) {
      const len = pathEl.getTotalLength();
      gsap.fromTo(
        pathEl,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 1.15, ease: 'power3.out' }
      );
    }
    if (overlayPathRef.current && showOverlayCompare) {
      const oLen = overlayPathRef.current.getTotalLength();
      gsap.fromTo(
        overlayPathRef.current,
        { strokeDasharray: `6 5`, opacity: 0 },
        { opacity: 0.75, duration: 0.8, delay: 0.25, ease: 'power2.out' }
      );
      void oLen;
    }
    if (residualsRef.current && showResiduals) {
      gsap.fromTo(
        residualsRef.current.querySelectorAll('line'),
        { opacity: 0, scaleY: 0 },
        { opacity: 1, scaleY: 1, stagger: 0.06, duration: 0.45, delay: 0.35, ease: 'power2.out' }
      );
    }
  }, [primaryCurveD, showOverlayCompare, showResiduals, animVersion]);

  const activeRows = isPoly ? polyRes.rows : linearRes.rows;
  const activeR2 = isPoly ? polyRes.r2 : linearRes.r2;
  const activeSyx = isPoly ? polyRes.syx : linearRes.syx;
  const activeY10 = isPoly ? polyRes.yAt10 : linearRes.yAt10;
  const activeSlaX = isPoly ? polyRes.xAtSla150 : linearRes.xAtSla150;
  const primaryColor = isPoly ? '#7A2E8A' : '#5B1F69';

  const xTicks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const yTicks = [0, 40, 80, 120, 150, 180, 210];

  const hoveredRow = hoveredIdx !== null ? activeRows[hoveredIdx] : null;

  return (
    <div className="space-y-4">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          {isPoly && (
            <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
              <span className="px-2 text-xs font-semibold text-slate-600">Grado m:</span>
              {[2, 3].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setPolyDegree(deg)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                    polyDegree === deg
                      ? 'bg-[#5B1F69] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Grado {deg}
                </button>
              ))}
            </div>
          )}

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <input
              type="checkbox"
              checked={showResiduals}
              onChange={(e) => setShowResiduals(e.target.checked)}
              className="accent-[#5B1F69]"
            />
            Mostrar Residuos (yᵢ − ŷᵢ)
          </label>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <input
              type="checkbox"
              checked={showOverlayCompare}
              onChange={(e) => setShowOverlayCompare(e.target.checked)}
              className="accent-[#5B1F69]"
            />
            {isPoly ? 'Superponer Recta Lineal' : 'Superponer Curva Polinomial'}
          </label>
        </div>

        <button
          type="button"
          onClick={() => setAnimVersion((v) => v + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
        >
          <Play className="h-3.5 w-3.5" />
          Reproducir Trazado
        </button>
      </div>

      {/* Main Chart + Live Metric Strip */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-9 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Latencia Promedio (ms) vs. Usuarios Concurrentes (cientos)
              </h4>
              <p className="text-xs text-slate-500">
                Pasa el cursor sobre cualquier medición experimental para inspeccionar su residuo y error relativo.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
                Datos reales (n=8)
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: primaryColor }}>
                <span className="h-0.5 w-4 rounded" style={{ backgroundColor: primaryColor }} />
                {isPoly ? `Polinomio m=${polyDegree}` : 'Recta Mín. Cuadrados'}
              </span>
            </div>
          </div>

          <div className="relative">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full select-none">
              <defs>
                <clipPath id="reg-plot-clip">
                  <rect x={0} y={0} width={innerW} height={innerH} />
                </clipPath>
              </defs>

              <g transform={`translate(${margin.left},${margin.top})`}>
                {/* Gridlines */}
                {yTicks.map((yt) => (
                  <g key={`yg-${yt}`}>
                    <line
                      x1={0}
                      x2={innerW}
                      y1={yScale(yt)}
                      y2={yScale(yt)}
                      stroke={yt === 150 ? '#DC2626' : '#E2E8F0'}
                      strokeDasharray={yt === 150 ? '5 4' : undefined}
                      strokeWidth={yt === 150 ? 1.5 : 1}
                    />
                    <text
                      x={-10}
                      y={yScale(yt)}
                      dy="0.32em"
                      textAnchor="end"
                      className={`font-mono text-[11px] ${
                        yt === 150 ? 'fill-red-600 font-bold' : 'fill-slate-500'
                      }`}
                    >
                      {yt}
                    </text>
                  </g>
                ))}

                {xTicks.map((xt) => (
                  <g key={`xg-${xt}`}>
                    <line
                      x1={xScale(xt)}
                      x2={xScale(xt)}
                      y1={0}
                      y2={innerH}
                      stroke="#F1F5F9"
                      strokeWidth={1}
                    />
                    <text
                      x={xScale(xt)}
                      y={innerH + 18}
                      textAnchor="middle"
                      className="fill-slate-500 font-mono text-[11px]"
                    >
                      {xt}
                    </text>
                  </g>
                ))}

                {/* SLA Label */}
                <g transform={`translate(8, ${yScale(150) - 8})`}>
                  <rect width={166} height={20} rx={4} fill="#FEF2F2" stroke="#FECACA" />
                  <text x={8} y={13.5} className="fill-red-700 font-mono text-[10.5px] font-semibold">
                    Umbral Crítico SLA = 150 ms
                  </text>
                </g>

                {/* Extrapolation Zone Shade x > 8 */}
                <rect
                  x={xScale(8)}
                  y={0}
                  width={innerW - xScale(8)}
                  height={innerH}
                  fill="#F8FAFC"
                  opacity={0.85}
                />
                <line
                  x1={xScale(8)}
                  x2={xScale(8)}
                  y1={0}
                  y2={innerH}
                  stroke="#CBD5E1"
                  strokeDasharray="4 4"
                />
                <text
                  x={xScale(8.15)}
                  y={16}
                  className="fill-slate-400 text-[10.5px] font-semibold tracking-wide uppercase"
                >
                  Zona de Extrapolación
                </text>

                {/* Axes Borders */}
                <line x1={0} x2={innerW} y1={innerH} y2={innerH} stroke="#94A3B8" strokeWidth={1.2} />
                <line x1={0} x2={0} y1={0} y2={innerH} stroke="#94A3B8" strokeWidth={1.2} />

                {/* Axis Titles */}
                <text
                  x={innerW / 2}
                  y={innerH + 40}
                  textAnchor="middle"
                  className="fill-slate-700 text-xs font-semibold"
                >
                  Carga Concurrente x (cientos de usuarios simultáneos)
                </text>
                <text
                  transform={`translate(-48, ${innerH / 2}) rotate(-90)`}
                  textAnchor="middle"
                  className="fill-slate-700 text-xs font-semibold"
                >
                  Latencia Promedio y (ms)
                </text>

                {/* Clipped Curves & Residuals */}
                <g clipPath="url(#reg-plot-clip)">
                  {showOverlayCompare && (
                    <path
                      ref={overlayPathRef}
                      d={overlayCurveD}
                      fill="none"
                      stroke="#64748B"
                      strokeWidth={2}
                      strokeDasharray="6 5"
                    />
                  )}

                  {showResiduals && (
                    <g ref={residualsRef}>
                      {activeRows.map((row) => (
                        <line
                          key={`res-${row.index}`}
                          x1={xScale(row.x)}
                          x2={xScale(row.x)}
                          y1={yScale(row.y)}
                          y2={yScale(row.yEst)}
                          stroke="#EF4444"
                          strokeWidth={2}
                          strokeDasharray="3 2"
                        />
                      ))}
                    </g>
                  )}

                  <path
                    ref={primaryPathRef}
                    d={primaryCurveD}
                    fill="none"
                    stroke={primaryColor}
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                </g>

                {/* Prediction Marker at x = 10 */}
                <g transform={`translate(${xScale(10)}, ${yScale(activeY10)})`}>
                  <circle r={9} fill={primaryColor} opacity={0.16} />
                  <circle r={4.5} fill={primaryColor} stroke="#FFFFFF" strokeWidth={1.5} />
                  <g transform="translate(-114, 12)">
                    <rect width={108} height={24} rx={6} fill="#0F172A" />
                    <text x={8} y={15.5} className="fill-white font-mono text-[10.5px] font-semibold">
                      x=10: {activeY10.toFixed(1)} ms
                    </text>
                  </g>
                </g>

                {/* Experimental Data Points */}
                {activeRows.map((row, idx) => {
                  const isHov = hoveredIdx === idx;
                  return (
                    <g
                      key={`pt-${row.index}`}
                      transform={`translate(${xScale(row.x)}, ${yScale(row.y)})`}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                    >
                      <circle r={14} fill="transparent" />
                      <circle
                        r={isHov ? 7 : 5}
                        fill={isHov ? primaryColor : '#0F172A'}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                      />
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Hover Floating Tooltip */}
            {hoveredRow && (
              <div className="pointer-events-none absolute top-3 right-3 rounded-xl border border-slate-200 bg-slate-900/95 px-3.5 py-2.5 text-xs text-white shadow-lg">
                <div className="mb-1 font-bold text-purple-200">
                  Muestra #{hoveredRow.index} · {hoveredRow.x * 100} usuarios (x={hoveredRow.x})
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 font-mono text-[11px]">
                  <span className="text-slate-400">y real:</span>
                  <span>{hoveredRow.y.toFixed(2)} ms</span>
                  <span className="text-slate-400">ŷ modelo:</span>
                  <span>{hoveredRow.yEst.toFixed(4)} ms</span>
                  <span className="text-slate-400">Error Abs (Ea):</span>
                  <span className="text-amber-300">{hoveredRow.errAbs.toFixed(4)} ms</span>
                  <span className="text-slate-400">Error Rel (Er):</span>
                  <span className="text-rose-300">{hoveredRow.errRelPct.toFixed(2)}%</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right KPI Inspector Column */}
        <div className="col-span-3 flex flex-col justify-between space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Bondad de Ajuste
            </div>
            <div className="mt-2 space-y-3">
              <div>
                <div className="text-xs text-slate-500">Coef. Determinación R²</div>
                <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {activeR2.toFixed(6)}
                </div>
              </div>
              <div className="border-t border-slate-100 pt-2">
                <div className="text-xs text-slate-500">Error Estándar Sy/x</div>
                <div className="font-mono text-xl font-bold text-[#5B1F69] tabular-nums">
                  {activeSyx.toFixed(4)} ms
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Predicciones del Problema
            </div>
            <div className="mt-2.5 space-y-3">
              <div>
                <div className="text-xs text-slate-500">Latencia en x = 10 (1,000 usr)</div>
                <div
                  className={`font-mono text-xl font-bold tabular-nums ${
                    activeY10 > 150 ? 'text-red-600' : 'text-amber-600'
                  }`}
                >
                  {activeY10.toFixed(2)} ms
                </div>
                <div className="text-[11px] text-slate-500">
                  {activeY10 > 150
                    ? 'Supera el SLA de 150 ms (alerta real)'
                    : 'Falsa sensación de cumplimiento SLA'}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-2">
                <div className="text-xs text-slate-500">Límite SLA (150 ms)</div>
                <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {activeSlaX ? `${Math.round(activeSlaX * 100)} usuarios` : 'N/A'}
                </div>
                {activeSlaX && (
                  <div className="font-mono text-[11px] text-slate-500">
                    x = {activeSlaX.toFixed(4)}
                  </div>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setHoveredIdx(null);
              if (isPoly) setPolyDegree(2);
              setShowResiduals(true);
              setAnimVersion((v) => v + 1);
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restablecer Gráfica
          </button>
        </div>
      </div>
    </div>
  );
}
