import type { MethodId } from '../types/methods';

export interface TheoryBlock {
  overview: string;
  coreIdea: string;
  formulas: Array<{ label: string; latex: string; caption?: string }>;
  errorCriteria: Array<{ name: string; latex: string; description: string }>;
  problemTitle: string;
  problemContext: string;
  problemQuestions: string[];
}

export const METHODS_THEORY: Record<MethodId, TheoryBlock> = {
  'minimos-cuadrados': {
    overview:
      'La regresión lineal por mínimos cuadrados ajusta una función lineal y = a₀ + a₁x a un conjunto de n observaciones experimentales minimizando la suma de los cuadrados de los residuos verticales (Sr).',
    coreIdea:
      'En lugar de forzar que la recta pase por todos los puntos (lo que amplificaría el ruido de medición), busca la única recta cuya suma cuadrática de desviaciones respecto a los datos reales sea mínima.',
    formulas: [
      {
        label: 'Modelo Lineal Ajustado',
        latex: String.raw`\hat{y} = a_0 + a_1 x`,
      },
      {
        label: 'Pendiente (Ecuaciones Normales)',
        latex: String.raw`a_1 = \frac{n \sum_{i=1}^{n} x_i y_i - \left(\sum_{i=1}^{n} x_i\right)\left(\sum_{i=1}^{n} y_i\right)}{n \sum_{i=1}^{n} x_i^2 - \left(\sum_{i=1}^{n} x_i\right)^2}`,
      },
      {
        label: 'Intercepto',
        latex: String.raw`a_0 = \bar{y} - a_1 \bar{x}`,
      },
    ],
    errorCriteria: [
      {
        name: 'Error Absoluto y Relativo Porcentual',
        latex: String.raw`E_a = |y_i - \hat{y}_i|, \qquad E_r = \frac{|y_i - \hat{y}_i|}{y_i} \times 100\%`,
        description: 'Mide la discrepancia puntual entre la latencia observada y la estimación del modelo.',
      },
      {
        name: 'Error Estándar de la Estimación y Coeficiente R²',
        latex: String.raw`S_{y/x} = \sqrt{\frac{S_r}{n - 2}}, \qquad R^2 = \frac{S_t - S_r}{S_t}`,
        description: 'Cuantifica la dispersión residual global (en ms) y la proporción de varianza explicada.',
      },
    ],
    problemTitle: 'Latencia de Microservicios bajo Carga Concurrente (Clúster UTP)',
    problemContext:
      'Un equipo de Ingeniería en Sistemas ejecuta pruebas de estrés sobre una API REST crítica midiendo el tiempo de respuesta promedio y (en milisegundos) frente a la carga x (cientos de usuarios simultáneos, de 100 a 800). El acuerdo de nivel de servicio (SLA) exige mantener la latencia por debajo de 150 ms.',
    problemQuestions: [
      '¿Cuál es la latencia estimada para x = 10 (1,000 usuarios concurrentes durante cierre de matrícula)?',
      '¿A partir de cuántos usuarios concurrentes el modelo lineal predice que se supera el umbral SLA de 150 ms?',
      '¿Qué revelan los errores puntuales (Er%), el intercepto a₀ y Sy/x sobre las limitaciones del ajuste lineal en este fenómeno?',
    ],
  },
  'regresion-polinomial': {
    overview:
      'Cuando los datos experimentales muestran curvatura no lineal (como la contención exponencial o cuadrática de hilos en un servidor), la regresión polinomial generaliza los mínimos cuadrados ajustando un polinomio de grado m.',
    coreIdea:
      'Al derivar parcialmente Sr respecto a cada coeficiente a₀, a₁, ..., aₘ e igualar a cero, se obtiene un sistema lineal simétrico de (m+1) ecuaciones normales que se resuelve numéricamente mediante Eliminación Gaussiana con pivoteo parcial.',
    formulas: [
      {
        label: 'Modelo Polinomial de Grado m = 2',
        latex: String.raw`\hat{y} = a_0 + a_1 x + a_2 x^2`,
      },
      {
        label: 'Sistema Matricial de Ecuaciones Normales',
        latex: String.raw`\begin{bmatrix} n & \sum x_i & \sum x_i^2 \\ \sum x_i & \sum x_i^2 & \sum x_i^3 \\ \sum x_i^2 & \sum x_i^3 & \sum x_i^4 \end{bmatrix} \begin{bmatrix} a_0 \\ a_1 \\ a_2 \end{bmatrix} = \begin{bmatrix} \sum y_i \\ \sum x_i y_i \\ \sum x_i^2 y_i \end{bmatrix}`,
      },
    ],
    errorCriteria: [
      {
        name: 'Error Estándar Polinomial',
        latex: String.raw`S_{y/x} = \sqrt{\frac{S_r}{n - (m + 1)}}`,
        description: 'Considera m + 1 parámetros estimados (grados de libertad = n - 3 para grado 2).',
      },
      {
        name: 'Reducción de Suma Residual (Sr) y R²',
        latex: String.raw`S_r = \sum_{i=1}^n (y_i - \hat{y}_i)^2, \qquad R^2 = \frac{S_t - S_r}{S_t}`,
        description: 'Permite contrastar objetivamente la ganancia en precisión frente al modelo lineal.',
      },
    ],
    problemTitle: 'Latencia de Microservicios bajo Carga Concurrente (Comparativa Cuadrática)',
    problemContext:
      'Sobre exactamente las mismas 8 mediciones reales del clúster de microservicios, modelamos ahora el efecto conjunto de latencia base (a₀), cola lineal (a₁x) y contención cuadrática de base de datos (a₂x²) para determinar con rigor el punto real de saturación del SLA de 150 ms.',
    problemQuestions: [
      '¿Qué latencia predice el modelo polinomial cuadrático para x = 10 (1,000 usuarios) y por qué difiere tan drásticamente de la recta?',
      '¿Cuál es la capacidad máxima real de usuarios concurrentes antes de superar el SLA de 150 ms?',
      '¿En qué proporción disminuyen Sy/x y el error relativo porcentual máximo respecto a la regresión lineal?',
    ],
  },
  'metodo-euler': {
    overview:
      'El método de Euler es un método numérico de un paso para resolver Problemas de Valor Inicial (PVI) de ecuaciones diferenciales ordinarias de primer orden dy/dt = f(t, y), con y(t₀) = y₀.',
    coreIdea:
      'Aproxima el valor siguiente trazando una línea recta tangente cuya pendiente se evalúa únicamente al inicio del intervalo [tᵢ, tᵢ₊₁]. Es geométricamente transparente, pero su error global es de orden O(h).',
    formulas: [
      {
        label: 'Fórmula Iterativa de Euler',
        latex: String.raw`T_{i+1} = T_i + h \cdot f(t_i, T_i)`,
      },
      {
        label: 'Modelo Térmico (EDO del Problema)',
        latex: String.raw`\frac{dT}{dt} = -0.25\,(T - 22) + 15 = 20.5 - 0.25\,T, \qquad T(0) = 35\,^\circ\text{C}`,
      },
      {
        label: 'Solución Analítica Exacta (para control de error)',
        latex: String.raw`T_{\text{exacta}}(t) = 82 - 47\,e^{-0.25\,t}`,
      },
    ],
    errorCriteria: [
      {
        name: 'Error de Truncamiento Local y Global',
        latex: String.raw`E_t = O(h^2)\text{ local}, \qquad E_{\text{global}} = O(h)`,
        description: 'Al usar una sola pendiente inicial en una curva cóncava hacia abajo, Euler sobreestima de forma sistemática.',
      },
      {
        name: 'Error Absoluto y Relativo en cada Paso',
        latex: String.raw`E_a = |T_{\text{exacta}}(t_i) - T_i|, \qquad E_r = \frac{E_a}{T_{\text{exacta}}(t_i)} \times 100\%`,
        description: 'Mide la desviación frente a la solución exacta en cada instante tᵢ.',
      },
    ],
    problemTitle: 'Dinámica Térmica de un Servidor Blade bajo Carga Sostenida de CPU',
    problemContext:
      'Un servidor de cómputo intensivo parte en t = 0 min a 35.0 °C dentro de un pasillo frío a 22 °C y recibe un proceso batch al 100% de CPU con tasa de disipación equivalente de 15 °C/min y coeficiente térmico k = 0.25 min⁻¹. El sistema dispara alerta preventiva al alcanzar 75 °C (antes del thermal throttling en 80 °C).',
    problemQuestions: [
      '¿Qué temperatura estima el método de Euler con h = 1.0 min a los t = 5 min y t = 10 min?',
      '¿En qué minuto estima Euler que el servidor cruza el umbral de alerta preventiva de 75 °C?',
      '¿Cuál es el error relativo porcentual máximo que acumula Euler frente a la solución exacta y qué ocurre al reducir h?',
    ],
  },
  'runge-kutta': {
    overview:
      'El método clásico de Runge-Kutta de 4.º orden (RK4) alcanza una precisión equivalente a un desarrollo de Taylor de orden 4 sin requerir derivadas analíticas de orden superior, combinando cuatro pendientes muestreadas dentro de cada paso.',
    coreIdea:
      'Evalúa la derivada al inicio (k₁), dos veces en el punto medio corregido (k₂ y k₃) y al final del intervalo (k₄), calculando una pendiente promedio ponderada (k₁ + 2k₂ + 2k₃ + k₄)/6 que reduce el error global a O(h⁴).',
    formulas: [
      {
        label: 'Las Cuatro Pendientes RK4',
        latex: String.raw`\begin{aligned}
k_1 &= f(t_i,\, T_i) \\
k_2 &= f\!\left(t_i + \tfrac{h}{2},\, T_i + \tfrac{h}{2}k_1\right) \\
k_3 &= f\!\left(t_i + \tfrac{h}{2},\, T_i + \tfrac{h}{2}k_2\right) \\
k_4 &= f(t_i + h,\, T_i + h\,k_3)
\end{aligned}`,
      },
      {
        label: 'Paso de Actualización Ponderado',
        latex: String.raw`T_{i+1} = T_i + \frac{h}{6}\left(k_1 + 2k_2 + 2k_3 + k_4\right)`,
      },
    ],
    errorCriteria: [
      {
        name: 'Orden de Convergencia Cuártica',
        latex: String.raw`E_{\text{local}} = O(h^5), \qquad E_{\text{global}} = O(h^4)`,
        description: 'Reducir el paso h a la mitad disminuye el error global aproximadamente en un factor de 16.',
      },
      {
        name: 'Error frente a la Solución Exacta',
        latex: String.raw`E_a = |T_{\text{exacta}}(t_i) - T_{\text{RK4},i}|, \qquad E_r = \frac{E_a}{T_{\text{exacta}}(t_i)} \times 100\%`,
        description: 'Con h = 1.0 min logra errores relativos del orden de milésimas por ciento (≈ 0.001%).',
      },
    ],
    problemTitle: 'Dinámica Térmica de un Servidor Blade bajo Carga Sostenida (Alta Precisión RK4)',
    problemContext:
      'Resolvemos la misma ecuación diferencial térmica dT/dt = 20.5 - 0.25T con T(0) = 35.0 °C y exactamente el mismo tamaño de paso h = 1.0 min para demostrar la superioridad numérica de RK4 frente a Euler en telemetría crítica de centros de datos.',
    problemQuestions: [
      '¿Qué temperatura calcula RK4 a los t = 5 min y t = 10 min usando h = 1.0 min?',
      '¿En qué minuto exacto predice RK4 la alerta térmica de 75 °C frente al valor analítico real (7.6169 min)?',
      '¿En cuántos órdenes de magnitud supera RK4 al método de Euler en términos de Error Absoluto y Error Relativo Porcentual?',
    ],
  },
};
