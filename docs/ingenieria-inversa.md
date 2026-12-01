# Ingeniería inversa · <LinkedIn>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- ¿Qué etiquetas semánticas usa (`header`, `nav`, `main`, `article`…)? ¿Cuáles faltan?
- ¿Cómo está organizado el layout (Flexbox, Grid)?

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | |
| Color de fondo | |
| Tipografía de títulos | |
| Tipografía de texto | |
| Tamaño base del texto | |
| Espaciado típico | |
| Radio de bordes | |

## 3. Red (pestaña Network → Fetch/XHR)

- ¿Qué peticiones hace al cargar? ¿A qué URL?
- ¿Qué formato tienen los datos (JSON)? Pega un ejemplo resumido.
- ¿Qué pasa en la red cuando filtras o buscas?

## 4. Estado (pestaña Application)

- ¿Qué guarda en la URL (parámetros)?
- ¿Qué guarda en cookies y localStorage?

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original | Mi versión |
| --- | --- | --- |
| Rendimiento | | |
| Accesibilidad | | |
| Buenas prácticas | | |

## 6. Hallazgos

# Ingeniería Inversa — Sitio de Referencia: LinkedIn

- **URL analizada:** `https://www.linkedin.com/`
- **Resoluciones evaluadas:** `1280px` (Escritorio) y `375px` (Móvil)
- **Herramientas utilizadas:** Chrome DevTools (`Elements`, `Computed`, `Styles`, `Layout`, `Network`, `Lighthouse`)

- Captura de todos los Hallazgos "/docs/capturas".

## Hallazgo 01 — Arquitectura semántica HTML5 y macro-layout con CSS Grid y Flexbox (Estructura)

  * **Encabezado (`<header>`):**
     ![Hallazgo 01 - Contenedor Header y Grid Area]: Muestra la etiqueta <header> (669 × 52 px) posicionada mediante grid-area: global-bar-primary y reseteo de caja (box-sizing: border-box)
  * **Barra de navegación (`<nav>`):**
     ![Hallazgo 01 - Navegación y Media Queries]: Muestra el bloque <nav> (296 × 52 px) distribuido con flex: 1 y visibilidad responsiva controlada por @layer overrides (@media (min-width: 576px)).
  * **Elementos de navegación y accesibilidad (`<li>` / `<a>` / `<svg>`):**
    ![Hallazgo 01 - Ítems de navegación y atributos ARIA]: Detalla los ítems de navegación dentro de <li> > <a>, con aria-label descriptivo e iconos <svg> marcados con aria-hidden="true".   
  * **Área de contenido principal (`<main>`):**
    ![Hallazgo 01 - Contenedor Main Workspace]: Resalta el contenedor principal <main id="workspace" tabindex="-1"> (669 × 721 px) estructurado con CSS Grid dentro del contenedor #root.
  * **Pie de página (`<footer>`):**
    ![Hallazgo 01 - Contenedor Footer con Flexbox]: Muestra la etiqueta <footer> (654 × 48 px) organizada en fila flexible con salto de línea (display: flex, flex-wrap: wrap, justify-content: center).

## Hallazgo 02 — Diseño responsivo, reorganización de columnas y menú colapsable (Estructura y Responsividad)

  * **Vista Escritorio (`1280px`):**
    ![Hallazgo 02 - Distribución de 3 columnas en 1280px]: Vista de escritorio (1280 × 1459 px) con distribución de tres columnas y barra de búsqueda expandida.
  * **Vista Intermedia / Tablet:**
    ![Hallazgo 02 - Colapso a columna única y búsqueda compacta]: Vista intermedia donde el contenido pasa a una sola columna apilada y el campo de búsqueda se contrae a un botón de lupa.
    ![Hallazgo 02 - Menú hamburguesa y panel desplegable en 375px]: Vista móvil (375 × 686 px) con menú colapsable tipo hamburguesa (aria-label="Más", aria-expanded="true") que despliega las secciones en un menú flotante.
    

