# Guion de Sustentación en Video — Proyecto Final de Métodos Numéricos

**Institución:** Universidad Tecnológica de Panamá (UTP) · FISC · Grupo `7IL121` · Profesora: Mariluz Centella  
**URL de la aplicación:** `http://localhost:5173/` *(ejecutando `npm run dev` para tener activo el compilador real `g++`)*  
**Duración total estimada:** ~13 min 30 s (**~4 min 30 s por integrante — reparto 1/3 exacto**)

---

## Preparación previa a grabar (Checklist Técnico)
1. Abrir `http://localhost:5173/` en pantalla completa (`1920×1080` o `1280×720` mínimo).
2. **Cámara abierta (rúbrica obligatoria):** Colocar el recuadro de la cámara web (OBS, Teams o Loom) en la **esquina inferior derecha**, donde la interfaz deja margen limpio sin tapar controles críticos.
3. Hacer clic en **Activar Modo Exposición** (botón inferior izquierdo de la barra lateral) para ampliar la tipografía y despejar el lienzo.
4. Recordar atajos rápidos por si necesitan saltar de vista: `Alt + 1` (Portada), `Alt + 2` (Mínimos Cuadrados), `Alt + 3` (Regresión Polinomial), `Alt + 4` (Euler), `Alt + 5` (Runge-Kutta RK4), `Alt + 6` (Comparativa).

---

## BLOQUE 1 · NICOLE CÁCERES (~4 min 30 s)
**Cobertura:** Portada Institucional + Planteamiento Bloque I + Método 1 completo (`Regresión Lineal por Mínimos Cuadrados`)

### Escena 1.1 · Portada Institucional y Mapa del Proyecto (`0:00 – 1:00`)
* **Qué mostrar en pantalla:**
  * Permanecer en `Portada & Resumen`.
  * Señalar con el cursor los logos institucionales de la UTP y la FISC, los nombres del equipo, el grupo `7IL121` y la tarjeta de *Introducción al Trabajo Final*.
  * Mostrar brevemente las 4 tarjetas inferiores (`Método 01` a `Método 04`).
* **Guion:**
  > *"Muy buenos días, profesora Mariluz Centella y compañeros. Somos del grupo 7IL121 de la Licenciatura en Ingeniería en Sistemas y Computación de la Universidad Tecnológica de Panamá, Facultad de Ingeniería en Sistemas Computacionales. Nuestro equipo está integrado por Miguel Oliver, Juan Rodríguez y mi persona, Nicole Cáceres.*
  > *Para nuestro Proyecto Final desarrollamos una plataforma interactiva de escritorio que integra la fundamentación matemática, la demostración paso a paso con análisis de error, gráficas vectoriales y la implementación ejecutada en C++17 de los cuatro métodos solicitados, divididos en dos grandes bloques aplicados a problemas reales de Ingeniería en Sistemas: Aproximación Funcional y Ecuaciones Diferenciales."*

### Escena 1.2 · Método 1: Teoría y Planteamiento Real (`1:00 – 1:55`)
* **Qué mostrar en pantalla:**
  * Hacer clic en la tarjeta **Método 01 — Regresión Lineal por Mínimos Cuadrados** (o `Alt + 2`).
  * En la pestaña `01 Teoría y Planteamiento Real`, señalar las ecuaciones de $\hat{y}$, $a_1$, $a_0$ y los criterios de error ($E_a$, $E_r\%$, $S_{y/x}$ y $R^2$).
  * Señalar en el panel derecho el **Caso Real** (*Latencia de Microservicios bajo Carga Concurrente*), los 8 datos experimentales ($x=1\dots 8$) y las 3 preguntas a responder.
* **Guion:**
  > *"Comenzamos con el Bloque I: Aproximación Funcional, iniciando por la Regresión Lineal por Mínimos Cuadrados. Este método ajusta una recta y = a₀ + a₁x minimizando la suma de los cuadrados de los residuos verticales frente a n observaciones experimentales.*
  > *Nuestro problema real de Ingeniería en Sistemas modela el rendimiento de un clúster de microservicios sometido a pruebas de estrés: medimos la latencia promedio en milisegundos frente a cientos de usuarios concurrentes, desde 100 hasta 800 usuarios. Nuestro acuerdo de nivel de servicio (SLA) exige mantener la latencia por debajo de 150 milisegundos. Queremos predecir qué ocurre con 1,000 usuarios (x = 10), en qué punto se rebasa el SLA y qué tan confiable es el modelo lineal."*

