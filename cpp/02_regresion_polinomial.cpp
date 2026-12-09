/**
 * Proyecto Final - Métodos Numéricos (UTP / FISC - Grupo 7IL121)
 * Método 2: Regresión Polinomial por Mínimos Cuadrados (Grado m = 2)
 * Caso real: Latencia de microservicios (ms) vs. carga concurrente (cientos de usuarios)
 */
#include <cmath>
#include <iomanip>
#include <iostream>
#include <vector>

using namespace std;

// Resuelve el sistema lineal Ax = b usando Eliminación Gaussiana con pivoteo parcial
vector<double> resolverGauss(vector<vector<double>> A, vector<double> b) {
    int m = static_cast<int>(b.size());
    for (int i = 0; i < m; ++i) {
        int pivote = i;
        for (int r = i + 1; r < m; ++r) {
            if (fabs(A[r][i]) > fabs(A[pivote][i])) pivote = r;
        }
        swap(A[i], A[pivote]);
        swap(b[i], b[pivote]);

        for (int r = i + 1; r < m; ++r) {
            double factor = A[r][i] / A[i][i];
            for (int c = i; c < m; ++c) {
                A[r][c] -= factor * A[i][c];
            }
            b[r] -= factor * b[i];
        }
    }
    vector<double> coef(m, 0.0);
    for (int i = m - 1; i >= 0; --i) {
        double suma = b[i];
        for (int c = i + 1; c < m; ++c) {
            suma -= A[i][c] * coef[c];
        }
        coef[i] = suma / A[i][i];
    }
    return coef;
}

int main() {
    vector<double> x = {1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0};
    vector<double> y = {22.8, 28.9, 37.8, 49.6, 64.5, 82.6, 104.2, 129.0};
    int n = static_cast<int>(x.size());
    int grado = 2;
    int m = grado + 1;

    // Construcción de la matriz normal (3x3) y vector independiente
    vector<vector<double>> A(m, vector<double>(m, 0.0));
    vector<double> b(m, 0.0);
    double sumY = 0.0;

    for (int k = 0; k < n; ++k) {
        sumY += y[k];
        for (int i = 0; i < m; ++i) {
            for (int j = 0; j < m; ++j) {
                A[i][j] += pow(x[k], i + j);
            }
            b[i] += pow(x[k], i) * y[k];
        }
    }

    // Resolución del sistema de ecuaciones normales
    vector<double> a = resolverGauss(A, b);
    double yProm = sumY / n;

    cout << fixed << setprecision(4);
    cout << "=== REGRESION POLINOMIAL (GRADO 2) ===\n";
    cout << "Polinomio: y = " << a[0] << " + " << a[1] << "*x + " << a[2] << "*x^2\n\n";

    // Evaluación de errores en cada punto experimental
    double st = 0.0, sr = 0.0;
    cout << " i |   x  |    y_real |   y_est  |  Ea (ms) |  Er (%)\n";
    cout << "---+------+-----------+----------+----------+---------\n";
    for (int k = 0; k < n; ++k) {
        double yEst = a[0] + a[1] * x[k] + a[2] * x[k] * x[k];
        double errAbs = fabs(y[k] - yEst);
        double errRel = (errAbs / y[k]) * 100.0;
        st += pow(y[k] - yProm, 2);
        sr += pow(y[k] - yEst, 2);

        cout << setw(2) << (k + 1) << " | "
             << setw(4) << setprecision(1) << x[k] << " | "
             << setw(9) << setprecision(4) << y[k] << " | "
             << setw(8) << yEst << " | "
             << setw(8) << errAbs << " | "
             << setw(6) << setprecision(2) << errRel << "%\n";
    }

    double syx = sqrt(sr / (n - m));
    double r2  = (st - sr) / st;
    double y10 = a[0] + a[1] * 10.0 + a[2] * 100.0;
    double disc = a[1] * a[1] - 4.0 * a[2] * (a[0] - 150.0);
    double xSLA = (-a[1] + sqrt(disc)) / (2.0 * a[2]);

    cout << setprecision(4) << "\nMetricas de error:\n";
    cout << "  St = " << st << " | Sr = " << sr << "\n";
    cout << "  Error estandar Sy/x = " << syx << " ms\n";
    cout << "  Coef. determinacion R^2 = " << setprecision(6) << r2 << "\n";
    cout << setprecision(4) << "\nRespuestas al planteamiento:\n";
    cout << "  Prediccion para x=10 (1000 usuarios): " << y10 << " ms\n";
    cout << "  Concurrencia limite para SLA 150 ms: x = " << xSLA << " ("
         << setprecision(0) << (xSLA * 100.0) << " usuarios)\n";
    return 0;
}
