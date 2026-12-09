import cpp01 from '../../cpp/01_minimos_cuadrados.cpp?raw';
import cpp02 from '../../cpp/02_regresion_polinomial.cpp?raw';
import cpp03 from '../../cpp/03_metodo_euler.cpp?raw';
import cpp04 from '../../cpp/04_runge_kutta_rk4.cpp?raw';
import type { CppProgramBundle, CppTraceFrame, CppVariableSnapshot, MethodId } from '../types/methods';
import { LATENCY_DATASET, solveLinearRegression, solvePolynomialRegression } from './regressionSolver';
import { exactCrossTime, solveEuler, solveRK4, thermalDerivative, thermalExact } from './odeSolver';

function padLeft(val: string, width: number): string {
  return val.length >= width ? val : ' '.repeat(width - val.length) + val;
}

function fmt(n: number, dec = 4): string {
  return n.toFixed(dec);
}

function snap(
  entries: Array<{ name: string; type: string; value: string; changed?: boolean }>
): CppVariableSnapshot[] {
  return entries.map((e) => ({ ...e }));
}

function buildLinearTrace(): CppProgramBundle {
  const res = solveLinearRegression(LATENCY_DATASET);
  const frames: CppTraceFrame[] = [];
  let step = 0;

  const push = (
    line: number,
    phase: string,
    iterationLabel: string,
    explanation: string,
    variables: CppVariableSnapshot[],
    stdoutAdded?: string
  ) => {
    frames.push({ stepIndex: step++, line, phase, iterationLabel, explanation, variables, stdoutAdded });
  };

  push(
    15,
    'Inicialización',
    'Setup',
    'Cargamos los vectores experimentales x (cientos de usuarios) y y (latencia medida en ms) obtenidos de las pruebas de estrés.',
    snap([
      { name: 'x', type: 'vector<double>', value: '{1, 2, 3, 4, 5, 6, 7, 8}', changed: true },
      { name: 'y', type: 'vector<double>', value: '{22.8, 28.9, ..., 129.0}', changed: true },
    ])
  );

  push(
    17,
    'Inicialización',
    'Setup',
    `Obtenemos el tamaño muestral n = ${res.n} observaciones usando x.size().`,
    snap([
      { name: 'n', type: 'int', value: `${res.n}`, changed: true },
      { name: 'sumX', type: 'double', value: '0.0000' },
      { name: 'sumY', type: 'double', value: '0.0000' },
    ])
  );

  let sumX = 0;
  let sumY = 0;
  let sumX2 = 0;
  let sumXY = 0;

  push(
    20,
    'Acumulación',
    'Inicio ciclo 1',
    'Inicializamos en 0.0 los 4 acumuladores de las ecuaciones normales: sumX, sumY, sumX2 y sumXY.',
    snap([
      { name: 'n', type: 'int', value: `${res.n}` },
      { name: 'sumX', type: 'double', value: '0.0000', changed: true },
      { name: 'sumY', type: 'double', value: '0.0000', changed: true },
      { name: 'sumX2', type: 'double', value: '0.0000', changed: true },
      { name: 'sumXY', type: 'double', value: '0.0000', changed: true },
    ])
  );

  for (let i = 0; i < res.n; i++) {
    const p = LATENCY_DATASET[i];
    sumX += p.x;
    sumY += p.y;
    sumX2 += p.x * p.x;
    sumXY += p.x * p.y;

    push(
      22,
      'Acumulación',
      `Ciclo sumas · i = ${i} (x=${p.x})`,
      `Iteración i=${i}: sumamos x[${i}]=${p.x} a sumX y y[${i}]=${fmt(p.y, 1)} a sumY.`,
      snap([
        { name: 'i', type: 'int', value: `${i}`, changed: true },
        { name: 'x[i]', type: 'double', value: fmt(p.x, 1) },
        { name: 'y[i]', type: 'double', value: fmt(p.y, 1) },
        { name: 'sumX', type: 'double', value: fmt(sumX), changed: true },
        { name: 'sumY', type: 'double', value: fmt(sumY), changed: true },
        { name: 'sumX2', type: 'double', value: fmt(sumX2) },
        { name: 'sumXY', type: 'double', value: fmt(sumXY) },
      ])
    );

    push(
      24,
      'Acumulación',
      `Ciclo sumas · i = ${i} (x=${p.x})`,
      `Acumulamos el cuadrado x[${i}]² = ${fmt(p.x * p.x, 1)} en sumX2 y el producto cruzado x[${i}]*y[${i}] = ${fmt(p.x * p.y, 2)} en sumXY.`,
      snap([
        { name: 'i', type: 'int', value: `${i}` },
        { name: 'sumX', type: 'double', value: fmt(sumX) },
        { name: 'sumY', type: 'double', value: fmt(sumY) },
        { name: 'sumX2', type: 'double', value: fmt(sumX2), changed: true },
        { name: 'sumXY', type: 'double', value: fmt(sumXY), changed: true },
      ])
    );
  }

  push(
    31,
    'Ecuaciones Normales',
    'Cálculo a1',
    `Calculamos las medias (xProm=${fmt(res.xMean)}, yProm=${fmt(res.yMean)}) y la pendiente a1 = (${res.n}*${fmt(res.sumXY)} - ${fmt(res.sumX)}*${fmt(res.sumY)}) / (${res.n}*${fmt(res.sumX2)} - ${fmt(res.sumX)}²) = ${fmt(res.a1)}.`,
    snap([
      { name: 'xProm', type: 'double', value: fmt(res.xMean), changed: true },
      { name: 'yProm', type: 'double', value: fmt(res.yMean), changed: true },
      { name: 'a1', type: 'double', value: fmt(res.a1), changed: true },
    ])
  );

  push(
    32,
    'Ecuaciones Normales',
    'Cálculo a0',
    `Despejamos el intercepto a0 = yProm - a1 * xProm = ${fmt(res.yMean)} - ${fmt(res.a1)} * ${fmt(res.xMean)} = ${fmt(res.a0)}. Note el valor negativo físicamente irreal por la curvatura.`,
    snap([
      { name: 'xProm', type: 'double', value: fmt(res.xMean) },
      { name: 'yProm', type: 'double', value: fmt(res.yMean) },
      { name: 'a1', type: 'double', value: fmt(res.a1) },
      { name: 'a0', type: 'double', value: fmt(res.a0), changed: true },
    ])
  );

  const headerStdout =
    `=== REGRESION LINEAL POR MINIMOS CUADRADOS ===\n` +
    `Sumatorias: sumX=${fmt(res.sumX)}  sumY=${fmt(res.sumY)}  sumX2=${fmt(res.sumX2)}  sumXY=${fmt(res.sumXY)}\n` +
    `Modelo ajustado: y = ${fmt(res.a0)} + ${fmt(res.a1)} * x\n\n` +
    ` i |   x  |    y_real |   y_est  |  Ea (ms) |  Er (%)\n` +
    `---+------+-----------+----------+----------+---------\n`;

  push(
    38,
    'Salida Estándar',
    'Encabezado',
    'Imprimimos en terminal las sumatorias acumuladas, la ecuación lineal ajustada y el encabezado de la tabla de errores.',
    snap([
      { name: 'a0', type: 'double', value: fmt(res.a0) },
      { name: 'a1', type: 'double', value: fmt(res.a1) },
    ]),
    headerStdout
  );

  let st = 0;
  let sr = 0;
  for (const row of res.rows) {
    st += row.stTerm;
    sr += row.srTerm;

    push(
      47,
      'Evaluación de Errores',
      `Punto i = ${row.index} (x=${row.x})`,
      `Evaluamos yEst = ${fmt(row.yEst)} ms vs y_real = ${fmt(row.y)} ms. Calculamos Ea = |${fmt(row.y)} - ${fmt(row.yEst)}| = ${fmt(row.errAbs)} ms y Er = ${fmt(row.errRelPct, 2)}%.`,
      snap([
        { name: 'i', type: 'int', value: `${row.index - 1}`, changed: true },
        { name: 'yEst', type: 'double', value: fmt(row.yEst), changed: true },
        { name: 'errAbs', type: 'double', value: fmt(row.errAbs), changed: true },
        { name: 'errRel', type: 'double', value: `${fmt(row.errRelPct, 2)}%`, changed: true },
        { name: 'st', type: 'double', value: fmt(st), changed: true },
        { name: 'sr', type: 'double', value: fmt(sr), changed: true },
      ])
    );

    const rowOut =
      `${padLeft(String(row.index), 2)} | ${padLeft(fmt(row.x, 1), 4)} | ${padLeft(fmt(row.y, 4), 9)} | ` +
      `${padLeft(fmt(row.yEst, 4), 8)} | ${padLeft(fmt(row.errAbs, 4), 8)} | ${padLeft(fmt(row.errRelPct, 2), 6)}%\n`;

    push(
      56,
      'Salida Estándar',
      `Fila i = ${row.index}`,
      `Imprimimos en consola la fila ${row.index} con su predicción lineal y errores Ea / Er%.`,
      snap([
        { name: 'i', type: 'int', value: `${row.index - 1}` },
        { name: 'yEst', type: 'double', value: fmt(row.yEst) },
        { name: 'errAbs', type: 'double', value: fmt(row.errAbs) },
        { name: 'errRel', type: 'double', value: `${fmt(row.errRelPct, 2)}%` },
      ]),
      rowOut
    );
  }

  push(
    63,
    'Métricas y Predicción',
    'Evaluación final',
    `Calculamos Sy/x = sqrt(Sr/(n-2)) = ${fmt(res.syx)} ms, R² = ${fmt(res.r2, 6)}, predicción para x=10 (${fmt(res.yAt10)} ms) y cruce SLA 150 ms en x=${fmt(res.xAtSla150)}.`,
    snap([
      { name: 'syx', type: 'double', value: `${fmt(res.syx)} ms`, changed: true },
      { name: 'r2', type: 'double', value: fmt(res.r2, 6), changed: true },
      { name: 'y10', type: 'double', value: `${fmt(res.yAt10)} ms`, changed: true },
      { name: 'xSLA', type: 'double', value: fmt(res.xAtSla150), changed: true },
    ])
  );

  const footerStdout =
    `\nMetricas de error:\n` +
    `  St = ${fmt(res.st)} | Sr = ${fmt(res.sr)}\n` +
    `  Error estandar Sy/x = ${fmt(res.syx)} ms\n` +
    `  Coef. determinacion R^2 = ${fmt(res.r2, 6)}\n\n` +
    `Respuestas al planteamiento:\n` +
    `  Prediccion para x=10 (1000 usuarios): ${fmt(res.yAt10)} ms\n` +
    `  Concurrencia estimada para SLA 150 ms: x = ${fmt(res.xAtSla150)} (${Math.round(res.xAtSla150 * 100)} usuarios)\n`;

  push(
    73,
    'Finalización',
    'return 0',
    'Mostramos el resumen estadístico y las respuestas del problema en terminal. El programa retorna 0 (ejecución exitosa).',
    snap([
      { name: 'syx', type: 'double', value: `${fmt(res.syx)} ms` },
      { name: 'r2', type: 'double', value: fmt(res.r2, 6) },
      { name: 'y10', type: 'double', value: `${fmt(res.yAt10)} ms` },
      { name: 'xSLA', type: 'double', value: fmt(res.xAtSla150) },
    ]),
    footerStdout
  );

  return {
    methodId: 'minimos-cuadrados',
    filename: '01_minimos_cuadrados.cpp',
    code: cpp01,
    frames,
    fullStdout: frames.map((f) => f.stdoutAdded ?? '').join(''),
  };
}

