import { motion } from 'framer-motion';
import { ArrowRight, BookMarked, Code2, Cpu, FileCheck2, LineChart, Users } from 'lucide-react';
import { METHODS_NAV, PROJECT_META } from '../data/projectMeta';
import type { NavSection } from '../types/methods';

interface CoverOverviewViewProps {
  onNavigate: (section: NavSection) => void;
}

export function CoverOverviewView({ onNavigate }: CoverOverviewViewProps) {
  return (
    <div className="space-y-6">
      {/* Official Institutional Cover Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-xs"
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#5B1F69] via-slate-700 to-[#00722E]" />

        <div className="flex items-center justify-between gap-8 border-b border-slate-100 pb-6">
          <img
            src="/logos/utp-logo.png"
            alt="Universidad Tecnológica de Panamá"
            className="h-24 w-24 shrink-0 object-contain"
          />

          <div className="text-center">
            <div className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">
              {PROJECT_META.country}
            </div>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">
              {PROJECT_META.university}
            </h2>
            <p className="text-sm font-semibold text-[#00722E]">{PROJECT_META.faculty}</p>
            <p className="text-xs font-medium text-slate-500">{PROJECT_META.career}</p>
          </div>

          <img
            src="/logos/fisc-logo.png"
            alt="Facultad de Ingeniería en Sistemas Computacionales"
            className="h-24 w-24 shrink-0 object-contain"
          />
        </div>

        {/* Project Title & Context */}
        <div className="mx-auto max-w-4xl py-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#5B1F69]/20 bg-[#5B1F69]/5 px-3.5 py-1 text-xs font-bold tracking-wide text-[#5B1F69] uppercase">
            {PROJECT_META.course} · {PROJECT_META.projectLabel}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
            {PROJECT_META.title}
          </h1>
          <p className="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
            {PROJECT_META.subtitle}
          </p>
        </div>

        {/* Team, Group, Professor & Date Strip */}
        <div className="grid grid-cols-12 gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="col-span-7 border-r border-slate-200 pr-4">
            <div className="mb-2.5 flex items-center gap-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              <Users className="h-3.5 w-3.5 text-[#5B1F69]" />
              Integrantes del Grupo de Laboratorio
            </div>
            <div className="grid grid-cols-3 gap-3">
              {PROJECT_META.members.map((member) => (
                <div
                  key={member.id}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-2xs"
                >
                  <div className="text-xs font-bold text-slate-900">{member.name}</div>
                  <div className="font-mono text-[11px] font-medium text-[#5B1F69]">
                    {member.id}
                  </div>
                  <div className="mt-1 text-[10.5px] leading-snug text-slate-500">
                    {member.focusRole}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-5 grid grid-cols-3 gap-3 pl-2">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[10.5px] font-bold tracking-wider text-slate-400 uppercase">
                Grupo
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-slate-900">
                {PROJECT_META.group}
              </div>
            </div>
            <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[10.5px] font-bold tracking-wider text-slate-400 uppercase">
                Profesora
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">
                {PROJECT_META.professor}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                Fecha: {PROJECT_META.date}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Introduction & Objectives */}
      <section className="grid grid-cols-12 gap-5">
        <div className="col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="text-[11px] font-bold tracking-wider text-[#5B1F69] uppercase">
            Introducción al Trabajo Final
          </div>
          <h3 className="mt-1 text-lg font-bold text-slate-900">
            Del modelo matemático a la verificación computacional en C++17
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            En Ingeniería en Sistemas Computacionales, muchas decisiones de infraestructura —como
            dimensionar la capacidad de un clúster de microservicios o prevenir el estrangulamiento
            térmico de servidores— dependen de datos discretos y ecuaciones diferenciales sin solución
            trivial inmediata. Este proyecto desarrolla e implementa en <strong>C++17</strong> cuatro
            métodos numéricos esenciales, verificando paso a paso su comportamiento, cuantificando el{' '}
            <strong>error absoluto</strong> y <strong>error relativo porcentual</strong>, y respondiendo
            preguntas concretas de ingeniería.
          </p>
        </div>

        <div className="col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="text-[11px] font-bold tracking-wider text-[#00722E] uppercase">
            Cobertura de la Rúbrica
          </div>
          <ul className="mt-3 space-y-2.5 text-xs text-slate-700">
            <li className="flex items-start gap-2.5">
              <BookMarked className="mt-0.5 h-4 w-4 shrink-0 text-[#5B1F69]" />
              <span>Fundamentos teóricos, deducciones en LaTeX y criterios de error formal.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5B1F69]" />
              <span>Dos casos reales de Ingeniería en Sistemas con tablas paso a paso y respuestas.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <LineChart className="mt-0.5 h-4 w-4 shrink-0 text-[#00722E]" />
              <span>Gráficas interactivas vectoriales con inspección de residuos y pendientes k₁..k₄.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00722E]" />
              <span>Debugger C++17 línea por línea con memoria en vivo y compilación real con g++.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Interactive 4-Method Roadmap */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Explorar los 4 Métodos Numéricos
            </h3>
            <p className="text-xs text-slate-500">
              Selecciona cualquier módulo para iniciar su exposición paso a paso, gráfica o depuración en C++.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('comparativa')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Cpu className="h-3.5 w-3.5" />
            Ir a Comparativa Global
          </button>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {METHODS_NAV.map((m, idx) => (
            <motion.button
              key={m.id}
              type="button"
              onClick={() => onNavigate(m.id)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.06 }}
              whileHover={{ y: -3 }}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold text-white"
                    style={{ backgroundColor: m.accentHex }}
                  >
                    {m.badgeText}
                  </span>
                  <span className="font-mono text-[10.5px] text-slate-400">{m.cppFile}</span>
                </div>
                <div className="mt-3 text-[11px] font-semibold text-slate-400">{m.block}</div>
                <h4 className="mt-1 text-sm font-bold text-slate-900 group-hover:text-[#5B1F69]">
                  {m.fullTitle}
                </h4>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-600 group-hover:text-slate-900">
                <span>Abrir módulo</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  );
}
