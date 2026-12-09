import type { MethodId } from '../types/methods';

export interface MemberInfo {
  name: string;
  id: string;
  focusRole: string;
}

export const PROJECT_META = {
  country: 'República de Panamá',
  university: 'Universidad Tecnológica de Panamá',
  faculty: 'Facultad de Ingeniería en Sistemas Computacionales',
  career: 'Licenciatura en Ingeniería en Sistemas y Computación',
  course: 'Métodos Numéricos',
  projectLabel: 'Proyecto Final — Exposición y Demostración Computacional',
  title: 'Aproximación Funcional y Solución Numérica de Ecuaciones Diferenciales',
  subtitle:
    'Implementación en C++17, análisis riguroso de errores y modelado interactivo aplicado a Ingeniería en Sistemas y Computación.',
  group: '7IL121',
  professor: 'Mariluz Centella',
  date: '09/12/2026',
  members: [
    {
      name: 'Nicole Cáceres',
      id: '8-1041-1635',
      focusRole: 'Aproximación Funcional · Mínimos Cuadrados',
    },
    {
      name: 'Miguel Oliver',
      id: '8-1050-1381',
      focusRole: 'Regresión Polinomial · Análisis Matricial',
    },
    {
      name: 'Juan Rodríguez',
      id: '6-728-1695',
      focusRole: 'Ecuaciones Diferenciales · Euler y Runge-Kutta',
    },
  ] as MemberInfo[],
};

export interface MethodNavMeta {
  id: MethodId;
  block: 'Bloque I · Aproximación Funcional' | 'Bloque II · Ecuaciones Diferenciales';
  shortTitle: string;
  fullTitle: string;
  accentHex: string;
  badgeText: string;
  cppFile: string;
}

export const METHODS_NAV: MethodNavMeta[] = [
  {
    id: 'minimos-cuadrados',
    block: 'Bloque I · Aproximación Funcional',
    shortTitle: 'Mínimos Cuadrados',
    fullTitle: 'Regresión Lineal por Mínimos Cuadrados',
    accentHex: '#5B1F69',
    badgeText: 'Método 01',
    cppFile: '01_minimos_cuadrados.cpp',
  },
  {
    id: 'regresion-polinomial',
    block: 'Bloque I · Aproximación Funcional',
    shortTitle: 'Regresión Polinomial',
    fullTitle: 'Regresión Polinomial por Mínimos Cuadrados',
    accentHex: '#7A2E8A',
    badgeText: 'Método 02',
    cppFile: '02_regresion_polinomial.cpp',
  },
  {
    id: 'metodo-euler',
    block: 'Bloque II · Ecuaciones Diferenciales',
    shortTitle: 'Método de Euler',
    fullTitle: 'Método de Euler para Ecuaciones Diferenciales',
    accentHex: '#00722E',
    badgeText: 'Método 03',
    cppFile: '03_metodo_euler.cpp',
  },
  {
    id: 'runge-kutta',
    block: 'Bloque II · Ecuaciones Diferenciales',
    shortTitle: 'Runge-Kutta (RK4)',
    fullTitle: 'Método de Runge-Kutta de 4.º Orden',
    accentHex: '#058C3B',
    badgeText: 'Método 04',
    cppFile: '04_runge_kutta_rk4.cpp',
  },
];

export const CONCLUSIONS = [
  {
    title: 'Pertinencia del grado polinomial en sistemas reales',
    body: 'En sistemas computacionales bajo concurrencia creciente, la contención de hilos y bloqueos en bases de datos introduce curvatura no lineal. La regresión lineal arroja un intercepto negativo sin sentido físico (-3.07 ms) y subestima la saturación, mientras que la regresión polinomial cuadrática reduce el error estándar de 8.3182 ms a 0.2425 ms (R² = 0.999971) y predice con fidelidad la violación del SLA.',
  },
  {
    title: 'Balance precisión vs. costo en integradores de EDOs',
    body: 'Con el mismo paso h = 1.0 min sobre la dinámica térmica del servidor, el método de Euler acumula hasta 3.97% de error relativo y dispara una falsa alerta térmica casi un minuto antes. Runge-Kutta de 4.º orden (RK4) evalúa cuatro pendientes ponderadas por intervalo y mantiene el error relativo por debajo de 0.0012%, logrando coincidencia milimétrica con la solución analítica.',
  },
  {
    title: 'Implementación determinística en C++17',
    body: 'Representar los cuatro algoritmos en C++17 permitió verificar la complejidad temporal O(n) en ajuste lineal y Euler frente a O(m³) en eliminación gaussiana y cuatro evaluaciones por paso en RK4, consolidando criterios de ingeniería para elegir algoritmos según restricciones de tiempo real y precisión.',
  },
];

export const BIBLIOGRAPHY = [
  {
    authors: 'Chapra, S. C., & Canale, R. P.',
    year: '2021',
    title: 'Métodos numéricos para ingenieros (8.ª ed.)',
    publisher: 'McGraw-Hill Education',
    note: 'Capítulos 17 (Regresión por mínimos cuadrados y polinomial) y 25 (Métodos de Runge-Kutta y Euler para EDOs).',
  },
  {
    authors: 'Burden, R. L., Faires, J. D., & Burden, A. M.',
    year: '2017',
    title: 'Análisis Numérico (10.ª ed.)',
    publisher: 'Cengage Learning',
    note: 'Análisis de error de truncamiento local y global en integradores numéricos y estabilidad en sistemas normales.',
  },
  {
    authors: 'Nieves Hurtado, A., & Domínguez Sánchez, F. C.',
    year: '2014',
    title: 'Métodos numéricos aplicados a la ingeniería (4.ª ed.)',
    publisher: 'Grupo Editorial Patria',
    note: 'Aproximación polinomial por mínimos cuadrados y solución numérica de problemas de valor inicial.',
  },
  {
    authors: 'ISO/IEC 14882:2017 & cppreference.com',
    year: '2024',
    title: 'Documentación de referencia estándar de C++17 (<cmath>, <vector>, <iomanip>)',
    publisher: 'Standard C++ Foundation',
    note: 'Base técnica para la implementación compilada con MinGW-W64 g++ 16.1.0.',
  },
];