## Hallazgo 03 — Sistema cromático neutro, contraste tipográfico y soporte de temas (Sistema de Diseño)

  * **Superficies, bordes y texto base (`Computed` en `/jobs/`):**
    ![Hallazgo 03 - Valores computados de superficie, bordes y texto]: Muestra los valores computados del encabezado en /jobs/: fondo blanco puro (rgb(255, 255, 255)), texto en negro suavizado (rgba(0, 0, 0, 0.9)), borde divisor translúcido (rgba(140, 140, 140, 0.2)) y esquema de color claro (color-scheme: light).

  * **Color de acento primario y variantes de tema (`Computed` en `/feed/`):**
    ![Hallazgo 03 - Color de acento y variables de tema claro/oscuro]: Muestra el color de acento primario (rgb(10, 102, 194) / #0a66c2) y la conmutación dinámica de relleno entre modo claro (#0a66c2 con var(--svgDisplayLight)) y modo oscuro (#fff con var(--svgDisplayDark)).


## Hallazgo 04 — Base tipográfica en `<html>`, escalado con unidades `rem` y herencia (Sistema de Diseño)
   
 - ![Hallazgo 04 - Propiedades tipográficas computadas en el elemento raíz html]: El nodo raíz <html> establece una base de 10px para escalar toda la interfaz proporcionalmente en unidades rem, aplica font-family: inherit para propagar la tipografía nativa del sistema y bloquea el reescalado automático en móviles mediante text-size-adjust: 100%



## Hallazgo 05 — Sistema de espaciado, modelo de caja y anatomía de componentes (Sistema de Diseño)

  * **Modelo de caja y anatomía del botón de navegación (`48 × 52 px`):**

    ![Hallazgo 05 - Modelo de caja y Flexbox en botón de navegación]: Muestra el modelo de caja (48 × 52 px), la alineación Flexbox en columna (flex-direction: column) y el pseudo-elemento ::after de estado activo en los botones de navegación.
  * **Restricciones dimensionales y ancho máximo de contenedores (`rem`):**

    ![Hallazgo 05 - Dimensiones mínimas y max-width en contenedores]: Muestra las restricciones dimensionales (34 × 34 px con min-width/min-height), box-sizing: border-box y los límites de ancho máximo en unidades relativas (max-width: 56rem).
    
## Hallazgo 06 — Arquitectura responsiva móvil (`375px`), barra de navegación inferior y truncado progresivo (Diseño Responsivo)

 - ![Hallazgo 06 - Vista responsiva móvil 375px en perfil]: Al inspeccionar la vista de perfil (/in/yonasmoh/) a 375px × 636px en Chrome DevTools, se observa que la interfaz adapta su arquitectura para uso táctil reduciendo la cabecera superior a --global-nav-height: 48px (con avatar, buscador expandible #eef3f8 y mensajería) y trasladando las 5 rutas globales a una barra de navegación inferior fija (Bottom Tab Bar) que diferencia los iconos activos (--black-a90) de los inactivos (--black-a45), mientras reorganiza el perfil en una sola columna con botones de acción principales lado a lado (Seguir y Enviar mensaje) y aplica divulgación progresiva mediante truncado de texto (... Ver más) en bloques extensos como "Acerca de". Para nuestro proyecto en clon/, replicaremos esta experiencia mediante media queries (@media (max-width: 768px)) que transformen la navegación superior de 1280px en una cabecera compacta de 48px y un menú inferior fijo en 375px, incorporando además un control funcional de "Ver más" en JavaScript puro para expandir descripciones truncadas.


## Hallazgo 07 — Arquitectura de red, estrategia de caché y comunicación asíncrona (Red)


  * **Documentos HTML y tiempos de carga (`Network > Doc`):**

    ![Hallazgo 07 - Peticiones de documento y tiempos DOMContentLoaded y Load]: Filtro Doc con 8 / 453 peticiones, documento base feed/ de 115 kB (1.58 s), precarga (preload/?_bprMode=vanilla) y tiempos de DOMContentLoaded (8.35 s) y Load (8.52 s).
  * **Hojas de estilo moduladas y caché (`Network > CSS`):**
    ![Hallazgo 07 - Hojas de estilo con hash y almacenamiento en caché]: Filtro CSS con 20 hojas de estilo versionadas por hash (3,792 kB sin comprimir) servidas desde memory cache y disk cache entre 0 ms y 608 ms.
  * **Fragmentación de código JavaScript (`Network > JS`):**
    ![Hallazgo 07 - Carga de 74 paquetes JavaScript]: Filtro JS con 74 paquetes fragmentados mediante code splitting, acumulando 41,747 kB de recursos de script.
  * **Recursos gráficos y rastreadores externos (`Network > Img`):**
    ![Hallazgo 07 - Formatos gráficos y bloqueo de píxeles de terceros]: Filtro Img con 45 peticiones (svg+xml, jpeg, png y recursos en línea data:image/png;base64) junto a píxeles de rastreo publicitario bloqueados (blocked:other).
  * **Consumo de APIs GraphQL, REST y tiempo real (`Network > Fetch/XHR`):**
    ![Hallazgo 07 - Peticiones Fetch, XHR y EventSource]: Filtro Fetch/XHR con 916 peticiones acumuladas que combinan consultas graphql, endpoints REST (voyager-web-feed), configuración inicial (app-config) y flujo en tiempo real (eventsource).
    
## Hallazgo 08 — Auditoría de rendimiento, accesibilidad, mejores prácticas y SEO (Lighthouse)

  * **Primera ejecución de Lighthouse (`20:31:39`):**
    ![Hallazgo 08 - Primera auditoría Lighthouse con error de traza en Performance]: Primera auditoría (20:31:39) con puntajes de Accessibility (92), Best Practices (100), SEO (92) y error de tiempo de espera en Performance (NO_NAVSTART).
  * **Segunda ejecución de Lighthouse (`20:33:41`):**
    ![Hallazgo 08 - Segunda auditoría Lighthouse y variación de puntajes]: Segunda auditoría (20:33:41) donde Accessibility (89), Best Practices (96) y SEO (83) descienden ligeramente tras la carga de contenido dinámico, manteniendo el bloqueo en Performance.

