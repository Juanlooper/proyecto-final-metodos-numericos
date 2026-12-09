/**
 * Proyecto Final - Métodos Numéricos (UTP / FISC - Grupo 7IL121)
 * Método 4: Método de Runge-Kutta de 4to Orden (RK4)
 * Caso real: Dinámica térmica de un servidor blade bajo carga sostenida
 * EDO: dT/dt = 20.5 - 0.25*T,  T(0) = 35.0 °C
 */
#include <cmath>
#include <iomanip>
#include <iostream>

using namespace std;

// Función derivada f(t, T) = dT/dt
double f(double t, double T) {
    (void)t;
    return 20.5 - 0.25 * T;
}

// Solución analítica exacta para verificación del error
double solucionExacta(double t) {
    return 82.0 - 47.0 * exp(-0.25 * t);
}

int main() {
    double t = 0.0;
    double T = 35.0;
    double h = 1.0;
    int pasos = 10;

    cout << fixed << setprecision(4);
    cout << "=== METODO DE RUNGE-KUTTA RK4 (h = " << setprecision(2) << h << " min) ===\n";
    cout << " i |   t   |  T_exacta |   T_RK4   |    k1    |    k4    |   Ea (C)   |  Er (%)\n";
    cout << "---+-------+-----------+-----------+----------+----------+------------+----------\n";

    double t5 = 0.0, t10 = 0.0, cruce75 = -1.0;
    for (int i = 0; i <= pasos; ++i) {
        double exact = solucionExacta(t);
        double errAbs = fabs(exact - T);
        double errRel = (errAbs / exact) * 100.0;

        if (fabs(t - 5.0) < 1e-6) t5 = T;
        if (fabs(t - 10.0) < 1e-6) t10 = T;

        double k1 = f(t, T);
        double k2 = f(t + 0.5 * h, T + 0.5 * h * k1);
        double k3 = f(t + 0.5 * h, T + 0.5 * h * k2);
        double k4 = f(t + h, T + h * k3);

        cout << setw(2) << i << " | "
             << setw(5) << setprecision(2) << t << " | "
             << setw(9) << setprecision(4) << exact << " | "
             << setw(9) << T << " | "
             << setw(8) << k1 << " | "
             << setw(8) << k4 << " | "
             << setw(10) << setprecision(6) << errAbs << " | "
             << setw(7) << setprecision(5) << errRel << "%\n";

        if (i < pasos) {
            double Tsig = T + (h / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4);
            if (cruce75 < 0.0 && T < 75.0 && Tsig >= 75.0) {
                cruce75 = t + ((75.0 - T) / (Tsig - T)) * h;
            }
            T = Tsig;
            t += h;
        }
    }

    double exact75 = -4.0 * log(7.0 / 47.0);
    cout << setprecision(4) << "\nRespuestas al planteamiento:\n";
    cout << "  T(5 min) RK4 = " << t5 << " C  (Exacta: " << solucionExacta(5.0) << " C)\n";
    cout << "  T(10 min) RK4 = " << t10 << " C  (Exacta: " << solucionExacta(10.0) << " C)\n";
    cout << "  Cruce de alerta 75 C (RK4): t = " << cruce75 << " min  (Exacto: " << exact75 << " min)\n";
    return 0;
}
