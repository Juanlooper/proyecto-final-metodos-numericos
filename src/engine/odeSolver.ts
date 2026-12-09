import type { OdeResult, OdeRow } from '../types/methods';

/**
 * Modelo térmico del procesador bajo carga sostenida (100% CPU):
 * dT/dt = -0.25*(T - 22) + 15 = 20.5 - 0.25*T, con T(0) = 35.0 °C
 */
export const ODE_PARAMS = {
  t0: 0,
  T0: 35.0,
  Tamb: 22.0,
  k: 0.25,
  Q: 15.0,
  tEnd: 10.0,
  alertThreshold: 75.0,
  throttleThreshold: 80.0,
  steadyState: 82.0,
};

export function thermalDerivative(_t: number, T: number): number {
  return 20.5 - 0.25 * T;
}

export function thermalExact(t: number): number {
  return 82.0 - 47.0 * Math.exp(-0.25 * t);
}

export function exactCrossTime(targetTemp = ODE_PARAMS.alertThreshold): number {
  return -4.0 * Math.log((82.0 - targetTemp) / 47.0);
}

export function solveEuler(h = 1.0, tEnd = ODE_PARAMS.tEnd): OdeResult {
  const steps = Math.round(tEnd / h);
  let t = ODE_PARAMS.t0;
  let T = ODE_PARAMS.T0;
  const rows: OdeRow[] = [];

  let t5 = 0;
  let t10 = 0;
  let cross75: number | null = null;
  let maxErrAbs = 0;
  let maxErrRelPct = 0;

  for (let i = 0; i <= steps; i++) {
    const exact = thermalExact(t);
    const slope = thermalDerivative(t, T);
    const errAbs = Math.abs(exact - T);
    const errRelPct = (errAbs / exact) * 100;

    if (errAbs > maxErrAbs) maxErrAbs = errAbs;
    if (errRelPct > maxErrRelPct) maxErrRelPct = errRelPct;
    if (Math.abs(t - 5.0) < 1e-6) t5 = T;
    if (Math.abs(t - 10.0) < 1e-6) t10 = T;

    rows.push({
      step: i,
      t: Number(t.toFixed(6)),
      exact,
      approx: T,
      slope,
      errAbs,
      errRelPct,
    });

    if (i < steps) {
      const Tnext = T + h * slope;
      if (cross75 === null && T < ODE_PARAMS.alertThreshold && Tnext >= ODE_PARAMS.alertThreshold) {
        cross75 = t + ((ODE_PARAMS.alertThreshold - T) / (Tnext - T)) * h;
      }
      T = Tnext;
      t = (i + 1) * h;
    }
  }

  return {
    h,
    tStart: ODE_PARAMS.t0,
    tEnd,
    rows,
    t5,
    t10,
    exact5: thermalExact(5.0),
    exact10: thermalExact(10.0),
    cross75,
    exactCross75: exactCrossTime(ODE_PARAMS.alertThreshold),
    maxErrAbs,
    maxErrRelPct,
  };
}

export function solveRK4(h = 1.0, tEnd = ODE_PARAMS.tEnd): OdeResult {
  const steps = Math.round(tEnd / h);
  let t = ODE_PARAMS.t0;
  let T = ODE_PARAMS.T0;
  const rows: OdeRow[] = [];

  let t5 = 0;
  let t10 = 0;
  let cross75: number | null = null;
  let maxErrAbs = 0;
  let maxErrRelPct = 0;

  for (let i = 0; i <= steps; i++) {
    const exact = thermalExact(t);
    const errAbs = Math.abs(exact - T);
    const errRelPct = (errAbs / exact) * 100;

    const k1 = thermalDerivative(t, T);
    const k2 = thermalDerivative(t + 0.5 * h, T + 0.5 * h * k1);
    const k3 = thermalDerivative(t + 0.5 * h, T + 0.5 * h * k2);
    const k4 = thermalDerivative(t + h, T + h * k3);
    const weightedSlope = (k1 + 2 * k2 + 2 * k3 + k4) / 6;

    if (errAbs > maxErrAbs) maxErrAbs = errAbs;
    if (errRelPct > maxErrRelPct) maxErrRelPct = errRelPct;
    if (Math.abs(t - 5.0) < 1e-6) t5 = T;
    if (Math.abs(t - 10.0) < 1e-6) t10 = T;

    rows.push({
      step: i,
      t: Number(t.toFixed(6)),
      exact,
      approx: T,
      slope: weightedSlope,
      k1,
      k2,
      k3,
      k4,
      errAbs,
      errRelPct,
    });

    if (i < steps) {
      const Tnext = T + h * weightedSlope;
      if (cross75 === null && T < ODE_PARAMS.alertThreshold && Tnext >= ODE_PARAMS.alertThreshold) {
        cross75 = t + ((ODE_PARAMS.alertThreshold - T) / (Tnext - T)) * h;
      }
      T = Tnext;
      t = (i + 1) * h;
    }
  }

  return {
    h,
    tStart: ODE_PARAMS.t0,
    tEnd,
    rows,
    t5,
    t10,
    exact5: thermalExact(5.0),
    exact10: thermalExact(10.0),
    cross75,
    exactCross75: exactCrossTime(ODE_PARAMS.alertThreshold),
    maxErrAbs,
    maxErrRelPct,
  };
}
