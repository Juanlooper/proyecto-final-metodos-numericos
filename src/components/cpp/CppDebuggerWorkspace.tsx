import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Terminal as TerminalIcon,
  Zap,
} from 'lucide-react';
import { buildCppProgramBundle } from '../../engine/cppTraceEngine';
import type { MethodId } from '../../types/methods';

interface CppDebuggerWorkspaceProps {
  methodId: MethodId;
  accentHex: string;
}

const CPP_KEYWORDS = new Set([
  'include',
  'using',
  'namespace',
  'int',
  'double',
  'void',
  'return',
  'for',
  'if',
  'vector',
  'cout',
  'cin',
  'fixed',
  'setprecision',
  'setw',
  'static_cast',
  'swap',
  'fabs',
  'pow',
  'sqrt',
  'exp',
  'log',
  'std',
]);

function renderHighlightedLine(line: string) {
  const commentIdx = line.indexOf('//');
  const trimmed = line.trim();
  if (trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.startsWith('*/')) {
    return <span className="text-slate-400 italic">{line}</span>;
  }

  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  // Tokenize strings, preprocessor, numbers, identifiers
  const tokens = codePart.split(/("[^"]*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b|#include)/g);

  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok) return null;
        if (tok === '#include') {
          return (
            <span key={i} className="text-pink-400">
              {tok}
            </span>
          );
        }
        if (tok.startsWith('"') && tok.endsWith('"')) {
          return (
            <span key={i} className="text-emerald-300">
              {tok}
            </span>
          );
        }
        if (/^\d+(?:\.\d+)?$/.test(tok)) {
          return (
            <span key={i} className="text-amber-300">
              {tok}
            </span>
          );
        }
        if (CPP_KEYWORDS.has(tok)) {
          return (
            <span key={i} className="font-medium text-sky-300">
              {tok}
            </span>
          );
        }
        return (
          <span key={i} className="text-slate-100">
            {tok}
          </span>
        );
      })}
      {commentPart && <span className="text-slate-400 italic">{commentPart}</span>}
    </>
  );
}

interface NativeGppResult {
  status: 'idle' | 'running' | 'success' | 'error';
  command?: string;
  compileMs?: number;
  runMs?: number;
  stdout?: string;
  error?: string;
}