### Escena 1.3 · Demostración Paso a Paso y Gráfica Interactiva (`1:55 – 3:20`)
* **Qué mostrar en pantalla:**
  * Cambiar a la pestaña `02 Demostración Paso a Paso`.
  * Hacer clic en **Paso 1** (mostrar sumatorias: $\sum x = 36$, $\sum y = 519.4$, $\sum x^2 = 204$, $\sum xy = 2971.9$), luego **Siguiente** al **Paso 2** ($\hat{y} = -3.0679 + 15.1095x$), **Siguiente** al **Paso 3** (tabla de errores $E_a$ y $E_r\%$) y **Siguiente** al **Paso 4** (respuestas).
  * Cambiar a `03 Gráfica Interactiva`, activar **Mostrar Residuos (yᵢ − ŷᵢ)**, pasar el cursor por el punto `x=1` y señalar la línea roja del `Umbral Crítico SLA = 150 ms` y el marcador en `x=10`.
* **Guion:**
  > *"En la demostración paso a paso calculamos primero las sumatorias muestrales sobre los 8 puntos. Al sustituir en las ecuaciones normales obtenemos a₁ = 15.1095 y un intercepto negativo a₀ = -3.0679, lo cual ya nos da una alerta física: no existe una latencia negativa con cero usuarios.*
  > *Al evaluar la tabla de errores en el Paso 3 vemos la consecuencia: en x = 1 el error relativo alcanza 47.19%, la suma residual Sr es de 415.15 y el error estándar Sy/x es de 8.3182 milisegundos con un R² de 0.9585.*
  > *Si pasamos a la gráfica interactiva, las líneas rojas verticales muestran visualmente esos residuos entre los datos reales curvos y la recta. Para 1,000 usuarios (x = 10), el modelo lineal predice 148.03 milisegundos —dando una falsa sensación de que cumplimos el SLA de 150 ms— cuando en realidad la tendencia curva ya va disparándose. Esto justifica pasar al siguiente método con mi compañero Miguel."*

### Escena 1.4 · Código C++17 y Debugger en Vivo (`3:20 – 4:30`)
* **Qué mostrar en pantalla:**
  * Cambiar a la pestaña `04 Código C++ y Debugger Terminal`.
  * Pulsar **Siguiente Línea** 3 o 4 veces (o **Auto-Play** un par de segundos y pausar) señalando cómo cambia el resaltado de línea, la tabla de *Memoria y Variables en Ejecución* (`sumX`, `sumY`, `a1`, `a0`, `errRel`) y la *Salida Paso a Paso* en la terminal.
  * Hacer clic en **Compilar y Ejecutar con g++ Real** y cambiar a la vista de salida nativa mostrando `[Exit code: 0]`.
* **Guion:**
  > *"Finalmente, en el entorno C++ vemos el archivo `01_minimos_cuadrados.cpp` debidamente comentado. Al depurar línea por línea observamos cómo el ciclo acumula `sumX`, `sumY`, `sumX2` y `sumXY` en memoria, calcula los coeficientes e imprime los errores Ea y Er%. Ahora presionamos 'Compilar y Ejecutar con g++ Real' para compilar el código nativo en Windows y comprobar que nuestra tabla y predicciones coinciden exactamente con la demostración matemática. Le cedo la palabra a Miguel Oliver."*

---

## BLOQUE 2 · MIGUEL OLIVER (~4 min 30 s)
**Cobertura:** Método 2 completo (`Regresión Polinomial`) + Planteamiento Bloque II + Método 3 completo (`Método de Euler`)

