import type {
  DataPoint,
  GaussStep,
  LinearRegressionResult,
  PolynomialRegressionResult,
  RegressionRow,
} from '../types/methods';

export const LATENCY_DATASET: DataPoint[] = [
  { x: 1, y: 22.8 },
  { x: 2, y: 28.9 },
  { x: 3, y: 37.8 },
  { x: 4, y: 49.6 },
  { x: 5, y: 64.5 },
  { x: 6, y: 82.6 },
  { x: 7, y: 104.2 },
  { x: 8, y: 129.0 },
];

export function solveLinearRegression(points: DataPoint[] = LATENCY_DATASET): LinearRegressionResult {
  const n = points.length;
  let sumX = 0;
  let sumY = 0;
  let sumX2 = 0;
  let sumXY = 0;

  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
    sumX2 += p.x * p.x;
    sumXY += p.x * p.y;
  }

  const xMean = sumX / n;
  const yMean = sumY / n;
  const a1 = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const a0 = yMean - a1 * xMean;

  let st = 0;
  let sr = 0;
  const rows: RegressionRow[] = points.map((p, idx) => {
    const yEst = a0 + a1 * p.x;
    const errAbs = Math.abs(p.y - yEst);
    const errRelPct = (errAbs / p.y) * 100;
    const stTerm = Math.pow(p.y - yMean, 2);
    const srTerm = Math.pow(p.y - yEst, 2);
    st += stTerm;
    sr += srTerm;

    return {
      index: idx + 1,
      x: p.x,
      y: p.y,
      x2: p.x * p.x,
      x3: Math.pow(p.x, 3),
      x4: Math.pow(p.x, 4),
      xy: p.x * p.y,
      x2y: p.x * p.x * p.y,
      yEst,
      stTerm,
      srTerm,
      errAbs,
      errRelPct,
    };
  });

  const syx = Math.sqrt(sr / (n - 2));
  const r2 = (st - sr) / st;
  const r = Math.sqrt(Math.max(0, r2)) * (a1 >= 0 ? 1 : -1);
  const yAt10 = a0 + a1 * 10;
  const xAtSla150 = (150 - a0) / a1;

  return {
    n,
    sumX,
    sumY,
    sumX2,
    sumXY,
    xMean,
    yMean,
    a0,
    a1,
    st,
    sr,
    syx,
    r2,
    r,
    rows,
    yAt10,
    xAtSla150,
  };
}

export function evalPolynomial(coefficients: number[], x: number): number {
  return coefficients.reduce((acc, c, power) => acc + c * Math.pow(x, power), 0);
}

export function solvePolynomialRegression(
  points: DataPoint[] = LATENCY_DATASET,
  degree = 2
): PolynomialRegressionResult {
  const n = points.length;
  const m = degree + 1;
  const A: number[][] = Array.from({ length: m }, () => Array(m).fill(0));
  const b: number[] = Array(m).fill(0);

  let sumY = 0;
  for (const p of points) {
    sumY += p.y;
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) {
        A[i][j] += Math.pow(p.x, i + j);
      }
      b[i] += Math.pow(p.x, i) * p.y;
    }
  }

  const normalMatrix = A.map((row) => [...row]);
  const normalRhs = [...b];

  const gaussSteps: GaussStep[] = [
    {
      label: 'Matriz normal inicial [A | b]',
      matrix: A.map((row) => [...row]),
      rhs: [...b],
    },
  ];

  // Eliminación gaussiana con pivoteo parcial
  const workA = A.map((row) => [...row]);
  const workB = [...b];

  for (let i = 0; i < m; i++) {
    let pivot = i;
    for (let r = i + 1; r < m; r++) {
      if (Math.abs(workA[r][i]) > Math.abs(workA[pivot][i])) {
        pivot = r;
      }
    }
    if (pivot !== i) {
      [workA[i], workA[pivot]] = [workA[pivot], workA[i]];
      [workB[i], workB[pivot]] = [workB[pivot], workB[i]];
    }

    for (let r = i + 1; r < m; r++) {
      const factor = workA[r][i] / workA[i][i];
      for (let c = i; c < m; c++) {
        workA[r][c] -= factor * workA[i][c];
      }
      workB[r] -= factor * workB[i];
    }

    if (i < m - 1) {
      gaussSteps.push({
        label: `Eliminación bajo pivote columna ${i + 1}`,
        matrix: workA.map((row) => [...row]),
        rhs: [...workB],
      });
    }
  }

  const coefficients = Array(m).fill(0);
  for (let i = m - 1; i >= 0; i--) {
    let sum = workB[i];
    for (let c = i + 1; c < m; c++) {
      sum -= workA[i][c] * coefficients[c];
    }
    coefficients[i] = sum / workA[i][i];
  }

  const yMean = sumY / n;
  let st = 0;
  let sr = 0;

  const rows: RegressionRow[] = points.map((p, idx) => {
    const yEst = evalPolynomial(coefficients, p.x);
    const errAbs = Math.abs(p.y - yEst);
    const errRelPct = (errAbs / p.y) * 100;
    const stTerm = Math.pow(p.y - yMean, 2);
    const srTerm = Math.pow(p.y - yEst, 2);
    st += stTerm;
    sr += srTerm;

    return {
      index: idx + 1,
      x: p.x,
      y: p.y,
      x2: p.x * p.x,
      x3: Math.pow(p.x, 3),
      x4: Math.pow(p.x, 4),
      xy: p.x * p.y,
      x2y: p.x * p.x * p.y,
      yEst,
      stTerm,
      srTerm,
      errAbs,
      errRelPct,
    };
  });

  const syx = Math.sqrt(sr / Math.max(1, n - m));
  const r2 = (st - sr) / st;
  const yAt10 = evalPolynomial(coefficients, 10);

  // Búsqueda numérica precisa de SLA = 150 ms en [1, 15]
  let xAtSla150: number | null = null;
  if (degree === 2) {
    const [a0, a1, a2] = coefficients;
    const disc = a1 * a1 - 4 * a2 * (a0 - 150);
    if (disc >= 0 && Math.abs(a2) > 1e-12) {
      xAtSla150 = (-a1 + Math.sqrt(disc)) / (2 * a2);
    }
  } else {
    let lo = 1;
    let hi = 15;
    if (evalPolynomial(coefficients, lo) < 150 && evalPolynomial(coefficients, hi) >= 150) {
      for (let it = 0; it < 50; it++) {
        const mid = (lo + hi) / 2;
        if (evalPolynomial(coefficients, mid) >= 150) hi = mid;
        else lo = mid;
      }
      xAtSla150 = (lo + hi) / 2;
    }
  }

  return {
    degree,
    n,
    coefficients,
    normalMatrix,
    normalRhs,
    gaussSteps,
    yMean,
    st,
    sr,
    syx,
    r2,
    rows,
    yAt10,
    xAtSla150,
  };
}
