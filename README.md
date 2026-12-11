# EduVideo · Rúbrica digital para evaluar videos educativos

Herramienta web que aplica una rúbrica de **27 criterios** para evaluar videos educativos de matemáticas de YouTube y TikTok: calcula un índice ponderado, emite un diagnóstico y sugiere una estrategia didáctica. Es un **sitio estático modular** (HTML, CSS y JavaScript, sin servidor propio ni cuentas); la versión publicada funciona en línea y, servida localmente, también sin conexión, salvo las gráficas, cuya biblioteca se carga desde un CDN.

**Eduvideo en línea -->** https://jcteacher-lab.github.io/eduvideo/

📋 **Prototipo DD644** · XXIX Concurso Nacional de Prototipos y Proyectos de Emprendimiento 2027 (DGETI) · Categoría Docente — Prototipo didáctico · CBTis 161 «Gral. Ignacio López Rayón»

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

**EduVideo** es el prototipo didáctico **DD644**: una rúbrica de **cinco dimensiones y 27 criterios**, adaptada del instrumento de Romero-Tena et al. (2017) y de los criterios de calidad de Ratnayake et al. (2019), junto con su herramienta digital. Nace de un problema cotidiano: cuando un docente de matemáticas busca un video para reforzar un tema, se enfrenta a miles de resultados sin una forma sistemática de saber cuáles son correctos, pertinentes y accesibles; la disponibilidad y la popularidad de un video no garantizan su calidad educativa.

El docente califica el video criterio por criterio en una **escala de 1 a 4** con niveles de desempeño descritos. La herramienta calcula el porcentaje de cada dimensión y un **índice global ponderado** (de 25 % a 100 %), aplica la regla del **criterio crítico** de rigor científico y emite un **diagnóstico** con una **estrategia didáctica sugerida**: aula invertida, apoyo presencial guiado o reemplazo del video.

> **Versión beta:** la herramienta está verificada funcionalmente (sus cálculos reproducen el cálculo manual de la rúbrica), pero la validación del instrumento —juicio de expertos y aplicación piloto para medir su confiabilidad— está **en curso** (diciembre de 2026 a marzo de 2027, antes de la fase estatal del concurso). Los datos de demostración que trae la aplicación son ficticios.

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

El diseño de la validación contempla a **6 docentes de matemáticas del CBTis 161** evaluando los **mismos 50 videos** de YouTube y TikTok, seleccionados por muestreo intencional (**300 evaluaciones**), más la validación de contenido por **juicio de expertos**. Esta aplicación corresponde a la fase beta del prototipo (diciembre de 2026 a marzo de 2027) y sus resultados alimentarán la fase estatal del concurso. Hasta completarla, H1 no puede aceptarse ni rechazarse.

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
- ✅ **Dos modos de evaluación**: docente (rúbrica completa de 27 criterios) y estudiante (formulario breve de experiencia de 5 ítems, que se guarda aparte y **no** forma parte del índice oficial).
- ✅ **Ficha pedagógica opcional**: progresión de aprendizaje, semestre, uso sugerido, conocimientos previos y si el video ya se usó en clase.
- ✅ **Catálogo de materiales recomendados**: aparecen los materiales con al menos 2 evaluaciones docentes aprobadas y autorizadas, con su índice mediano y señales de desacuerdo entre evaluadores o de vigencia vencida (12 meses).
- ✅ **Estadísticas**: conteos por estado, tema y mes, promedio por dimensión y distribución de dictámenes.
- ✅ **Moderación local (demostrativa)**: flujo de estados —pendiente, aprobada, requiere corrección, rechazada, retirada— con motivo y registro de cambios; sin servidor, cada navegador modera únicamente sus propios datos.
- ✅ **Importación de CSV** con vista previa (fusionar con los datos actuales o reemplazarlos) y **CSV anónimo para investigación**, con identificadores sustituidos por códigos con hash.
- ✅ **Vinculación de un archivo CSV** (Chrome/Edge): cada cambio se guarda automáticamente en el archivo elegido mientras la página está abierta.
- ✅ **Datos de demostración**: 30 registros ficticios (`data/demo.csv`) que se cargan al primer uso y pueden restaurarse desde Moderación.
- ✅ **Continuidad entre versiones**: al primer uso se migran las evaluaciones guardadas por la versión anterior (archivo único v2) y los cambios se sincronizan entre las pestañas abiertas del mismo navegador.

---

## 5. Guía de uso

### 5.1 Flujo básico