### Escena 2.1 · Método 2: Teoría y Matriz Normal (`4:30 – 5:20`)
* **Qué mostrar en pantalla:**
  * En la barra lateral, hacer clic en **Regresión Polinomial** (`Alt + 3`).
  * En `01 Teoría y Planteamiento Real`, señalar el modelo cuadrático $\hat{y} = a_0 + a_1 x + a_2 x^2$ y el sistema matricial $3\times 3$ de ecuaciones normales.
* **Guion:**
  > *"Muchas gracias, Nicole. Continuando con exactamente los mismos datos del clúster de microservicios, presento ahora la Regresión Polinomial por Mínimos Cuadrados de grado 2. Como vimos que la contención de hilos y base de datos genera curvatura, generalizamos el ajuste mediante un sistema matricial simétrico de 3×3 ecuaciones normales, el cual resolvemos numéricamente mediante Eliminación Gaussiana con pivoteo parcial."*

### Escena 2.2 · Paso a Paso, Gráfica Comparativa y C++ de Regresión Polinomial (`5:20 – 6:50`)
* **Qué mostrar en pantalla:**
  * Ir a `02 Demostración Paso a Paso`, hacer clic en **Ver Todo** y recorrer brevemente: Paso 1 (potencias hasta $x^4$), Paso 2 (las 3 matrices de Eliminación Gaussiana hasta obtener $\hat{y} = 20.5036 + 0.9667x + 1.5714x^2$), Paso 3 (error máximo de apenas `1.06%`, $S_{y/x} = 0.2425\text{ ms}$, $R^2 = 0.999971$) y Paso 4 (respuestas reales del SLA).
  * Ir a `03 Gráfica Interactiva`, asegurarse de que esté marcado **Superponer Recta Lineal**, mostrar cómo la curva púrpura pasa por encima de todos los puntos y señalar `x=10: 187.3 ms`. (Opcional rápido: hacer clic en **Grado 3** y volver a **Grado 2**).
  * Ir a `04 Código C++ y Debugger Terminal`, avanzar hasta la llamada `resolverGauss(A, b)` con **Siguiente Iteración** y pulsar **Compilar y Ejecutar con g++ Real**.
* **Guion:**
  > *"En el Paso 1 calculamos las potencias hasta x⁴ y construimos la matriz normal. En el Paso 2 vemos la triangulación por Eliminación Gaussiana y obtenemos y = 20.5036 + 0.9667x + 1.5714x², donde ahora todos los coeficientes tienen sentido físico: 20.5 ms de latencia base más carga lineal y contención cuadrática.*
  > *Observen la caída brutal del error en el Paso 3: el error estándar Sy/x baja de 8.32 ms a 0.2425 ms —una reducción del 97.1%— y el error relativo máximo pasa de 47.19% a solo 1.06%.*
  > *En la gráfica superpuesta con la recta lineal vemos la respuesta crítica del problema: para 1,000 usuarios la latencia real sube a 187.31 milisegundos, violando el SLA de 150 ms. Resolviendo la cuadrática, el sistema solo soporta 878 usuarios concurrentes antes de requerir autoescalado. En el código C++ `02_regresion_polinomial.cpp` implementamos `resolverGauss()` con pivoteo parcial y al ejecutarlo con `g++` comprobamos exactamente los mismos resultados."*

### Escena 2.3 · Bloque II y Método 3: Método de Euler (`6:50 – 9:00`)
* **Qué mostrar en pantalla:**
  * Hacer clic en **Método de Euler** (`Alt + 4`).
  * En `01 Teoría y Planteamiento Real`, explicar la EDO térmica $\frac{dT}{dt} = 20.5 - 0.25\,T$ con $T(0) = 35\,^\circ\text{C}$, la solución analítica exacta $T_{\text{exacta}}(t) = 82 - 47\,e^{-0.25t}$ y los umbrales (`75 °C` alerta preventiva / `80 °C` thermal throttling).
  * Ir a `02 Demostración Paso a Paso`, hacer clic en **Ver Todo**, mostrar el selector de iteración en Paso 2 (`i=0 → 1`: $T_1 = 46.7500\,^\circ\text{C}$), la tabla del Paso 3 ($E_r$ máx `3.968%`) y las respuestas del Paso 4.
  * Ir a `03 Gráfica Interactiva`, mostrar la curva de Euler (`h = 1.0 min`) sobre la curva exacta, luego hacer clic en **`2.0 min`** y luego en **`0.25 min`** (y volver a **`1.0 min`**) para demostrar visualmente la convergencia $O(h)$.
  * Ir a `04 Código C++ y Debugger Terminal`, pulsar **Siguiente Iteración** 2 veces y luego **Compilar y Ejecutar con g++ Real**.
