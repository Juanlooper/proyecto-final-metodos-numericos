export type MethodId =
  | 'minimos-cuadrados'
  | 'regresion-polinomial'
  | 'metodo-euler'
  | 'runge-kutta';

export type NavSection =
  | 'portada'
  | MethodId
  | 'comparativa';

export type MethodTab = 'teoria' | 'paso-a-paso' | 'grafica' | 'cpp-debugger';

export interface DataPoint {
  x: number;
  y: number;
}

export interface RegressionRow {
  index: number;
  x: number;
  y: number;
  x2: number;
  x3: number;
  x4: number;
  xy: number;
  x2y: number;
  yEst: number;
  stTerm: number;
  srTerm: number;
  errAbs: number;
  errRelPct: number;
}

export interface LinearRegressionResult {
  n: number;
  sumX: number;
  sumY: number;
  sumX2: number;
  sumXY: number;
  xMean: number;
  yMean: number;
  a0: number;
  a1: number;
  st: number;
  sr: number;
  syx: number;
  r2: number;
  r: number;
  rows: RegressionRow[];
  yAt10: number;
  xAtSla150: number;
}

export interface GaussStep {
  label: string;
  matrix: number[][];
  rhs: number[];
}

export interface PolynomialRegressionResult {
  degree: number;
  n: number;
  coefficients: number[]; // [a0, a1, a2, ...]
  normalMatrix: number[][];
  normalRhs: number[];
  gaussSteps: GaussStep[];
  yMean: number;
  st: number;
  sr: number;
  syx: number;
  r2: number;
  rows: RegressionRow[];
  yAt10: number;
  xAtSla150: number | null;
}

export interface OdeRow {
  step: number;
  t: number;
  exact: number;
  approx: number;
  slope: number;
  k1?: number;
  k2?: number;
  k3?: number;
  k4?: number;
  errAbs: number;
  errRelPct: number;
}

export interface OdeResult {
  h: number;
  tStart: number;
  tEnd: number;
  rows: OdeRow[];
  t5: number;
  t10: number;
  exact5: number;
  exact10: number;
  cross75: number | null;
  exactCross75: number;
  maxErrAbs: number;
  maxErrRelPct: number;
}

export interface CppVariableSnapshot {
  name: string;
  type: string;
  value: string;
  changed?: boolean;
}

export interface CppTraceFrame {
  stepIndex: number;
  line: number; // 1-based line in the .cpp file
  phase: string;
  iterationLabel: string;
  explanation: string;
  variables: CppVariableSnapshot[];
  stdoutAdded?: string;
}

export interface CppProgramBundle {
  methodId: MethodId;
  filename: string;
  code: string;
  frames: CppTraceFrame[];
  fullStdout: string;
}