1. **Abre** la aplicación: en línea, en <https://jcteacher-lab.github.io/eduvideo/>, o sirve la carpeta del proyecto con un servidor local (véase §8). Se abre en la pestaña **Evaluador**. (Abrir `index.html` con doble clic funciona solo en parte: el navegador bloquea la carga de los datos de demostración.)
2. **Registra** los datos del video que vas a valorar.
3. **Califica** los 27 criterios en la escala de 1 a 4, apoyándote en los descriptores de cada nivel.
4. **Consulta** la pestaña **Resultados**: índice global, diagnóstico por dimensión y estrategia sugerida.
5. **Guarda** la evaluación con **Guardar evaluación** (queda como pendiente de moderación).
6. **Respalda** tu historial con **Guardar CSV** desde la pestaña **Datos y CSV**.

### 5.2 Controles interactivos

| Control | Efecto |
|---------|--------|
| **Pestaña Evaluador** | Formulario de datos del video, ficha pedagógica y calificación de los 27 criterios. |
| **Modo estudiante** | Formulario breve de experiencia (5 ítems); se guarda aparte y no entra al índice oficial del video. |
| **Cargar ejemplo (DEMO)** | Carga el patrón de demostración (calificaciones 4-3-4-3-3) para ver un resultado completo de ejemplo. |
| **Pestaña Resultados** | Muestra el índice global, el veredicto, las gráficas por dimensión, el diagnóstico y la estrategia sugerida. |
| **Pestaña Catálogo** | Materiales publicables (al menos 2 evaluaciones docentes aprobadas y autorizadas) con su índice mediano. |
| **Pestaña Estadísticas** | Conteos por estado, tema y mes; promedio por dimensión y distribución de dictámenes. |
| **Pestaña Moderación** | Cambia el estado de cada evaluación (con motivo cuando aplica) y con ello su publicación en el catálogo. Moderación local, solo demostrativa. |
| **Pestaña Rúbrica** | Muestra los niveles de desempeño, la matriz de criterios con su fuente, la guía de calibración, las reglas de publicación y las referencias. |
| **Guardar evaluación** | Conserva la evaluación en este navegador, como pendiente de moderación. |
| **Pestaña Datos y CSV** | Lista las evaluaciones guardadas; permite verlas o eliminarlas, cargar un CSV y guardar respaldos. |
| **Guardar CSV / CSV anónimo** | Descarga el historial completo como respaldo (UTF-8, una fila por evaluación) o una versión anonimizada para investigación. |
| **Vincular archivo** | En Chrome/Edge, guarda automáticamente cada cambio en un archivo CSV elegido. |

### 5.3 Ejemplo guiado

1. Abre la aplicación y pulsa **Cargar ejemplo (DEMO)**: se carga el patrón de demostración de la herramienta.
2. Ve a **Resultados**: el índice es **85.1 %** y el veredicto **«Muy recomendable»**. Son los mismos valores del ejemplo verificado del manual de usuario: los cálculos de la aplicación reproducen el cálculo manual de la rúbrica. (Los datos DEMO son ficticios; no son evaluaciones reales.)
3. Regresa al **Evaluador** y baja el criterio **«Rigor científico y actualización»** a **1**. Aunque el índice se mantenga alto, el veredicto cambia a **«No recomendable»**: acabas de ver la regla del criterio crítico en acción.
4. Guarda la evaluación y expórtala a CSV para ver su fila con los porcentajes por dimensión y los 27 puntajes.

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
| **Historial de evaluaciones** | Cada evaluación guardada: datos del video, los 27 puntajes, el porcentaje por dimensión, el índice global y el veredicto. Se conserva en el navegador aunque se cierre la página. | **Guardar evaluación** (pestaña Resultados) · se consulta y depura en la pestaña **Datos y CSV** |
| **Respaldo CSV** | Todo el historial en una tabla: una fila por evaluación, el porcentaje de cada dimensión y los 27 puntajes. | **Guardar CSV** (pestaña Datos y CSV) → archivo UTF-8 que abre en Excel u hojas de cálculo |
| **CSV anónimo** | La misma información sin alias ni enlaces: identificadores con hash, para compartir datos con fines de investigación. | **CSV anónimo para investigación** (pestaña Datos y CSV) |

**Respaldo y cambio de equipo.** El historial vive en el navegador y el equipo donde se guardó: no se sincroniza entre dispositivos. Antes de cambiar de equipo o de navegador, exporta el CSV. Al primer uso, la aplicación migra automáticamente las evaluaciones que la versión anterior (archivo único v2) hubiera guardado en el mismo navegador.

---

## 6. Arquitectura del proyecto

