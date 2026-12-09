/**
 * Proyecto Final - Métodos Numéricos (UTP / FISC - Grupo 7IL121)
 * Método 1: Regresión Lineal por Mínimos Cuadrados
 * Caso real: Latencia de microservicios (ms) vs. carga concurrente (cientos de usuarios)
 */
#include <cmath>
#include <iomanip>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    // Datos experimentales obtenidos mediante pruebas de carga (n = 8)
    vector<double> x = {1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0};
    vector<double> y = {22.8, 28.9, 37.8, 49.6, 64.5, 82.6, 104.2, 129.0};
    int n = static_cast<int>(x.size());

    // Acumuladores para las ecuaciones normales de mínimos cuadrados
    double sumX = 0.0, sumY = 0.0, sumX2 = 0.0, sumXY = 0.0;
    for (int i = 0; i < n; ++i) {
        sumX  += x[i];
        sumY  += y[i];
        sumX2 += x[i] * x[i];
        sumXY += x[i] * y[i];
    }

    // Cálculo de medias muestrales y coeficientes a1 (pendiente) y a0 (intercepto)
    double xProm = sumX / n;
    double yProm = sumY / n;
    double a1 = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    double a0 = yProm - a1 * xProm;

    cout << fixed << setprecision(4);
    cout << "=== REGRESION LINEAL POR MINIMOS CUADRADOS ===\n";
    cout << "Sumatorias: sumX=" << sumX << "  sumY=" << sumY
         << "  sumX2=" << sumX2 << "  sumXY=" << sumXY << "\n";
    cout << "Modelo ajustado: y = " << a0 << " + " << a1 << " * x\n\n";

    // Evaluación paso a paso de residuos y errores por cada observación
    double st = 0.0, sr = 0.0;
    cout << " i |   x  |    y_real |   y_est  |  Ea (ms) |  Er (%)\n";
    cout << "---+------+-----------+----------+----------+---------\n";
    for (int i = 0; i < n; ++i) {
        double yEst = a0 + a1 * x[i];
        double errAbs = fabs(y[i] - yEst);
        double errRel = (errAbs / y[i]) * 100.0;
        st += pow(y[i] - yProm, 2);
        sr += pow(y[i] - yEst, 2);

        cout << setw(2) << (i + 1) << " | "
             << setw(4) << setprecision(1) << x[i] << " | "
             << setw(9) << setprecision(4) << y[i] << " | "
             << setw(8) << yEst << " | "
             << setw(8) << errAbs << " | "
             << setw(6) << setprecision(2) << errRel << "%\n";
    }

    // Métricas globales de bondad de ajuste y respuesta al problema
    double syx = sqrt(sr / (n - 2));
    double r2  = (st - sr) / st;
    double y10 = a0 + a1 * 10.0;
    double xSLA = (150.0 - a0) / a1;

    cout << setprecision(4) << "\nMetricas de error:\n";
    cout << "  St = " << st << " | Sr = " << sr << "\n";
    cout << "  Error estandar Sy/x = " << syx << " ms\n";
    cout << "  Coef. determinacion R^2 = " << setprecision(6) << r2 << "\n";
    cout << setprecision(4) << "\nRespuestas al planteamiento:\n";
    cout << "  Prediccion para x=10 (1000 usuarios): " << y10 << " ms\n";
    cout << "  Concurrencia estimada para SLA 150 ms: x = " << xSLA << " ("
         << setprecision(0) << (xSLA * 100.0) << " usuarios)\n";
    return 0;
}