export function CppDebuggerWorkspace({ methodId, accentHex }: CppDebuggerWorkspaceProps) {
  const bundle = useMemo(() => buildCppProgramBundle(methodId), [methodId]);
  const lines = useMemo(() => bundle.code.split('\n'), [bundle.code]);

  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(900);
  const [copied, setCopied] = useState<boolean>(false);
  const [terminalTab, setTerminalTab] = useState<'trace' | 'native'>('trace');
  const [nativeResult, setNativeResult] = useState<NativeGppResult>({ status: 'idle' });

  const codeContainerRef = useRef<HTMLDivElement | null>(null);
  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  // Reset debugger when switching method
  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
    setTerminalTab('trace');
    setNativeResult({ status: 'idle' });
  }, [methodId]);

  const activeFrame = bundle.frames[stepIdx] ?? bundle.frames[0];

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= bundle.frames.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(bundle.frames.length - 1, prev + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, speedMs, bundle.frames.length]);

  // Smooth scroll active code line into view inside editor container
  useEffect(() => {
    const container = codeContainerRef.current;
    if (!container || !activeFrame) return;
    const targetEl = container.querySelector(`[data-cpp-line="${activeFrame.line}"]`) as HTMLElement | null;
    if (targetEl) {
      const elTop = targetEl.offsetTop;
      const elHeight = targetEl.offsetHeight;
      const viewTop = container.scrollTop;
      const viewBottom = viewTop + container.clientHeight;
      if (elTop < viewTop + 40 || elTop + elHeight > viewBottom - 40) {
        container.scrollTo({ top: Math.max(0, elTop - container.clientHeight / 2 + 20), behavior: 'smooth' });
      }
    }
  }, [activeFrame]);

  // Progressive stdout up to current step
  const tracedStdout = useMemo(() => {
    return bundle.frames
      .slice(0, stepIdx + 1)
      .map((f) => f.stdoutAdded ?? '')
      .join('');
  }, [bundle.frames, stepIdx]);

  useEffect(() => {
    if (terminalTab === 'trace' && terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [tracedStdout, terminalTab]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(bundle.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleNextIteration = () => {
    setIsPlaying(false);
    const currentLabel = activeFrame.iterationLabel;
    for (let i = stepIdx + 1; i < bundle.frames.length; i++) {
      if (bundle.frames[i].iterationLabel !== currentLabel) {
        setStepIdx(i);
        return;
      }
    }
    setStepIdx(bundle.frames.length - 1);
  };

  const handleRunNativeGpp = async () => {
    setIsPlaying(false);
    setTerminalTab('native');
    setNativeResult({ status: 'running' });

    try {
      const response = await fetch('/api/run-cpp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ methodId }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'No se pudo ejecutar g++ en el servidor local.');
      }

      setNativeResult({
        status: 'success',
        command: data.command,
        compileMs: data.compileMs,
        runMs: data.runMs,
        stdout: data.stdout,
      });
    } catch (err) {
      setNativeResult({
        status: 'error',
        error:
          err instanceof Error
            ? err.message
            : 'Servidor local g++ no disponible (modo estático). Usa la traza sincronizada o inicia con npm run dev.',
        stdout: bundle.fullStdout,
      });
    }
  };

  const tracedLinesSet = useMemo(() => {
    return new Set(bundle.frames.map((f) => f.line));
  }, [bundle.frames]);

  return (
    <div className="space-y-4">
      {/* Top Debugger Control Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((s) => Math.max(0, s - 1));
            }}
            disabled={stepIdx === 0}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Línea Anterior
          </button>

          <button
            type="button"
            onClick={() => {
              if (stepIdx >= bundle.frames.length - 1) setStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-opacity hover:opacity-90"
            style={{ backgroundColor: accentHex }}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pausar' : stepIdx >= bundle.frames.length - 1 ? 'Repetir Traza' : 'Auto-Play'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((s) => Math.min(bundle.frames.length - 1, s + 1));
            }}
            disabled={stepIdx >= bundle.frames.length - 1}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
          >
            Siguiente Línea
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleNextIteration}
            disabled={stepIdx >= bundle.frames.length - 1}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
          >
            <FastForward className="h-3.5 w-3.5" />
            Siguiente Iteración
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
              setTerminalTab('trace');
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            title="Reiniciar ejecución"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 text-[11px] font-semibold text-slate-600">
            <span className="px-1.5">Velocidad:</span>
            {[
              { label: '0.5x', ms: 1450 },
              { label: '1x', ms: 900 },
              { label: '2x', ms: 420 },
            ].map((sp) => (
              <button
                key={sp.label}
                type="button"
                onClick={() => setSpeedMs(sp.ms)}
                className={`rounded-lg px-2 py-0.5 transition-colors ${
                  speedMs === sp.ms ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRunNativeGpp}
            disabled={nativeResult.status === 'running'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
          >
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            {nativeResult.status === 'running'
              ? 'Compilando con g++...'
              : 'Compilar y Ejecutar con g++ Real'}
          </button>
        </div>
      </div>

      {/* Main Split IDE Grid */}
      <div className="grid grid-cols-12 gap-4">
        {/* Left: Dark C++17 Source Editor */}
        <div className="col-span-7 flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120] shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-800 bg-[#0F172A] px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="font-mono text-xs font-semibold text-slate-200">
                cpp/{bundle.filename}
              </span>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                C++17
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] text-slate-400">
                Paso {stepIdx + 1} / {bundle.frames.length}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-700"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
            </div>
          </div>

          <div
            ref={codeContainerRef}
            className="relative h-[560px] overflow-x-auto overflow-y-auto py-3 font-mono text-[12.5px] leading-6"
          >
            {lines.map((lineText, idx) => {
              const lineNumber = idx + 1;
              const isCurrent = activeFrame.line === lineNumber;
              const isClickable = tracedLinesSet.has(lineNumber);

              return (
                <div
                  key={lineNumber}
                  data-cpp-line={lineNumber}
                  onClick={() => {
                    if (!isClickable) return;
                    const found = bundle.frames.findIndex((f) => f.line === lineNumber);
                    if (found >= 0) {
                      setIsPlaying(false);
                      setStepIdx(found);
                    }
                  }}
                  className={`flex items-start px-3 transition-colors ${
                    isCurrent
                      ? 'bg-amber-400/15 ring-1 ring-inset ring-amber-400/35'
                      : isClickable
                      ? 'cursor-pointer hover:bg-slate-800/60'
                      : 'opacity-85'
                  }`}
                >
                  <span className="mr-2 flex w-5 shrink-0 items-center justify-center pt-1">
                    {isCurrent ? (
                      <span className="inline-block h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                    ) : isClickable ? (
                      <span className="inline-block h-1 w-1 rounded-full bg-slate-600" />
                    ) : null}
                  </span>
                  <span
                    className={`mr-4 w-7 shrink-0 text-right select-none ${
                      isCurrent ? 'font-bold text-amber-300' : 'text-slate-600'
                    }`}
                  >
                    {lineNumber}
                  </span>
                  <pre className="whitespace-pre font-mono">{renderHighlightedLine(lineText)}</pre>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Line Explanation + Variable Inspector + Terminal */}
        <div className="col-span-5 flex flex-col gap-3">
          {/* Contextual Line Explanation */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: accentHex }}
              >
                Línea {activeFrame.line} · {activeFrame.phase}
              </span>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                {activeFrame.iterationLabel}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={activeFrame.stepIndex}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="mt-2.5 text-[13px] leading-relaxed text-slate-700"
              >
                {activeFrame.explanation}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Live C++ Variables Inspector */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Memoria y Variables en Ejecución
              </h4>
              <span className="text-[11px] text-slate-400">Actualización en vivo</span>
            </div>

            <div className="max-h-[175px] overflow-y-auto rounded-xl border border-slate-100">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[10.5px] font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-3 py-1.5">Variable</th>
                    <th className="px-3 py-1.5">Tipo</th>
                    <th className="px-3 py-1.5 text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {activeFrame.variables.map((v) => (
                    <tr
                      key={v.name}
                      className={v.changed ? 'bg-amber-50/90 transition-colors' : 'bg-white'}
                    >
                      <td className="px-3 py-1.5 font-semibold text-slate-900">
                        {v.name}
                        {v.changed && (
                          <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-amber-500" />
                        )}
                      </td>
                      <td className="px-3 py-1.5 text-[11px] text-slate-400">{v.type}</td>
                      <td
                        className={`px-3 py-1.5 text-right tabular-nums ${
                          v.changed ? 'font-bold text-amber-800' : 'text-slate-700'
                        }`}
                      >
                        {v.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Integrated Terminal Panel */}
          <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#0A0F1C] text-slate-200 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#111827] px-3 py-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <TerminalIcon className="h-3.5 w-3.5 text-emerald-400" />
                <span>Terminal C++</span>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setTerminalTab('trace')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    terminalTab === 'trace'
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Salida Paso a Paso
                </button>
                <button
                  type="button"
                  onClick={() => setTerminalTab('native')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    terminalTab === 'native'
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  g++ Nativo
                </button>
              </div>
            </div>

            <div className="h-[235px] overflow-y-auto p-3 font-mono text-[11.5px] leading-relaxed">
              {terminalTab === 'trace' ? (
                <div>
                  <div className="mb-2 text-emerald-400">
                    $ g++ -std=c++17 cpp/{bundle.filename} -o metodo &amp;&amp; ./metodo
                  </div>
                  {tracedStdout ? (
                    <pre className="whitespace-pre text-slate-200">{tracedStdout}</pre>
                  ) : (
                    <div className="text-slate-500 italic">
                      Presiona &ldquo;Auto-Play&rdquo; o &ldquo;Siguiente Línea&rdquo; para observar la salida std::cout generada paso a paso...
                    </div>
                  )}
                  <div ref={terminalEndRef} />
                </div>
              ) : (
                <div>
                  {nativeResult.status === 'idle' && (
                    <div className="text-slate-400">
                      Haz clic en{' '}
                      <span className="font-semibold text-amber-300">
                        Compilar y Ejecutar con g++ Real
                      </span>{' '}
                      para invocar el compilador MinGW-W64 g++ del equipo y ejecutar el binario nativo.
                    </div>
                  )}
                  {nativeResult.status === 'running' && (
                    <div className="text-amber-300">
                      Compilando cpp/{bundle.filename} con g++ -std=c++17 -O2...
                    </div>
                  )}
                  {nativeResult.status === 'success' && (
                    <div>
                      <div className="mb-1 text-emerald-400">$ {nativeResult.command}</div>
                      <div className="mb-2 text-[10.5px] text-slate-400">
                        [Compilación: {nativeResult.compileMs} ms · Ejecución nativa: {nativeResult.runMs} ms · Exit code: 0]
                      </div>
                      <pre className="whitespace-pre text-slate-100">{nativeResult.stdout}</pre>
                    </div>
                  )}
                  {nativeResult.status === 'error' && (
                    <div>
                      <div className="mb-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                        Modo navegador estático ({nativeResult.error}). Mostrando salida verificada de referencia:
                      </div>
                      <pre className="whitespace-pre text-slate-200">{nativeResult.stdout}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