El proyecto es un **sitio estático modular**: un `index.html` con la estructura de las siete pestañas, una hoja de estilos y doce módulos JavaScript que se cargan en orden, sin paso de compilación. Debe conservarse junto a su documentación:

```text
eduvideo/
├── index.html               # Estructura: las siete pestañas
├── styles.css               # Hoja de estilos
├── js/                      # Módulos de la aplicación
│   ├── data.js              # La rúbrica: dimensiones, criterios, niveles, umbrales
│   ├── core.js              # Núcleo de cálculo (funciones puras, sin DOM)
│   ├── csv.js               # Importación y exportación CSV
│   ├── config.js            # Catálogos y constantes (temas, estados, clave local)
│   ├── state.js             # Estado en memoria y arranque del núcleo
│   ├── storage.js           # Persistencia, migración v2 y sincronización entre pestañas
│   ├── utils.js             # Utilidades de DOM, escape HTML y cálculo memoizado
│   ├── ui-form.js           # Formulario del evaluador y del estudiante
│   ├── ui-results.js        # Informe pedagógico individual y gráficas
│   ├── ui-views.js          # Catálogo, estadísticas, moderación, rúbrica e historial
│   ├── ui-io.js             # Descarga/carga de CSV y vinculación de archivo
│   ├── app.js               # Arranque y cableado de controles
│   └── test/                # Pruebas del núcleo (node --test)
├── data/demo.csv            # 30 registros ficticios de demostración
├── scripts/compute-sri.sh   # Utilidad para calcular el hash SRI de Chart.js
├── site.webmanifest         # Manifiesto web (PWA en preparación, véase §10)
├── favicon.svg · favicon.ico · *.png   # Íconos
├── README.md                # Este documento
└── LICENSE                  # Texto de la licencia
```

### 6.1 Organización modular

La **interfaz** vive en `index.html` (Evaluador, Resultados, Catálogo, Estadísticas, Moderación, Rúbrica, Datos y CSV) y `styles.css`. Los **datos de la rúbrica** están en `js/data.js`; el **cálculo**, en `js/core.js`, un módulo de funciones puras que también corre en Node.js para las pruebas automatizadas (`js/test/`); la **persistencia**, en `js/storage.js`, y la **entrada/salida CSV**, en `js/csv.js` y `js/ui-io.js`.

Dos recursos se cargan en tiempo de ejecución: la biblioteca de gráficas **Chart.js 4.4.7**, desde el CDN de jsDelivr (sin conexión, las gráficas simplemente no se dibujan y el resto de la aplicación sigue funcionando), y el archivo `data/demo.csv`, que se descarga al primer uso. Por eso la aplicación debe servirse por http(s): con `file://` el navegador bloquea esa descarga.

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

El único estado persistente es el **historial de evaluaciones**, guardado en el `localStorage` del navegador (clave interna `eduvideo_dd644_v3`, esquema 3; al primer uso se migran las evaluaciones de la clave anterior, `eduvideo_dd644_v2`). Los cambios se propagan entre las pestañas abiertas del mismo navegador. No hay base de datos, servidor ni cuentas: cada docente conserva **su propio** historial en su equipo. La contrapartida es que el historial no se comparte ni se sincroniza; el mecanismo de respaldo y traslado es la exportación a CSV.

---

## 7. Interfaz y salidas visuales

La aplicación se compone de siete pestañas:

- **Evaluador:** datos del video, ficha pedagógica opcional y la rejilla de calificación de los 27 criterios, agrupados por dimensión; en modo estudiante, el formulario breve de experiencia (5 ítems).
- **Resultados:** el índice global con su veredicto, las gráficas (radar y barras) por dimensión, el diagnóstico con los criterios por corregir y la estrategia sugerida.
- **Catálogo:** materiales con al menos 2 evaluaciones docentes aprobadas y autorizadas, con índice mediano, rango y señales de desacuerdo, vigencia vencida o criterio crítico.
- **Estadísticas:** conteos por estado de moderación, tema y mes, promedio por dimensión, distribución de dictámenes y uso en clase.
- **Moderación:** cambio de estado de cada evaluación, con motivo obligatorio al rechazar, pedir corrección o retirar, y registro de cambios. Es local y demostrativa (véase §10).
- **Rúbrica:** la matriz completa de criterios con niveles de desempeño, fuente de cada criterio y referencias — la misma rúbrica del Anexo A del informe del proyecto —, más la guía breve de calibración entre evaluadores y las reglas de publicación del catálogo.
- **Datos y CSV:** la lista de evaluaciones guardadas en ese navegador, la carga de archivos CSV (con vista previa para fusionar o reemplazar), el respaldo CSV, el CSV anónimo para investigación y la vinculación de un archivo CSV en Chrome/Edge.