* **Guion:**
  > *"Entramos ahora al Bloque II: Solución de Ecuaciones Diferenciales Ordinarias. Nuestro caso real de Sistemas modela la temperatura T(t) de un servidor blade bajo carga sostenida del 100% de CPU, partiendo de 35 °C con la ecuación dT/dt = 20.5 - 0.25T. Como cuenta con solución analítica exacta, podemos medir el error numérico real en cada minuto.*
  > *El Método de Euler avanza usando únicamente la pendiente tangente al inicio de cada intervalo: Tᵢ₊₁ = Tᵢ + h·f(tᵢ, Tᵢ). En el Paso 2 y la tabla del Paso 3 con h = 1.0 minuto, vemos que Euler sobrestima en todos los pasos, alcanzando un error relativo de 3.968% y arrojando T(5) = 70.85 °C y T(10) = 79.35 °C. Esto provoca que dispare una falsa alarma preventiva de 75 °C en t = 6.65 minutos, casi un minuto antes del instante real.*
  > *En la gráfica interactiva podemos comprobar su orden de convergencia O(h): si aumentamos h a 2.0 minutos el error crece bastante, y si lo reducimos a 0.25 minutos Euler se pega a la curva exacta, pero a costa de multiplicar por 4 las iteraciones. Tras ejecutar `03_metodo_euler.cpp` con `g++` real, le doy paso a Juan Rodríguez para ver cómo Runge-Kutta RK4 resuelve este problema sin sacrificar el tamaño de paso."*

---

## BLOQUE 3 · JUAN RODRÍGUEZ (~4 min 30 s)
**Cobertura:** Método 4 completo (`Runge-Kutta RK4`) + `Comparativa & Conclusiones` + Cierre del Video

### Escena 3.1 · Método 4: Teoría y Demostración Paso a Paso RK4 (`9:00 – 10:30`)
* **Qué mostrar en pantalla:**
  * En la barra lateral, hacer clic en **Runge-Kutta (RK4)** (`Alt + 5`).
  * En `01 Teoría y Planteamiento Real`, señalar las 4 pendientes ($k_1, k_2, k_3, k_4$) y la fórmula ponderada $\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$ con orden $O(h^4)$.
  * Ir a `02 Demostración Paso a Paso`, hacer clic en **Ver Todo**, mostrar en Paso 2 el desglose numérico de $k_1, k_2, k_3, k_4$ para `i = 0 → 1`, señalar en la tabla del Paso 3 que $E_a$ es del orden de `0.0006 °C` ($E_r \le 0.00112\%$), y leer las respuestas del Paso 4.
* **Guion:**
  > *"Gracias, Miguel. Para cerrar los cuatro métodos presento Runge-Kutta de cuarto orden, o RK4, resolviendo exactamente la misma ecuación térmica del servidor con el mismo paso h = 1.0 minuto. En lugar de depender de una sola pendiente inicial como Euler, RK4 muestrea cuatro pendientes dentro de cada intervalo: k₁ al inicio, k₂ y k₃ en el punto medio corregido, y k₄ al final, promediándolas con pesos 1, 2, 2 y 1.*
  > *En el Paso 2 vemos la sustitución aritmética explícita de cada pendiente y en la tabla del Paso 3 notamos una precisión extraordinaria: con el mismo paso h = 1 minuto, RK4 obtiene T(5) = 68.5336 °C frente a 68.5343 °C exacto, y T(10) = 78.1416 °C frente a 78.1420 °C. El error relativo máximo cae a apenas 0.00112% —más de 3,480 veces menor que Euler— y el cruce de alerta de 75 °C se predice en 7.6465 minutos, a menos de dos segundos del valor analítico exacto."*

