# PRD · <Nombre de tu producto>

> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo | Valor |
| --- | --- |
| Alumno | |
| Proyecto n.º | |
| Sitio de referencia | |
| Compañero revisor | |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema

¿Qué problema real resuelve y a quién le duele? (3 a 5 líneas)

## 2. Usuarios

- **Usuario principal:** quién es, qué necesita, desde qué dispositivo entra.
- **Usuario secundario:**

## 3. Objetivo y métrica de éxito

Ejemplo: «Un bodeguero registra una venta en menos de 10 segundos».

## 4. Alcance del MVP

Entre 5 y 8 funcionalidades que SÍ entran este semestre.

1.
2.
3.

### Funcionalidades → carpetas de `src/` (screaming architecture)

Cada funcionalidad del alcance será una carpeta en `src/`. Nómbralas en inglés y en plural.

| Funcionalidad | Carpeta |
| --- | --- |
| Ejemplo: ventas | `src/sales` |
| | |

## 5. Fuera de alcance

Lo que NO vas a construir.

-

## 6. Requisitos funcionales

| ID | Requisito | Prioridad (alta, media, baja) |
| --- | --- | --- |
| RF-01 | | |
| RF-02 | | |

## 7. Requisitos no funcionales

- Responsive, móvil primero (375 px y 1280 px).
- Lighthouse ≥ 90 en Accesibilidad y Buenas prácticas.
- 0 errores en la consola del navegador.
- Funciona con 10.000 registros sin congelarse.

## 8. Modelo de datos

Diagrama entidad-relación y tablas PostgreSQL con tipos, claves y restricciones.
GitHub dibuja diagramas Mermaid; edita este ejemplo:

```mermaid
erDiagram
  CLIENTE ||--o{ PEDIDO : hace
  PEDIDO ||--|{ LINEA_PEDIDO : contiene
  PRODUCTO ||--o{ LINEA_PEDIDO : aparece_en
  CLIENTE {
    int id PK
    text nombre
    text telefono
  }
  PEDIDO {
    int id PK
    int cliente_id FK
    timestamptz creado_en
  }
```

## 9. Reto técnico distintivo

El que te tocó en el catálogo y cómo piensas resolverlo.

## 10. Riesgos y preguntas abiertas


## 11. Modelo Entidad-Relación (PostgreSQL)

El modelo relacional de **Enlace-portafolio** consta de **6 tablas** normalizadas y resuelve la relación **muchos a muchos (N:M)** entre proyectos y tecnologías mediante la tabla intermedia `PROJECT_TECHNOLOGIES`.

```mermaid
erDiagram
    PROFILES ||--o{ PROJECTS : "publica"
    PROFILES ||--o{ CONTACT_MESSAGES : "recibe"
    CATEGORIES ||--o{ PROJECTS : "clasifica"
    PROJECTS ||--o{ PROJECT_TECHNOLOGIES : "utiliza"
    TECHNOLOGIES ||--o{ PROJECT_TECHNOLOGIES : "asociada_a"

    PROFILES {
        serial id PK
        varchar full_name
        varchar headline
        text bio
        varchar email UK
        varchar github_url
        varchar linkedin_url
        timestamptz created_at
    }

    CATEGORIES {
        serial id PK
        varchar name UK
        varchar slug UK
    }

    PROJECTS {
        serial id PK
        int profile_id FK
        int category_id FK
        varchar title
        varchar slug UK
        text description
        varchar repo_url
        varchar demo_url
        varchar status
        boolean featured
        timestamptz created_at
        timestamptz updated_at
    }

    TECHNOLOGIES {
        serial id PK
        varchar name UK
        varchar category_type
    }

    PROJECT_TECHNOLOGIES {
        int project_id PK,FK
        int technology_id PK,FK
        varchar proficiency_level
    }

    CONTACT_MESSAGES {
        serial id PK
        int profile_id FK
        varchar sender_name
        varchar sender_email
        varchar subject
        text message
        boolean is_read
        timestamptz created_at
    }
```

### Descripción de entidades y relaciones
* **`PROFILES` (1) → `PROJECTS` (N):** Un perfil profesional publica múltiples proyectos del portafolio.
* **`CATEGORIES` (1) → `PROJECTS` (N):** Cada proyecto pertenece a una categoría temática (`Aplicaciones Web`, `APIs`, `Bases de Datos`, etc.).
* **`PROJECTS` (N) ↔ `TECHNOLOGIES` (M) vía `PROJECT_TECHNOLOGIES`:** Relación muchos a muchos con clave primaria compuesta `(project_id, technology_id)` y el atributo propio `proficiency_level`.
* **`PROFILES` (1) → `CONTACT_MESSAGES` (N):** Almacena los mensajes recibidos desde el formulario de contacto del portafolio. 

# Arquitectura de Software · Enlace-portafolio

## 1. Screaming Architecture (Organización por Dominio)
El directorio `src/` está estructurado por **funcionalidades de negocio** y no por capas técnicas horizontales (`controllers`, `models`, `services` o `routes`). Al abrir `src/` se identifica de inmediato qué resuelve **Enlace-portafolio** sin necesidad de inspeccionar archivos internos.

### Módulos funcionales en `src/`
* **`src/projects/`**: Gestión principal de los proyectos publicados en el portafolio (`project.model.ts`, `project.sql.ts`, `project.routes.ts`, `ProjectsPage.tsx`).
* **`src/profiles/`**: Administración del perfil profesional del desarrollador (`profile.model.ts`, `profile.sql.ts`, `profile.routes.ts`, `ProfilePage.tsx`).
* **`src/technologies/`**: Catálogo del stack técnico y su relación muchos a muchos con proyectos (`technology.model.ts`, `technology.sql.ts`, `technology.routes.ts`).
* **`src/categories/`**: Clasificación temática de los proyectos (`category.model.ts`, `category.sql.ts`).
* **`src/contact/`**: Recepción y consulta de mensajes enviados desde el formulario de contacto (`contact.model.ts`, `contact.sql.ts`, `contact.routes.ts`, `ContactForm.tsx`).
* **`src/shared/`**: Infraestructura transversal mínima (`db.ts` para la conexión a PostgreSQL y `logger.ts` para registros condicionales).

## 2. Reglas Arquitectónicas
1. **Prohibición de carpetas por capa técnica**: No se permiten directorios como `src/controllers`, `src/models`, `src/services` ni `src/routes`.
2. **Eliminación de código de ejemplo**: La carpeta de plantilla `src/tasks` fue eliminada y reemplazada por los dominios reales del producto.
3. **Cohesión vertical**: Cada carpeta de funcionalidad encapsula sus propios tipos (`*.model.ts`), consultas SQL (`*.sql.ts`), endpoints (`*.routes.ts`) y componentes visuales (`*.tsx`).
4. **Aislamiento entre dominios**: Los módulos funcionales no importan lógica interna de otros módulos; comparten únicamente la infraestructura de `src/shared/`.