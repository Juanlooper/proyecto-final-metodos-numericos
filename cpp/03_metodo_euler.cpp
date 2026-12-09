/**
 * Proyecto Final - Métodos Numéricos (UTP / FISC - Grupo 7IL121)
 * Método 3: Método de Euler para Ecuaciones Diferenciales Ordinarias
 * Caso real: Dinámica térmica de un servidor blade bajo carga sostenida
 * EDO: dT/dt = -0.25*(T - 22) + 15 = 20.5 - 0.25*T,  T(0) = 35.0 °C
 */
#include <cmath>
#include <iomanip>
#include <iostream>

using namespace std;

// Función derivada f(t, T) = dT/dt del modelo térmico
double f(double t, double T) {
    (void)t; // La disipación bajo carga constante depende solo de T
    return 20.5 - 0.25 * T;
}

// Solución analítica exacta para cuantificar el error en cada paso
double solucionExacta(double t) {
    return 82.0 - 47.0 * exp(-0.25 * t);
}

int main() {
    double t = 0.0;
    double T = 35.0;
    double h = 1.0;
    int pasos = 10;

    cout << fixed << setprecision(4);
    cout << "=== METODO DE EULER (h = " << setprecision(2) << h << " min) ===\n";
    cout << " i |   t   |  T_exacta |  T_Euler  | Pendiente |   Ea (C)  |  Er (%)\n";
    cout << "---+-------+-----------+-----------+-----------+-----------+---------\n";

    double t5 = 0.0, t10 = 0.0, cruce75 = -1.0;
    for (int i = 0; i <= pasos; ++i) {
        double exact = solucionExacta(t);
        double slope = f(t, T);
        double errAbs = fabs(exact - T);
        double errRel = (errAbs / exact) * 100.0;

        if (fabs(t - 5.0) < 1e-6) t5 = T;
        if (fabs(t - 10.0) < 1e-6) t10 = T;

        cout << setw(2) << i << " | "
             << setw(5) << setprecision(2) << t << " | "
             << setw(9) << setprecision(4) << exact << " | "
             << setw(9) << T << " | "
             << setw(9) << slope << " | "
             << setw(9) << errAbs << " | "
             << setw(6) << setprecision(3) << errRel << "%\n";

        if (i < pasos) {
            double Tsig = T + h * slope;
            if (cruce75 < 0.0 && T < 75.0 && Tsig >= 75.0) {
                cruce75 = t + ((75.0 - T) / (Tsig - T)) * h;
            }
            T = Tsig;
            t += h;
        }
    }

    cout << setprecision(4) << "\nRespuestas al planteamiento:\n";
    cout << "  T(5 min) Euler = " << t5 << " C  (Exacta: " << solucionExacta(5.0) << " C)\n";
    cout << "  T(10 min) Euler = " << t10 << " C  (Exacta: " << solucionExacta(10.0) << " C)\n";
    cout << "  Cruce estimado de alerta 75 C: t = " << cruce75 << " min\n";
    return 0;
}