function buildPolynomialTrace(): CppProgramBundle {
  const res = solvePolynomialRegression(LATENCY_DATASET, 2);
  const frames: CppTraceFrame[] = [];
  let step = 0;

  const push = (
    line: number,
    phase: string,
    iterationLabel: string,
    explanation: string,
    variables: CppVariableSnapshot[],
    stdoutAdded?: string
  ) => {
    frames.push({ stepIndex: step++, line, phase, iterationLabel, explanation, variables, stdoutAdded });
  };

  push(
    48,
    'Inicialización',
    'Setup',
    'Definimos los 8 puntos experimentales (x, y), el grado del polinomio (grado = 2) y la dimensión del sistema normal m = grado + 1 = 3.',
    snap([
      { name: 'n', type: 'int', value: `${res.n}`, changed: true },
      { name: 'grado', type: 'int', value: '2', changed: true },
      { name: 'm', type: 'int', value: '3', changed: true },
    ])
  );

  const A = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const b = [0, 0, 0];
  let sumY = 0;

  for (let k = 0; k < res.n; k++) {
    const p = LATENCY_DATASET[k];
    sumY += p.y;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        A[i][j] += Math.pow(p.x, i + j);
      }
      b[i] += Math.pow(p.x, i) * p.y;
    }

    push(
      61,
      'Matriz Normal',
      `Punto k = ${k} (x=${p.x})`,
      `Agregamos las potencias x^0..x^4 del punto (${p.x}, ${fmt(p.y, 1)}) a la matriz simétrica A[3][3] y los momentos x^i * y a b[3].`,
      snap([
        { name: 'k', type: 'int', value: `${k}`, changed: true },
        { name: 'A[0][0..2]', type: 'row', value: `[${fmt(A[0][0], 0)}, ${fmt(A[0][1], 0)}, ${fmt(A[0][2], 0)}]`, changed: true },
        { name: 'A[2][2]', type: 'double', value: fmt(A[2][2], 0), changed: true },
        { name: 'b', type: 'vector<double>', value: `[${fmt(b[0], 1)}, ${fmt(b[1], 1)}, ${fmt(b[2], 1)}]`, changed: true },
      ])
    );
  }

  push(
    66,
    'Eliminación Gaussiana',
    'Llamada resolverGauss()',
    'Invocamos resolverGauss(A, b) para triangular el sistema normal 3×3 con pivoteo parcial y hallar los coeficientes [a0, a1, a2].',
    snap([
      { name: 'A[0]', type: 'row', value: `[${fmt(res.normalMatrix[0][0], 0)}, ${fmt(res.normalMatrix[0][1], 0)}, ${fmt(res.normalMatrix[0][2], 0)}]` },
      { name: 'A[1]', type: 'row', value: `[${fmt(res.normalMatrix[1][0], 0)}, ${fmt(res.normalMatrix[1][1], 0)}, ${fmt(res.normalMatrix[1][2], 0)}]` },
      { name: 'A[2]', type: 'row', value: `[${fmt(res.normalMatrix[2][0], 0)}, ${fmt(res.normalMatrix[2][1], 0)}, ${fmt(res.normalMatrix[2][2], 0)}]` },
      { name: 'b', type: 'vector<double>', value: `[${fmt(res.normalRhs[0], 1)}, ${fmt(res.normalRhs[1], 1)}, ${fmt(res.normalRhs[2], 1)}]` },
    ])
  );

  // Inside resolverGauss: forward elimination & back substitution
  const g1 = res.gaussSteps[1];
  if (g1) {
    push(
      27,
      'Eliminación Gaussiana',
      'Pivoteo & Eliminación col 1',
      'En resolverGauss(), seleccionamos la fila con mayor pivote en la columna 0, intercambiamos filas si es necesario y anulamos los elementos debajo del pivote.',
      snap([
        { name: 'A[0]', type: 'row', value: `[${g1.matrix[0].map((v) => fmt(v, 2)).join(', ')}]`, changed: true },
        { name: 'A[1]', type: 'row', value: `[${g1.matrix[1].map((v) => fmt(v, 2)).join(', ')}]`, changed: true },
        { name: 'A[2]', type: 'row', value: `[${g1.matrix[2].map((v) => fmt(v, 2)).join(', ')}]`, changed: true },
        { name: 'b', type: 'vector<double>', value: `[${g1.rhs.map((v) => fmt(v, 2)).join(', ')}]`, changed: true },
      ])
    );
  }

  const g2 = res.gaussSteps[2];
  if (g2) {
    push(
      29,
      'Eliminación Gaussiana',
      'Eliminación col 2',
      'Completamos la matriz triangular superior eliminando el elemento A[2][1] bajo el segundo pivote.',
      snap([
        { name: 'A[1]', type: 'row', value: `[${g2.matrix[1].map((v) => fmt(v, 2)).join(', ')}]` },
        { name: 'A[2]', type: 'row', value: `[${g2.matrix[2].map((v) => fmt(v, 2)).join(', ')}]`, changed: true },
        { name: 'b', type: 'vector<double>', value: `[${g2.rhs.map((v) => fmt(v, 2)).join(', ')}]`, changed: true },
      ])
    );
  }

  push(
    38,
    'Sustitución Regresiva',
    'Cálculo de a2, a1, a0',
    `Despejamos hacia atrás: a2 = ${fmt(res.coefficients[2])}, luego a1 = ${fmt(res.coefficients[1])} y finalmente a0 = ${fmt(res.coefficients[0])}.`,
    snap([
      { name: 'coef[2] (a2)', type: 'double', value: fmt(res.coefficients[2]), changed: true },
      { name: 'coef[1] (a1)', type: 'double', value: fmt(res.coefficients[1]), changed: true },
      { name: 'coef[0] (a0)', type: 'double', value: fmt(res.coefficients[0]), changed: true },
    ])
  );

  const [a0, a1, a2] = res.coefficients;
  const headerOut =
    `=== REGRESION POLINOMIAL (GRADO 2) ===\n` +
    `Polinomio: y = ${fmt(a0)} + ${fmt(a1)}*x + ${fmt(a2)}*x^2\n\n` +
    ` i |   x  |    y_real |   y_est  |  Ea (ms) |  Er (%)\n` +
    `---+------+-----------+----------+----------+---------\n`;

  push(
    71,
    'Salida Estándar',
    'Polinomio hallado',
    `Retornamos a main() e imprimimos el polinomio cuadrático y = ${fmt(a0)} + ${fmt(a1)}x + ${fmt(a2)}x².`,
    snap([
      { name: 'a[0]', type: 'double', value: fmt(a0), changed: true },
      { name: 'a[1]', type: 'double', value: fmt(a1), changed: true },
      { name: 'a[2]', type: 'double', value: fmt(a2), changed: true },
    ]),
    headerOut
  );

  let st = 0;
  let sr = 0;
  for (const row of res.rows) {
    st += row.stTerm;
    sr += row.srTerm;

    push(
      80,
      'Evaluación de Errores',
      `Punto k = ${row.index} (x=${row.x})`,
      `Evaluamos yEst = a0 + a1*${row.x} + a2*${row.x}² = ${fmt(row.yEst)} ms. El error absoluto cae a Ea = ${fmt(row.errAbs)} ms (Er = ${fmt(row.errRelPct, 2)}%).`,
      snap([
        { name: 'k', type: 'int', value: `${row.index - 1}`, changed: true },
        { name: 'yEst', type: 'double', value: fmt(row.yEst), changed: true },
        { name: 'errAbs', type: 'double', value: fmt(row.errAbs), changed: true },
        { name: 'errRel', type: 'double', value: `${fmt(row.errRelPct, 2)}%`, changed: true },
        { name: 'sr', type: 'double', value: fmt(sr), changed: true },
      ])
    );

    const rowOut =
      `${padLeft(String(row.index), 2)} | ${padLeft(fmt(row.x, 1), 4)} | ${padLeft(fmt(row.y, 4), 9)} | ` +
      `${padLeft(fmt(row.yEst, 4), 8)} | ${padLeft(fmt(row.errAbs, 4), 8)} | ${padLeft(fmt(row.errRelPct, 2), 6)}%\n`;

    push(
      89,
      'Salida Estándar',
      `Fila k = ${row.index}`,
      `Imprimimos la fila ${row.index} en la tabla comparativa de la terminal.`,
      snap([
        { name: 'k', type: 'int', value: `${row.index - 1}` },
        { name: 'yEst', type: 'double', value: fmt(row.yEst) },
        { name: 'errRel', type: 'double', value: `${fmt(row.errRelPct, 2)}%` },
      ]),
      rowOut
    );
  }

  const xSLA = res.xAtSla150 ?? 0;
  push(
    96,
    'Métricas y Predicción',
    'Cálculo SLA y R²',
    `Con n-m = 5 grados de libertad, Sy/x baja a ${fmt(res.syx)} ms y R² sube a ${fmt(res.r2, 6)}. Resolvemos la cuadrática para 150 ms: xSLA = ${fmt(xSLA)} (${Math.round(xSLA * 100)} usuarios).`,
    snap([
      { name: 'syx', type: 'double', value: `${fmt(res.syx)} ms`, changed: true },
      { name: 'r2', type: 'double', value: fmt(res.r2, 6), changed: true },
      { name: 'y10', type: 'double', value: `${fmt(res.yAt10)} ms`, changed: true },
      { name: 'xSLA', type: 'double', value: fmt(xSLA), changed: true },
    ])
  );

  const footerOut =
    `\nMetricas de error:\n` +
    `  St = ${fmt(res.st)} | Sr = ${fmt(res.sr)}\n` +
    `  Error estandar Sy/x = ${fmt(res.syx)} ms\n` +
    `  Coef. determinacion R^2 = ${fmt(res.r2, 6)}\n\n` +
    `Respuestas al planteamiento:\n` +
    `  Prediccion para x=10 (1000 usuarios): ${fmt(res.yAt10)} ms\n` +
    `  Concurrencia limite para SLA 150 ms: x = ${fmt(xSLA)} (${Math.round(xSLA * 100)} usuarios)\n`;

  push(
    106,
    'Finalización',
    'return 0',
    'Imprimimos las métricas y las respuestas al planteamiento en consola. Finalización exitosa.',
    snap([
      { name: 'syx', type: 'double', value: `${fmt(res.syx)} ms` },
      { name: 'r2', type: 'double', value: fmt(res.r2, 6) },
      { name: 'y10', type: 'double', value: `${fmt(res.yAt10)} ms` },
      { name: 'xSLA', type: 'double', value: fmt(xSLA) },
    ]),
    footerOut
  );

  return {
    methodId: 'regresion-polinomial',
    filename: '02_regresion_polinomial.cpp',
    code: cpp02,
    frames,
    fullStdout: frames.map((f) => f.stdoutAdded ?? '').join(''),
  };
}

