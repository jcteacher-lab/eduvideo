# EduVideo · Rúbrica digital para evaluar videos educativos

Herramienta web que aplica una rúbrica de **27 criterios** para evaluar videos educativos de matemáticas de YouTube y TikTok: calcula un índice ponderado, emite un diagnóstico y sugiere una estrategia didáctica. Implementada en un **solo archivo HTML**, sin dependencias de servidor y funcional sin conexión.

**Eduvideo en línea -->** https://jcteacher-lab.github.io/eduvideo/

$$
I = \sum_{d=1}^{5} w_d \left( \frac{P_d}{4\, n_d} \times 100 \right), \qquad w = (0.20,\ 0.20,\ 0.25,\ 0.20,\ 0.15)
$$

---

## Índice

1. [Descripción general](#1-descripción-general)
2. [Objetivos](#2-objetivos)
3. [Fundamento teórico](#3-fundamento-teórico)
   - 3.1 [La rúbrica: cinco dimensiones y 27 criterios](#31-la-rúbrica-cinco-dimensiones-y-27-criterios)
   - 3.2 [El índice ponderado](#32-el-índice-ponderado)
   - 3.3 [El criterio crítico y los umbrales de decisión](#33-el-criterio-crítico-y-los-umbrales-de-decisión)
   - 3.4 [Confiabilidad y acuerdo entre evaluadores](#34-confiabilidad-y-acuerdo-entre-evaluadores)
4. [Características de la aplicación](#4-características-de-la-aplicación)
5. [Guía de uso](#5-guía-de-uso)
   - 5.1 [Flujo básico](#51-flujo-básico)
   - 5.2 [Controles interactivos](#52-controles-interactivos)
   - 5.3 [Ejemplo guiado](#53-ejemplo-guiado)
   - 5.4 [Cómo leer el resultado](#54-cómo-leer-el-resultado)
   - 5.5 [Registros y archivos CSV](#55-registros-y-archivos-csv)
6. [Arquitectura del proyecto](#6-arquitectura-del-proyecto)
7. [Interfaz y salidas visuales](#7-interfaz-y-salidas-visuales)
8. [Instalación y ejecución](#8-instalación-y-ejecución)
9. [Compatibilidad](#9-compatibilidad)
10. [Limitaciones conocidas](#10-limitaciones-conocidas)
11. [Posibles extensiones](#11-posibles-extensiones)
12. [Referencias](#12-referencias)
13. [Licencia](#13-licencia)
14. [Proyectos relacionados](#14-proyectos-relacionados)

---

## 1. Descripción general

**EduVideo** es una aplicación Web adaptada del instrumento de Romero-Tena et al. (2017) y de los criterios de calidad de Ratnayake et al. (2019), junto con su herramienta digital. Nace de un problema cotidiano: cuando un docente de matemáticas busca un video para reforzar un tema, se enfrenta a miles de resultados sin una forma sistemática de saber cuáles son correctos, pertinentes y accesibles; la disponibilidad y la popularidad de un video no garantizan su calidad educativa.

El docente califica el video criterio por criterio en una **escala de 1 a 4** con niveles de desempeño descritos. La herramienta calcula el porcentaje de cada dimensión y un **índice global ponderado** (de 25 % a 100 %), aplica la regla del **criterio crítico** de rigor científico y emite un **diagnóstico** con una **estrategia didáctica sugerida**: aula invertida, apoyo presencial guiado o reemplazo del video.

El proyecto está pensado como recurso de apoyo a la **planeación didáctica** en educación media superior: cada evaluación se guarda en un historial local que el docente puede consultar al planear sus clases y exportar como respaldo.

---

## 2. Objetivos

- **Evaluar** videos educativos de matemáticas con criterios explícitos y niveles de desempeño descritos, en lugar de depender de la popularidad o la intuición.
- **Calcular** automáticamente el porcentaje por dimensión y el índice global ponderado de cada video.
- **Proteger** la decisión docente con un criterio crítico: un video con errores matemáticos no puede resultar recomendable aunque su índice sea alto.
- **Recomendar** una estrategia de uso para cada video según su diagnóstico.
- **Registrar** un historial local de los videos evaluados, exportable a CSV para anexarlo a la planeación.
- **Validar** el instrumento: medir su consistencia interna (alfa de Cronbach) y el acuerdo entre evaluadores (ICC) con docentes de matemáticas.
- **Servir** como prototipo didáctico en el XXIX CNPyPE 2027 y como base abierta, mejorable con evidencia, para otros planteles y asignaturas.

---

## 3. Fundamento teórico

### 3.1 La rúbrica: cinco dimensiones y 27 criterios

La rúbrica adapta el instrumento de Romero-Tena et al. (2017) —diseñado para evaluar un catálogo social de videos didácticos de matemáticas— y los criterios de calidad de Ratnayake et al. (2019) para elegir videotutoriales según la situación de aprendizaje. Cada criterio se califica de **1 a 4** y pertenece a una dimensión con un **peso** en el índice global:

| Dimensión | Criterios | Peso | Qué valora |
|-----------|-----------|------|------------|
| **Curricular** | 5 | 20 % | Alineación con el currículo y las progresiones de aprendizaje, pertinencia del tema y del nivel. |
| **Técnica** | 5 | 20 % | Calidad de audio e imagen, duración, ritmo y producción del video. |
| **Pedagógica** | 7 | 25 % | Rigor científico, claridad, motivación y apoyo al aprendizaje. Concentra el mayor peso porque reúne los aspectos que la literatura asocia con el valor educativo del video. |
| **Didáctico-matemática** | 6 | 20 % | Representaciones, ejemplos, procedimientos y tratamiento de los errores propios de las matemáticas. |
| **Accesibilidad** | 4 | 15 % | Subtítulos, contraste, lenguaje claro y condiciones para que todo el alumnado pueda usar el recurso. |
| **Total** | **27** | **100 %** | |

Una rúbrica combina criterios, niveles de desempeño y descriptores para emitir un juicio fundamentado y comunicable (Panadero et al., 2023). El fundamento del diseño de video se apoya además en la teoría del aprendizaje multimedia (Mayer, 2021) y en la evidencia sobre diseño multimedia para el aprendizaje (Noetel et al., 2022).

### 3.2 El índice ponderado

Para cada dimensión $d$ se calcula su porcentaje: el puntaje obtenido $P_d$ entre el puntaje máximo posible ($4 \times n_d$, con $n_d$ = número de criterios de la dimensión), por 100. El **índice global** es la suma ponderada de los cinco porcentajes:

$$
I = \sum_{d=1}^{5} w_d \left( \frac{P_d}{4\, n_d} \times 100 \right), \qquad w = (0.20,\ 0.20,\ 0.25,\ 0.20,\ 0.15)
$$

Como la calificación mínima por criterio es 1, el índice vive entre **25 % y 100 %**: un video con todos los criterios en 1 obtiene 25 %, no 0 %.

**Ejemplo ilustrativo** (valores inventados para explicar la fórmula; no son salida de la aplicación). Un video obtiene 90 % en Curricular, 80 % en Técnica, 85 % en Pedagógica, 75 % en Didáctico-matemática y 70 % en Accesibilidad:

$$
I = 0.20(90) + 0.20(80) + 0.25(85) + 0.20(75) + 0.15(70) = 80.75\ \%
$$

Su diagnóstico sería **Muy recomendable**, siempre que el criterio crítico no lo vete (véase 3.3).

### 3.3 El criterio crítico y los umbrales de decisión

El criterio **«Rigor científico y actualización»** (dimensión Pedagógica) es **crítico**: si obtiene **1 o 2**, el veredicto es **No recomendable** sin importar el índice. La regla existe porque un índice alto no debe encubrir un video con errores matemáticos: en las pruebas de la herramienta, un caso con índice de **97.32 %** y el criterio crítico en 1 recibe el veredicto **«No recomendable»**.

| Índice global | Veredicto | Estrategia sugerida |
|---------------|-----------|---------------------|
| **≥ 80 %** | Muy recomendable | Aula invertida: asignarlo como estudio previo y aprovechar la clase para practicar. |
| **65–79.9 %** | Recomendable con apoyo docente | Apoyo presencial guiado: verlo en clase con acompañamiento y corrección del docente. |
| **< 65 %**, o criterio crítico en 1–2 | No recomendable | Reemplazo: buscar otro video para ese tema. |

### 3.4 Confiabilidad y acuerdo entre evaluadores

La hipótesis del proyecto (**H1**) es que, cuando docentes de matemáticas apliquen EduVideo a un mismo conjunto de videos, la rúbrica alcanzará una **consistencia interna aceptable** (alfa de Cronbach ≥ 0.70) y un **acuerdo entre evaluadores moderado o mayor** (coeficiente de correlación intraclase, ICC ≥ 0.60).

---

## 4. Características de la aplicación

- ✅ **Rúbrica completa en pantalla**: los 27 criterios con sus niveles de desempeño, en la pestaña Rúbrica, con la fuente de cada criterio.
- ✅ **Cálculo automático** del porcentaje por dimensión y del índice global ponderado.
- ✅ **Criterio crítico** de rigor científico: veta el veredicto aunque el índice sea alto.
- ✅ **Diagnóstico y estrategia sugerida** para cada video evaluado (aula invertida, apoyo presencial guiado o reemplazo).
- ✅ **Modo de demostración (DEMO)**: carga un patrón de calificaciones de ejemplo para ver un resultado completo sin calificar un video real.
- ✅ **Gráfica de resultados** por dimensión en la pestaña Resultados.
- ✅ **Historial local persistente**: las evaluaciones se conservan en el navegador aunque se cierre la página.
- ✅ **Exportación a CSV** (UTF-8): una fila por evaluación, con el porcentaje de cada dimensión y los 27 puntajes; abre en Excel u hojas de cálculo.
- ✅ **Diagnóstico imprimible** y exportable, para anexarlo a la planeación didáctica.
- ✅ **Privacidad por diseño**: los datos viven solo en el navegador del docente; la aplicación no envía información a ningún servidor.
- ✅ **Protección de los CSV**: los textos que empiezan con `=`, `+`, `-` o `@` se escriben con apóstrofo inicial para evitar la ejecución de fórmulas al abrirlos en Excel, y el archivo lleva marca BOM UTF-8 para que los acentos se lean bien.

---

## 5. Guía de uso

### 5.1 Flujo básico

1. **Abre** el archivo `index.html` en el navegador (doble clic). Se abre en la pestaña **Evaluador**.
2. **Registra** los datos del video que vas a valorar.
3. **Califica** los 27 criterios en la escala de 1 a 4, apoyándote en los descriptores de cada nivel.
4. **Consulta** la pestaña **Resultados**: índice global, diagnóstico por dimensión y estrategia sugerida.
5. **Guarda** la evaluación en el historial.
6. **Respalda** tu historial con **Exportar CSV** desde la pestaña Historial.

### 5.2 Controles interactivos

| Control | Efecto |
|---------|--------|
| **Pestaña Evaluador** | Formulario de datos del video y calificación de los 27 criterios. |
| **DEMO** | Carga el patrón de demostración (calificaciones 4-3-4-3-3 por dimensión) para ver un resultado completo de ejemplo. |
| **Pestaña Resultados** | Muestra el índice global, el veredicto, la gráfica por dimensión, el diagnóstico y la estrategia sugerida. |
| **Pestaña Rúbrica** | Muestra los niveles de desempeño, la matriz de criterios con su fuente y las referencias. |
| **Guardar en historial** | Conserva la evaluación en este navegador. |
| **Pestaña Historial** | Lista las evaluaciones guardadas; permite volver a verlas o eliminarlas. |
| **Exportar CSV** | Descarga el historial completo como respaldo (UTF-8, una fila por evaluación). |

### 5.3 Ejemplo guiado

1. Abre la aplicación y pulsa **DEMO**: se carga el patrón de demostración de la herramienta.
2. Ve a **Resultados**: el índice es **85.1 %** y el veredicto **«Muy recomendable»**. Son los mismos valores del ejemplo verificado del manual de usuario: los cálculos de la aplicación reproducen el cálculo manual de la rúbrica. (Los datos DEMO son ficticios; no son evaluaciones reales.)
3. Regresa al **Evaluador** y baja el criterio **«Rigor científico y actualización»** a **1**. Aunque el índice se mantenga alto, el veredicto cambia a **«No recomendable»**: acabas de ver la regla del criterio crítico en acción.
4. Guarda la evaluación en el historial y expórtala a CSV para ver su fila con los porcentajes por dimensión y los 27 puntajes.

### 5.4 Cómo leer el resultado

| Resultado | Significado | Qué hacer |
|-----------|-------------|-----------|
| **Muy recomendable** (≥ 80 %) | El video cumple los criterios con nivel alto en las cinco dimensiones. | Asignarlo, por ejemplo en aula invertida. |
| **Recomendable con apoyo docente** (65–79.9 %) | El video sirve, pero tiene dimensiones por reforzar o corregir. | Verlo en clase con acompañamiento y atender los criterios bajos que marca el diagnóstico. |
| **No recomendable** (< 65 %) | El video no alcanza el nivel mínimo de calidad. | Reemplazarlo por otro recurso. |
| **No recomendable por criterio crítico** | El índice puede ser alto, pero «Rigor científico y actualización» quedó en 1 o 2. | Reemplazarlo: un video con errores matemáticos no se compensa con buena producción. |

El diagnóstico por dimensión indica **qué** corregir: la dimensión con menor porcentaje y sus criterios más bajos son la guía para decidir el apoyo o el reemplazo.

### 5.5 Registros y archivos CSV

| Registro | Contenido | Cómo se guarda |
|----------|-----------|----------------|
| **Historial de evaluaciones** | Cada evaluación guardada: datos del video, los 27 puntajes, el porcentaje por dimensión, el índice global y el veredicto. Se conserva en el navegador aunque se cierre la página. | **Guardar en historial** (pestaña Evaluador) · se consulta y depura en la pestaña **Historial** |
| **Respaldo CSV** | Todo el historial en una tabla: una fila por evaluación, el porcentaje de cada dimensión y los 27 puntajes. | **Exportar CSV** (pestaña Historial) → archivo UTF-8 que abre en Excel u hojas de cálculo |

**Respaldo y cambio de equipo.** El historial vive en el navegador y el equipo donde se guardó: no se sincroniza entre dispositivos. Antes de cambiar de equipo o de navegador, exporta el CSV. Si llega una nueva versión del archivo de la aplicación, el historial se conserva al abrir la nueva versión desde la misma ubicación y el mismo navegador.

---

## 6. Arquitectura del proyecto

El proyecto es deliberadamente mínimo: **un solo archivo HTML** que contiene la estructura, los estilos, los datos de la rúbrica, la lógica de cálculo y la biblioteca de gráficas. Debe conservarse junto a su documentación:

```text
EduVideo/
├── Index.html    # La aplicación principal
├── styles.css    # Hoja de estilos
├── /js
├── /data
├── /scripts
├── README.md                             # Este documento
└── LICENSE                               # Texto de la licencia
```

### 6.1 Index.html

El archivo se organiza su contenido en: la **interfaz** de cuatro pestañas (Evaluador, Resultados, Rúbrica, Historial), los **datos de la rúbrica** (los 27 criterios con su dimensión, sus descriptores de nivel y su fuente), la **lógica de cálculo** (porcentajes por dimensión, índice ponderado, regla del criterio crítico y umbrales) y el **historial** sobre el almacenamiento local del navegador. Que todo viva en un archivo hace que la herramienta se pueda compartir por correo o memoria USB y funcionar en cualquier equipo, sin instalación.

### 6.2 Los datos de la rúbrica en el código

Cada criterio está registrado con su dimensión y su clave (c = curricular, t = técnica, p = pedagógica, d = didáctica, a = accesibilidad), sus niveles de desempeño y su fuente. Los **pesos** (20/20/25/20/15), los **umbrales** (80 % y 65 %) y la identidad del **criterio crítico** son constantes del cálculo: cambiar la rúbrica es cambiar esos datos, no la interfaz. El patrón **DEMO** (4-3-4-3-3) también vive en el código como datos de demostración.

### 6.3 Flujo de datos

```text
Datos del video ──► Calificaciones (27 criterios, 1–4) ──► % por dimensión ──► Índice ponderado
                                                                                    │
              Veredicto + estrategia ◄── Regla del criterio crítico ◄───────────────┘
                        │
                        └──► Historial local ──► Exportar CSV (respaldo)
```

El cálculo es una función directa de las 27 calificaciones: no hay estado oculto. La regla del criterio crítico se aplica **después** del índice y puede cambiar el veredicto, nunca el índice.

### 6.4 Estado y almacenamiento local

El único estado persistente es el **historial de evaluaciones**, guardado en el `localStorage` del navegador. No hay base de datos, servidor ni cuentas: cada docente conserva **su propio** historial en su equipo. La contrapartida es que el historial no se comparte ni se sincroniza; el mecanismo de respaldo y traslado es la exportación a CSV.

---

## 7. Interfaz y salidas visuales

La aplicación se compone de cuatro pestañas:

- **Evaluador:** datos del video y la rejilla de calificación de los 27 criterios, agrupados por dimensión.
- **Resultados:** el índice global con su veredicto, la gráfica de barras por dimensión, el diagnóstico con los criterios por corregir y la estrategia sugerida.
- **Rúbrica:** la matriz completa de criterios con niveles de desempeño, fuente de cada criterio y referencias — la misma rúbrica del Anexo A del informe del proyecto.
- **Historial:** la lista de evaluaciones guardadas en ese navegador, con acceso a cada resultado y a la exportación CSV.

**Código de veredictos:**

| Veredicto | Significado |
|-----------|-------------|
| **Muy recomendable** | Índice ≥ 80 % y criterio crítico en 3–4. |
| **Recomendable con apoyo docente** | Índice entre 65 % y 79.9 % y criterio crítico en 3–4. |
| **No recomendable** | Índice < 65 %, o criterio crítico en 1–2 con cualquier índice. |

La pantalla de Resultados con los datos DEMO (índice 85.1 %, «Muy recomendable») es la salida de referencia para comprobar que una copia de la aplicación calcula correctamente.

---

## 8. Instalación y ejecución

**No requiere instalación ni servidor.**

### Servir local
```bash
git clone https://github.com/jcteacher-lab/eduvideo.git
cd eduvideo
python3 -m http.server 8000
# Luego abre en tu navegador:
http://localhost:8000
```
---

## 9. Compatibilidad

La aplicación usa HTML, CSS y JavaScript actuales, la biblioteca Chart.js (embebida en el propio archivo) para las gráficas, `localStorage` para el historial y `Blob` para la descarga del CSV. Está pensada para las versiones actuales de Chrome, Edge, Firefox y Safari, de escritorio y móvil, y funciona **sin conexión a internet**.

Si el navegador bloquea el almacenamiento local (por ejemplo, en algunos modos de navegación privada), la aplicación calcula y muestra resultados, pero el historial no se conserva al cerrar la página.

---

## 10. Limitaciones conocidas

- La rúbrica es una **adaptación** de instrumentos previos (Romero-Tena et al., 2017; Ratnayake et al., 2019), no un instrumento nuevo: sus valores de confiabilidad originales (por ejemplo, el α = 0.92 reportado por Romero-Tena et al.) corresponden a **su** instrumento y no a esta versión.
- El **historial es local** a un navegador y un equipo: no existe catálogo compartido entre docentes ni sincronización; el respaldo es el CSV exportado.
- Los **datos DEMO son ficticios**: sirven para explorar la aplicación y verificar sus cálculos, no son evaluaciones reales.
- La rúbrica valora el **video como recurso**, no su efecto en el aprendizaje del alumnado, que requeriría otro diseño de estudio.
- El archivo pesa **aprox. 500 KB** porque la biblioteca de gráficas va embebida; es el costo de funcionar sin conexión en un solo archivo.
- La escala es de **1 a 4 sin punto cero**: por eso el índice mínimo posible es 25 % y no 0 %.

---

## 11. Posibles extensiones

- Completar la validación (juicio de expertos y piloto de 300 evaluaciones) y publicar los resultados de confiabilidad y acuerdo.
- Publicar la herramienta en línea (GitHub Pages) y enlazarla con código QR desde el cartel del proyecto.
- Importar el CSV de respaldo para restaurar el historial en otro equipo.
- Versiones de la rúbrica para otras asignaturas, ajustando la dimensión didáctica.
- Un catálogo institucional compartido de videos ya evaluados, con el historial de cada docente como aporte.
- Analizador de resultados del piloto: cálculo de alfa de Cronbach e ICC directamente desde el CSV exportado.

---

## 12. Referencias

- DGETI. (2026). *Convocatoria y Guía de Operación, Exhibición, Seguridad y Evaluación del XXIX Concurso Nacional de Prototipos y Proyectos de Emprendimiento 2027*. Secretaría de Educación Pública.
- Hernández-Sampieri, R. y Mendoza Torres, C. P. (2018). *Metodología de la investigación: Las rutas cuantitativa, cualitativa y mixta*. McGraw-Hill Education.
- Malvasi, V. y Hueso Romero, J. (2023). Análisis y evaluación de videos educativos de YouTube como recurso para la asignatura de Matemáticas en Secundaria. *Papeles, 15*(30), e1431.
- Mayer, R. E. (2021). *Multimedia learning* (3.ª ed.). Cambridge University Press.
- Noetel, M. et al. (2022). Multimedia design for learning: An overview of reviews with meta-meta-analysis. *Review of Educational Research, 92*(3), 413–454.
- Panadero, E., Jonsson, A., Pinedo, L. y Fernández-Castilla, B. (2023). Effects of rubrics on academic performance, self-regulated learning, and self-efficacy: A meta-analytic review. *Educational Psychology Review, 35*(4), Article 113.
- Ratnayake, I., Bruder, R., Johlke, F. y Feldt-Caesar, N. (2019). Quality criteria for teachers to choose video tutorials for different learning situations. *EDULEARN19 Proceedings*, 3669–3674.
- Romero-Tena, R., Ríos-Vázquez, A. y Román-Graván, P. (2017). YouTube: Evaluación de un catálogo social de videos didácticos de matemáticas de calidad. *Prisma Social*, (18), 515–539.
- MDN Web Docs. [Web Storage API (localStorage)](https://developer.mozilla.org/es/docs/Web/API/Web_Storage_API).

---

## 13. Licencia

Este proyecto se distribuye bajo la licencia **GNU General Public License v3.0** (GPL-3.0). Puedes usar, estudiar, modificar y redistribuir el código, siempre que las obras derivadas se distribuyan bajo la misma licencia.

El texto completo está en el archivo [`LICENSE`](LICENSE) de este repositorio y en <https://www.gnu.org/licenses/gpl-3.0.html>.

---

## 14. Proyectos relacionados

- [**Simulador del Perceptrón · Mark I (1958)**](https://jcteacher-lab.github.io/MarkI/) — Réplica didáctica e interactiva de la máquina de Frank Rosenblatt: retina de 400 fotoceldas, viaje animado de la señal, entrenamiento automático y 96 potenciómetros ajustables a mano.
- [**Simulador del Sistema Solar**](https://jcteacher-lab.github.io/sistemasolar/) — Simulador interactivo del Sistema Solar con órbitas keplerianas reales (elementos J2000), panel de datos físicos y guía de ejercicios en LaTeX.
- [**Simulador de Tiro Parabólico**](https://jcteacher-lab.github.io/tiroparabolico) — Simulador educativo de movimiento de proyectiles con Canvas 2D.
- [**Analizador de parábolas**](https://github.com/jcteacher-lab/analizadordeparabolas) — Herramienta didáctica para explorar la parábola: cambia a, h y k con deslizadores y observa cómo se traslada el vértice.
- [**Graficador dinámico de parábolas**](https://github.com/jcteacher-lab/Graficador_dinamico_parabolas) — Simulador educativo que construye la gráfica y la ecuación de una parábola a partir de sus elementos geométricos: Vértice, Foco y Directriz.

---

> *"La gente aprende mejor de las palabras y las imágenes que de las palabras solas."* — Principio multimedia de Richard E. Mayer
