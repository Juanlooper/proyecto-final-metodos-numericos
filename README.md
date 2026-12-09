# Proyecto Final — Métodos Numéricos (UTP · FISC)

**Institución:** Universidad Tecnológica de Panamá — Facultad de Ingeniería en Sistemas Computacionales  
**Carrera:** Licenciatura en Ingeniería en Sistemas y Computación · **Grupo:** `7IL121`  
**Profesora:** Mariluz Centella  
**Integrantes:**
- Nicole Cáceres (`8-1041-1635`)
- Miguel Oliver (`8-1050-1381`)
- Juan Rodríguez (`6-728-1695`)

---

## Contenido del Repositorio

### 1. Aplicación Web Interactiva de Escritorio
Desarrollada con **React 19 + TypeScript + Vite + Tailwind CSS v4 + KaTeX + D3 + Framer Motion + GSAP**. Incluye:
- Portada institucional UTP–FISC y mapa interactivo de los 4 métodos.
- Teoría esencial, planteamientos reales de Ingeniería en Sistemas y demostración paso a paso con análisis de errores ($E_a$, $E_r\%$, $S_{y/x}$, $R^2$).
- Gráficas vectoriales animadas (residuos en regresión, variación de paso $h$ e Inspector Geométrico RK4 de $k_1\dots k_4$).
- **Debugger C++17 Línea por Línea** con memoria de variables en vivo, explicación contextual por línea y compilación/ejecución real mediante `g++`.

### 2. Programas Fuente en C++17 (`cpp/`)
- `cpp/01_minimos_cuadrados.cpp` — Regresión Lineal por Mínimos Cuadrados
- `cpp/02_regresion_polinomial.cpp` — Regresión Polinomial (Grado 2) con Eliminación Gaussiana
- `cpp/03_metodo_euler.cpp` — Solución de EDO mediante Método de Euler
- `cpp/04_runge_kutta_rk4.cpp` — Solución de EDO mediante Runge-Kutta de 4.º Orden (RK4)

### 3. Documentación y Entregables PDF
- `INFORME_FINAL_METODOS_NUMERICOS.pdf` — Informe escrito completo en formato UTP–FISC (`I`–`XXI`).
- `GUION_PRESENTACION.pdf` / `GUION_PRESENTACION.md` — Guion de sustentación en video dividido equitativamente (`1/3` por integrante).

---

## Ejecución Local

### Requisitos
- Node.js 20+ (`npm`)
- Compilador `g++` (C++17) en el `PATH` (opcional, habilita la ejecución nativa desde la terminal de la web)

### Pasos
```bash
npm install
npm run dev
```
Luego abre `http://localhost:5173/` en tu navegador de escritorio.

Para compilar manualmente cualquiera de los programas C++17:
```bash
g++ -std=c++17 -O2 -Wall -Wextra cpp/04_runge_kutta_rk4.cpp -o rk4
./rk4
```