**Código de veredictos:**

| Veredicto | Significado |
|-----------|-------------|
| **Muy recomendable** | Índice ≥ 80 % y criterio crítico en 3–4. |
| **Recomendable con apoyo docente** | Índice entre 65 % y 79.9 % y criterio crítico en 3–4. |
| **No recomendable** | Índice < 65 %, o criterio crítico en 1–2 con cualquier índice. |

La pantalla de Resultados con los datos DEMO (índice 85.1 %, «Muy recomendable») es la salida de referencia para comprobar que una copia de la aplicación calcula correctamente.

---

## 8. Instalación y ejecución

**No requiere instalación.**

**En línea (recomendado):** abre <https://jcteacher-lab.github.io/eduvideo/>.

### Servir local

```bash
git clone https://github.com/jcteacher-lab/eduvideo.git
cd eduvideo
python3 -m http.server 8000
# Luego abre en tu navegador:
http://localhost:8000
```

**Nota:** abrir `index.html` con doble clic (`file://`) no basta: el navegador bloquea la descarga de `data/demo.csv`, así que no se cargan los registros de demostración. Usa la versión en línea o el servidor local.

---

## 9. Compatibilidad

La aplicación usa HTML, CSS y JavaScript actuales, `localStorage` para el historial y `Blob` para la descarga del CSV. La biblioteca **Chart.js se carga desde el CDN** de jsDelivr: sin conexión a internet las gráficas no se dibujan, pero el cálculo, el catálogo, la moderación y el historial siguen funcionando. La vinculación automática de un archivo CSV usa la File System Access API, disponible solo en Chrome y Edge; en otros navegadores se usa «Guardar CSV». Está pensada para las versiones actuales de Chrome, Edge, Firefox y Safari, de escritorio y móvil.

Si el navegador bloquea el almacenamiento local (por ejemplo, en algunos modos de navegación privada), la aplicación calcula y muestra resultados, pero el historial no se conserva al cerrar la página.

---

## 10. Limitaciones conocidas

- Es una **versión beta** (la propia aplicación se presenta como DEMO): la confiabilidad del instrumento (alfa de Cronbach e ICC) y la validación de contenido por jueces expertos están **en curso**; los pesos por dimensión y los umbrales de decisión son decisiones de diseño aún sin validar empíricamente.
- La rúbrica es una **adaptación** de instrumentos previos (Romero-Tena et al., 2017; Ratnayake et al., 2019), no un instrumento nuevo: sus valores de confiabilidad originales (por ejemplo, el α = 0.92 reportado por Romero-Tena et al.) corresponden a **su** instrumento y no a esta versión.
- El **historial es local** a un navegador y un equipo: no existe catálogo compartido entre docentes ni sincronización; el respaldo es el CSV exportado.
- Los **datos DEMO son ficticios**: sirven para explorar la aplicación y verificar sus cálculos, no son evaluaciones reales.
- La rúbrica valora el **video como recurso**, no su efecto en el aprendizaje del alumnado, que requeriría otro diseño de estudio.
- Las **gráficas dependen del CDN** de Chart.js: el atributo de integridad (SRI) está **pendiente de aplicar** —el repositorio incluye `scripts/compute-sri.sh` para calcularlo— y sin conexión a internet las gráficas no se dibujan.
- La **PWA está en preparación**: el repositorio incluye el manifiesto web y los íconos, pero el manifiesto aún no se enlaza desde `index.html`, sus nombres son provisionales, las rutas de sus íconos son absolutas y no hay *service worker*; por ahora la aplicación **no es instalable** ni funciona por completo sin conexión.
- La **moderación es local y demostrativa**: sin servidor ni cuentas, cualquier persona puede aprobar, corregir o retirar evaluaciones **de su propio navegador**; no es un mecanismo de autorización real entre docentes.
- Con `file://` (doble clic sobre `index.html`) **no se cargan los datos de demostración**, porque el navegador bloquea la descarga de `data/demo.csv`.
- La escala es de **1 a 4 sin punto cero**: por eso el índice mínimo posible es 25 % y no 0 %.

---

## 11. Posibles extensiones

- Completar la validación (juicio de expertos y piloto de 300 evaluaciones) y publicar los resultados de confiabilidad y acuerdo.
- Enlazar la versión en línea con un código QR desde el cartel del proyecto.
- Completar la PWA: enlazar el manifiesto, corregir sus nombres y rutas, y añadir un *service worker* para trabajar sin conexión.
- Aplicar el atributo de integridad (SRI) a la biblioteca de gráficas cargada desde el CDN.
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