function buildEulerTrace(): CppProgramBundle {
  const res = solveEuler(1.0, 10.0);
  const frames: CppTraceFrame[] = [];
  let step = 0;

  const push = (
    line: number,
    phase: string,
    iterationLabel: string,
    explanation: string,
    variables: CppVariableSnapshot[],
    stdoutAdded?: string
  ) => {
    frames.push({ stepIndex: step++, line, phase, iterationLabel, explanation, variables, stdoutAdded });
  };

  push(
    28,
    'Inicialización',
    'Condición Inicial',
    'Establecemos el estado inicial del servidor: t = 0.0 min, T(0) = 35.0 °C, tamaño de paso h = 1.0 min y pasos = 10.',
    snap([
      { name: 't', type: 'double', value: '0.00', changed: true },
      { name: 'T', type: 'double', value: '35.0000', changed: true },
      { name: 'h', type: 'double', value: '1.00', changed: true },
      { name: 'pasos', type: 'int', value: '10', changed: true },
    ])
  );

  const headOut =
    `=== METODO DE EULER (h = 1.00 min) ===\n` +
    ` i |   t   |  T_exacta |  T_Euler  | Pendiente |   Ea (C)  |  Er (%)\n` +
    `---+-------+-----------+-----------+-----------+-----------+---------\n`;

  push(
    33,
    'Salida Estándar',
    'Encabezado',
    'Preparamos la cabecera de la tabla en consola para comparar T_exacta vs T_Euler y sus errores.',
    snap([
      { name: 't', type: 'double', value: '0.00' },
      { name: 'T', type: 'double', value: '35.0000' },
    ]),
    headOut
  );

  let cruce75 = -1;
  for (let i = 0; i <= 10; i++) {
    const row = res.rows[i];

    push(
      38,
      'Evaluación Derivada',
      `Iteración i = ${i} (t=${fmt(row.t, 1)})`,
      `Calculamos la temperatura analítica exacta solucionExacta(${fmt(row.t, 2)}) = ${fmt(row.exact)} °C y la pendiente actual f(t, T) = 20.5 - 0.25*${fmt(row.approx)} = ${fmt(row.slope)} °C/min.`,
      snap([
        { name: 'i', type: 'int', value: `${i}`, changed: true },
        { name: 't', type: 'double', value: fmt(row.t, 2) },
        { name: 'T', type: 'double', value: fmt(row.approx) },
        { name: 'exact', type: 'double', value: fmt(row.exact), changed: true },
        { name: 'slope', type: 'double', value: fmt(row.slope), changed: true },
      ])
    );

    const rowOut =
      `${padLeft(String(i), 2)} | ${padLeft(fmt(row.t, 2), 5)} | ${padLeft(fmt(row.exact, 4), 9)} | ` +
      `${padLeft(fmt(row.approx, 4), 9)} | ${padLeft(fmt(row.slope, 4), 9)} | ` +
      `${padLeft(fmt(row.errAbs, 4), 9)} | ${padLeft(fmt(row.errRelPct, 3), 6)}%\n`;

    push(
      51,
      'Cálculo de Error',
      `Iteración i = ${i} (t=${fmt(row.t, 1)})`,
      `Obtenemos Ea = ${fmt(row.errAbs)} °C y Er = ${fmt(row.errRelPct, 3)}%, e imprimimos la fila i=${i} en la terminal.`,
      snap([
        { name: 'i', type: 'int', value: `${i}` },
        { name: 'T', type: 'double', value: fmt(row.approx) },
        { name: 'errAbs', type: 'double', value: fmt(row.errAbs), changed: true },
        { name: 'errRel', type: 'double', value: `${fmt(row.errRelPct, 3)}%`, changed: true },
      ]),
      rowOut
    );

    if (i < 10) {
      const nextRow = res.rows[i + 1];
      const Tsig = nextRow.approx;
      if (cruce75 < 0 && row.approx < 75.0 && Tsig >= 75.0) {
        cruce75 = row.t + ((75.0 - row.approx) / (Tsig - row.approx)) * 1.0;
      }
      push(
        59,
        'Avance de Euler',
        `Paso ${i} → ${i + 1}`,
        `Aplicamos T_sig = T + h * slope = ${fmt(row.approx)} + 1.0 * ${fmt(row.slope)} = ${fmt(Tsig)} °C y avanzamos el tiempo a t = ${fmt(nextRow.t, 2)} min.`,
        snap([
          { name: 'Tsig', type: 'double', value: fmt(Tsig), changed: true },
          { name: 'T', type: 'double', value: fmt(Tsig), changed: true },
          { name: 't', type: 'double', value: fmt(nextRow.t, 2), changed: true },
          { name: 'cruce75', type: 'double', value: cruce75 > 0 ? fmt(cruce75) : '-1.0000', changed: cruce75 > 0 && row.approx < 75 && Tsig >= 75 },
        ])
      );
    }
  }

  const footOut =
    `\nRespuestas al planteamiento:\n` +
    `  T(5 min) Euler = ${fmt(res.t5)} C  (Exacta: ${fmt(res.exact5)} C)\n` +
    `  T(10 min) Euler = ${fmt(res.t10)} C  (Exacta: ${fmt(res.exact10)} C)\n` +
    `  Cruce estimado de alerta 75 C: t = ${fmt(res.cross75 ?? 0)} min\n`;

  push(
    67,
    'Finalización',
    'return 0',
    `Mostramos las temperaturas en t=5 y t=10 min y el cruce de alerta térmica (Euler predice t=${fmt(res.cross75 ?? 0)} min).`,
    snap([
      { name: 't5', type: 'double', value: `${fmt(res.t5)} °C` },
      { name: 't10', type: 'double', value: `${fmt(res.t10)} °C` },
      { name: 'cruce75', type: 'double', value: `${fmt(res.cross75 ?? 0)} min` },
    ]),
    footOut
  );

  return {
    methodId: 'metodo-euler',
    filename: '03_metodo_euler.cpp',
    code: cpp03,
    frames,
    fullStdout: frames.map((f) => f.stdoutAdded ?? '').join(''),
  };
}