### Escena 3.2 · Gráfica, Inspector Geométrico de Pendientes y C++ RK4 (`10:30 – 12:00`)
* **Qué mostrar en pantalla:**
  * Ir a `03 Gráfica Interactiva`, activar **Comparar vs. Euler** para ver cómo la curva verde RK4 coincide con la línea negra exacta mientras Euler (punteada ámbar) se despega.
  * Bajar ligeramente al **Inspector Geométrico RK4 · Anatomía de 1 Paso**, señalar las 4 pendientes de colores ($k_1$ azul, $k_2$ violeta, $k_3$ fucsia, $k_4$ verde) y cambiar `Seleccionar paso i` entre `i = 0` e `i = 3` para disparar la animación de las pendientes.
  * Ir a `04 Código C++ y Debugger Terminal`, pulsar **Auto-Play** un momento mostrando la actualización simultánea de `k1`, `k2`, `k3`, `k4` en la tabla de memoria, pausar y pulsar **Compilar y Ejecutar con g++ Real**.
* **Guion:**
  > *"En la gráfica superpuesta contra Euler se aprecia visualmente por qué RK4 es el estándar en simulación de ingeniería. Y justo debajo, en el Inspector Geométrico RK4, podemos observar dentro de un solo intervalo de un minuto cómo las cuatro pendientes k₁, k₂, k₃ y k₄ se corrigen unas a otras para seguir fielmente la curvatura térmica.*
  > *Al pasar al código `04_runge_kutta_rk4.cpp`, nuestro depurador muestra paso a paso el cálculo de las cuatro pendientes en memoria y la combinación ponderada `(k1 + 2*k2 + 2*k3 + k4)`. Al compilarlo nativamente con `g++`, confirmamos la tabla completa en consola con cero errores."*

### Escena 3.3 · Comparativa Global, Conclusiones y Cierre (`12:00 – 13:30`)
* **Qué mostrar en pantalla:**
  * Hacer clic en **Comparativa & Conclusiones** (`Alt + 6`).
  * Señalar ambas gráficas de barras de error relativo (`Regresión Lineal vs. Polinomial` y `Euler vs. RK4`), las dos tablas resumen comparativas, las **3 Conclusiones del Proyecto Final** y la sección de **Bibliografía y Webgrafía**.
* **Guion:**
  > *"Para finalizar, nuestra vista de Comparativa Global sintetiza ambos bloques. En las gráficas de error relativo porcentual comprobamos dos lecciones fundamentales para la Ingeniería en Sistemas Computacionales: primero, en ajuste de datos de rendimiento bajo contención, la regresión polinomial captura la no linealidad y evita falsos positivos en acuerdos SLA; segundo, en simulación temporal de hardware, RK4 ofrece una estabilidad cuártica O(h⁴) sin necesidad de pasos infinitesimalmente pequeños.*
  > *Con las conclusiones académicas y la bibliografía formal de Chapra, Burden y el estándar C++17 damos por concluida nuestra exposición y demostración. Muchas gracias por su atención, profesora."*

---

## Reparto Equitativo Verificado
| Integrante | Módulos asignados | Elementos demostrados | Tiempo aprox. |
| :--- | :--- | :--- | :---: |
| **Nicole Cáceres** | Portada + Bloque I + Método 1 (`Mínimos Cuadrados`) | Teoría, Planteamiento, Paso a Paso + Error, Gráfica, C++ + `g++` | **~4 min 30 s (33%)** |
| **Miguel Oliver** | Método 2 (`Polinomial`) + Bloque II + Método 3 (`Euler`) | Teoría, Gauss, Paso a Paso + Error, Gráfica ($m$ y $h$), C++ + `g++` | **~4 min 30 s (33%)** |
| **Juan Rodríguez** | Método 4 (`RK4`) + `Comparativa & Conclusiones` | Teoría, Paso a Paso + Error, Inspector $k_1..k_4$, C++ + `g++`, Síntesis y Cierre | **~4 min 30 s (33%)** |