function buildRk4Trace(): CppProgramBundle {
  const res = solveRK4(1.0, 10.0);
  const frames: CppTraceFrame[] = [];
  let step = 0;

  const push = (
    line: number,
    phase: string,
    iterationLabel: string,
    explanation: string,
    variables: CppVariableSnapshot[],
    stdoutAdded?: string
  ) => {
    frames.push({ stepIndex: step++, line, phase, iterationLabel, explanation, variables, stdoutAdded });
  };

  push(
    28,
    'Inicialización',
    'Condición Inicial',
    'Inicializamos el integrador RK4 con t = 0.0 min, T(0) = 35.0 °C, paso h = 1.0 min y pasos = 10.',
    snap([
      { name: 't', type: 'double', value: '0.00', changed: true },
      { name: 'T', type: 'double', value: '35.0000', changed: true },
      { name: 'h', type: 'double', value: '1.00', changed: true },
      { name: 'pasos', type: 'int', value: '10', changed: true },
    ])
  );

  const headOut =
    `=== METODO DE RUNGE-KUTTA RK4 (h = 1.00 min) ===\n` +
    ` i |   t   |  T_exacta |   T_RK4   |    k1    |    k4    |   Ea (C)   |  Er (%)\n` +
    `---+-------+-----------+-----------+----------+----------+------------+----------\n`;

  push(
    33,
    'Salida Estándar',
    'Encabezado',
    'Imprimimos la cabecera de la tabla RK4 mostrando T_exacta, T_RK4, pendientes extremas y errores con 6 decimales.',
    snap([
      { name: 't', type: 'double', value: '0.00' },
      { name: 'T', type: 'double', value: '35.0000' },
    ]),
    headOut
  );

  let cruce75 = -1;
  for (let i = 0; i <= 10; i++) {
    const row = res.rows[i];
    const k1 = row.k1 ?? 0;
    const k2 = row.k2 ?? 0;
    const k3 = row.k3 ?? 0;
    const k4 = row.k4 ?? 0;

    push(
      39,
      'Verificación Error',
      `Iteración i = ${i} (t=${fmt(row.t, 1)})`,
      `Comparamos T_RK4 = ${fmt(row.approx)} °C con T_exacta = ${fmt(row.exact)} °C: Ea = ${fmt(row.errAbs, 6)} °C y Er = ${fmt(row.errRelPct, 5)}%.`,
      snap([
        { name: 'i', type: 'int', value: `${i}`, changed: true },
        { name: 't', type: 'double', value: fmt(row.t, 2) },
        { name: 'T', type: 'double', value: fmt(row.approx) },
        { name: 'exact', type: 'double', value: fmt(row.exact), changed: true },
        { name: 'errAbs', type: 'double', value: fmt(row.errAbs, 6), changed: true },
        { name: 'errRel', type: 'double', value: `${fmt(row.errRelPct, 5)}%`, changed: true },
      ])
    );

    push(
      45,
      'Pendientes k1 y k2',
      `Iteración i = ${i}`,
      `Evaluamos k1 = f(t, T) = ${fmt(k1)} al inicio del intervalo y k2 = f(t+h/2, T+0.5*h*k1) = ${fmt(k2)} usando la predicción al punto medio.`,
      snap([
        { name: 'i', type: 'int', value: `${i}` },
        { name: 'k1', type: 'double', value: fmt(k1), changed: true },
        { name: 'k2', type: 'double', value: fmt(k2), changed: true },
      ])
    );

    push(
      47,
      'Pendientes k3 y k4',
      `Iteración i = ${i}`,
      `Refinamos el punto medio con k3 = ${fmt(k3)} y evaluamos el extremo final del paso con k4 = f(t+h, T+h*k3) = ${fmt(k4)}.`,
      snap([
        { name: 'i', type: 'int', value: `${i}` },
        { name: 'k1', type: 'double', value: fmt(k1) },
        { name: 'k2', type: 'double', value: fmt(k2) },
        { name: 'k3', type: 'double', value: fmt(k3), changed: true },
        { name: 'k4', type: 'double', value: fmt(k4), changed: true },
      ])
    );

    const rowOut =
      `${padLeft(String(i), 2)} | ${padLeft(fmt(row.t, 2), 5)} | ${padLeft(fmt(row.exact, 4), 9)} | ` +
      `${padLeft(fmt(row.approx, 4), 9)} | ${padLeft(fmt(k1, 4), 8)} | ${padLeft(fmt(k4, 4), 8)} | ` +
      `${padLeft(fmt(row.errAbs, 6), 10)} | ${padLeft(fmt(row.errRelPct, 5), 7)}%\n`;

    push(
      56,
      'Salida Estándar',
      `Fila i = ${i}`,
      `Imprimimos la fila i=${i} en la terminal mostrando la precisión de cuatro órdenes de magnitud superior a Euler.`,
      snap([
        { name: 'i', type: 'int', value: `${i}` },
        { name: 'T', type: 'double', value: fmt(row.approx) },
        { name: 'errAbs', type: 'double', value: fmt(row.errAbs, 6) },
      ]),
      rowOut
    );

    if (i < 10) {
      const nextRow = res.rows[i + 1];
      const Tsig = nextRow.approx;
      if (cruce75 < 0 && row.approx < 75.0 && Tsig >= 75.0) {
        cruce75 = row.t + ((75.0 - row.approx) / (Tsig - row.approx)) * 1.0;
      }

      push(
        64,
        'Combinación Ponderada',
        `Paso ${i} → ${i + 1}`,
        `Calculamos T_sig = T + (h/6)*(k1 + 2*k2 + 2*k3 + k4) = ${fmt(Tsig)} °C y avanzamos a t = ${fmt(nextRow.t, 2)} min.`,
        snap([
          { name: 'Tsig', type: 'double', value: fmt(Tsig), changed: true },
          { name: 'T', type: 'double', value: fmt(Tsig), changed: true },
          { name: 't', type: 'double', value: fmt(nextRow.t, 2), changed: true },
          { name: 'cruce75', type: 'double', value: cruce75 > 0 ? fmt(cruce75) : '-1.0000', changed: cruce75 > 0 && row.approx < 75 && Tsig >= 75 },
        ])
      );
    }
  }

  const exact75 = exactCrossTime(75.0);
  const footOut =
    `\nRespuestas al planteamiento:\n` +
    `  T(5 min) RK4 = ${fmt(res.t5)} C  (Exacta: ${fmt(res.exact5)} C)\n` +
    `  T(10 min) RK4 = ${fmt(res.t10)} C  (Exacta: ${fmt(res.exact10)} C)\n` +
    `  Cruce de alerta 75 C (RK4): t = ${fmt(res.cross75 ?? 0)} min  (Exacto: ${fmt(exact75)} min)\n`;

  push(
    73,
    'Finalización',
    'return 0',
    `Mostramos el cruce de alerta térmica t=${fmt(res.cross75 ?? 0)} min (prácticamente idéntico al exacto t=${fmt(exact75)} min). El programa finaliza con retorno 0.`,
    snap([
      { name: 't5', type: 'double', value: `${fmt(res.t5)} °C` },
      { name: 't10', type: 'double', value: `${fmt(res.t10)} °C` },
      { name: 'cruce75', type: 'double', value: `${fmt(res.cross75 ?? 0)} min` },
      { name: 'exact75', type: 'double', value: `${fmt(exact75)} min` },
    ]),
    footOut
  );

  // Sanity check that unused imports aren't left dangling
  void thermalDerivative;
  void thermalExact;

  return {
    methodId: 'runge-kutta',
    filename: '04_runge_kutta_rk4.cpp',
    code: cpp04,
    frames,
    fullStdout: frames.map((f) => f.stdoutAdded ?? '').join(''),
  };
}

export function buildCppProgramBundle(methodId: MethodId): CppProgramBundle {
  switch (methodId) {
    case 'minimos-cuadrados':
      return buildLinearTrace();
    case 'regresion-polinomial':
      return buildPolynomialTrace();
    case 'metodo-euler':
      return buildEulerTrace();
    case 'runge-kutta':
      return buildRk4Trace();
  }
}
