# 💊 FarmaControl

**Sistema web para droguerías con asistente de inteligencia artificial.**
Proyecto final de la asignatura *Desarrollo de Apps asistido con IA*, Institución Universitaria Antonio José Camacho.
Línea de desarrollo: **3.28 Droguerías**.

Repositorio: **https://github.com/Diogenes1998/FarmaControl**

FarmaControl une en una sola aplicación:

- un **sitio público** con las 5 vistas que pide el proyecto: presentación, catálogo de productos, stack tecnológico, chat con IA y contacto, y propuesta de valor;
- el **sistema interno** de la droguería, con 3 vistas: recepción técnica de pedidos, inventario por lotes (FEFO) y gestión de lotes y no conformidades;
- un **asistente virtual ("Farmi")** conectado por API a **Google Gemini**, que conoce el catálogo real (MySQL) y la información del sitio.

> ℹ️ **Datos de ejemplo.** Los integrantes, sus fotos y sus redes son reales. Las experiencias laborales y los estudios de la vista *Stack* ([`frontend/src/data/equipo.js`](frontend/src/data/equipo.js)) y los datos de contacto de la droguería ([`frontend/src/data/sitio.js`](frontend/src/data/sitio.js)) son de ejemplo y están marcados con `// EJEMPLO`.

---

## Índice

1. [Equipo](#equipo)
2. [Cambios de la última semana](#cambios-de-la-última-semana)
3. [Tecnologías](#tecnologías)
4. [Partes del sistema y sus características](#partes-del-sistema-y-sus-características)
5. [Estructura del proyecto](#estructura-del-proyecto)
6. [Puesta en funcionamiento](#puesta-en-funcionamiento)
7. [Variables de entorno](#variables-de-entorno)
8. [Configuración de la API de Gemini](#configuración-de-la-api-de-gemini)
9. [Vistas del proyecto y sus requerimientos](#vistas-del-proyecto-y-sus-requerimientos)
10. [Funcionamiento del chat con IA](#funcionamiento-del-chat-con-ia)
11. [Conceptos académicos implementados](#conceptos-académicos-implementados)
12. [Pruebas](#pruebas)
13. [API REST](#api-rest)
14. [Seguridad](#seguridad)

---

## Equipo

| Integrante | Rol en el proyecto | GitHub |
|---|---|---|
| **Erika Andrea Erazo Rodriguez** | Catálogo de productos, propuesta de valor, formulario de contacto | [eerazo96](https://github.com/eerazo96) |
| **Diogenes Bermeo Sanchez** | Presentación, stack tecnológico, chat con IA e integración | [Diogenes1998](https://github.com/Diogenes1998) |

El trabajo se organizó con una rama por funcionalidad (`feature/...`, `docs/...`), integrada a `main` mediante *Pull Requests* (13 hasta el 2 de diciembre). Los mensajes de commit siguen el formato *Conventional Commits* (`feat:`, `fix:`, `test:`, `docs:`).

## Cambios de la última semana

Cambios del **30 de noviembre al 7 de diciembre de 2026**:

| Fecha | Pull Request | Cambio | Autor |
|---|---|---|---|
| 30 nov | #10 `docs/readme` | Primera versión del README: instalación, arquitectura, API REST y pruebas | Diogenes Bermeo |
| 2 dic | #11 `feature/chat-ia` | **Chat con IA**: configuración del modelo, prompt de sistema y contexto del asistente; cliente de Gemini con control del historial; endpoint `POST /api/chat` con límite de peticiones; ventana de chat con historial persistente; pruebas de formato y persistencia | Diogenes Bermeo |
| 2 dic | #12 `feature/formulario-contacto` | **Formulario de contacto**: validación de cada campo, pruebas de validación, vista de chat y contacto, y endpoint `POST /api/contacto` que vuelve a validar y guarda la solicitud en MySQL | Erika Erazo |
| 2 dic | #13 `feature/integracion` | **Integración final**: las 8 vistas, los proveedores de contexto (navegación y chat) y todas las rutas de la API conectadas en `App.jsx` y `server.js` | Diogenes Bermeo |
| 7 dic | Entrega final | `/api/productos` queda **solo de lectura** (el inventario solo cambia por Recepción técnica); enlace real del repositorio en las redes del sitio; este README actualizado con todas las vistas, sus requerimientos, las partes del sistema y la puesta en funcionamiento | Equipo |

## Tecnologías

| Capa | Tecnología | Uso |
|---|---|---|
| Frontend | **React 19** | Componentes, props y hooks (`useState`, `useEffect`, `useContext`, `useRef`, `useCallback`, `useMemo`) |
| Compilación | **Vite 8** | Servidor de desarrollo y compilación; reenvía `/api` a Express |
| Estilos | **Tailwind CSS 4** | Tokens propios (`farma-azul`, `farma-verde`, `farma-fondo`) y diseño responsive |
| Backend | **Node.js + Express 5** | API REST, validación en el servidor y puente seguro hacia la IA |
| Base de datos | **MySQL 8** (`mysql2`) | Productos, actas, lotes, historial y solicitudes de contacto, con transacciones |
| IA | **Google Gemini API** (Google AI Studio) | Modelo de lenguaje del asistente (por defecto `gemini-3.5-flash-lite`) |
| Calidad | **Vitest**, **Oxlint** | Pruebas unitarias y revisión de código |

## Partes del sistema y sus características

```mermaid
flowchart LR
    U[Usuario] --> R[Frontend<br/>React + Vite<br/>frontend/]
    R -- "fetch /api/..." --> E[Backend<br/>Express 5<br/>server.js]
    E -- "mysql2" --> M[(Base de datos<br/>MySQL drogueria_db)]
    E -- "POST generateContent<br/>API key en el servidor" --> G[Asistente IA<br/>Google Gemini API]
    G -- "respuesta + tokens usados" --> E
    E -- "JSON" --> R
```

Cada solicitud sigue el mismo camino: la pantalla llama a la API con `fetch`, una **ruta** la entrega a su **controlador**, el controlador usa los **servicios** para consultar MySQL o Gemini, y la respuesta vuelve en JSON.

### 1. Frontend (`frontend/`)

Lo que ve y usa la persona en el navegador.

- **Aplicación de una sola página** con **8 vistas**: 5 públicas y 3 del sistema interno.
- **Navegación por la URL** (`#/productos`): recargar la página o usar "Atrás" conserva la vista. La implementa `context/ProveedorNavegacion.jsx`, sin librerías externas.
- **47 componentes** de función organizados en 12 carpetas, una por sección más las piezas comunes (`layout/`, `ui/`).
- **Estado compartido con Context API**: `NavegacionContext` (vista abierta) y `ChatContext` (conversación con la IA).
- **Reglas del negocio como funciones puras** en `src/utils/`, con pruebas unitarias. El servidor reutiliza esos mismos archivos.
- **Validación en tiempo real**: el formulario de contacto bloquea caracteres no permitidos y la recepción técnica muestra un dictamen preliminar mientras se llena el formulario.
- **Diseño responsive y accesible**: tablas que pasan a tarjetas en celular, navegación con teclado, etiquetas `aria` y respeto por la opción "reducir movimiento".
- **Guardado automático** de borradores de actas 0,7 s después de la última tecla y envío de lo pendiente al cerrar la pestaña.

### 2. Backend (raíz del proyecto)

El servidor que guarda los datos y aplica las reglas.

- **API REST con Express 5**, organizada en `routes/` → `controllers/` → `servicios/`.
- **5 grupos de rutas**: inventario, recepciones, chat, contacto y productos (ver [API REST](#api-rest)).
- **Validación en el servidor con las mismas reglas del frontend** (`servicios/reglasCompartidas.js`): nadie puede aprobar un lote ni enviar un formulario inválido modificando la petición desde el navegador.
- **Transacciones**: cerrar un acta actualiza 5 tablas en una sola operación; si algo falla, no se guarda nada a medias.
- **Limitador de peticiones** (`middleware/limitador.js`): 15 mensajes por minuto en el chat y 5 envíos por minuto del formulario.
- **Errores claros en español** (`middleware/errores.js`), con la solución sugerida cuando falla MySQL.
- **Diagnóstico al arrancar** (`config/verificarConexion.js`): avisa si MySQL, las tablas o la API key de Gemini no están listas.
- En producción, **sirve la aplicación React compilada** en `/inventario/`.

### 3. Base de datos (`sql/`)

MySQL 8, base de datos `drogueria_db`, creada con tres scripts que se ejecutan en orden.

| Tabla | Qué guarda |
|---|---|
| `productos` | Catálogo: nombre, descripción, categoría, cajas en existencia, unidades por caja y precio por caja |
| `actas_recepcion` | Encabezado de cada recepción: proveedor, NIT, orden de compra, factura, responsables, estado (borrador o cerrada) y resumen |
| `items_recepcion` | Cada producto revisado dentro de un acta (un ítem es un lote recibido) con su evaluación |
| `lotes` | Cada lote ingresado: estado (disponible, cuarentena, rechazado o cerrado), dictamen, causales, vencimiento y disposición final |
| `historial_lotes` | Trazabilidad: cada decisión sobre un lote, con fecha, acción y responsable |
| `solicitudes_contacto` | Mensajes del formulario de contacto |

Un acta cerrada es un registro oficial: el servidor no permite borrarla, y la base de datos también la protege porque sus lotes dependen de ella.

### 4. Asistente con IA (`servicios/ia/`)

"Farmi", el asistente de la droguería, conectado a **Google Gemini** desde el servidor.

- La **API key** vive solo en `.env`; el navegador nunca habla directamente con Gemini.
- **Prompt de sistema** de 7 partes: identidad, objetivo, personalidad, reglas, restricciones, comportamiento y contexto.
- **No diagnostica, no da dosis ni recomienda medicamentos**: remite al químico farmacéutico o al médico, y ante una emergencia indica la línea 123.
- **Responde con datos reales**: el contexto se arma con la información del sitio y el catálogo actual de MySQL.
- **Optimización de tokens**: historial de 10 mensajes, contexto resumido, caché de 60 s y tope de salida (ver [Funcionamiento del chat con IA](#funcionamiento-del-chat-con-ia)).
- Si MySQL no responde, el chat sigue funcionando, aunque sin catálogo.

### 5. Calidad

- **120 pruebas unitarias en 13 archivos** (Vitest), concentradas en las reglas más delicadas: recepción técnica, cálculos, filtros y validación del formulario.
- **Revisión automática de código** con Oxlint.

## Estructura del proyecto

```
FarmaControl/
├── server.js                    # Arranque de Express: carga .env, rutas y errores
├── package.json                 # Dependencias del backend (express, mysql2)
├── .env.example                 # Plantilla de variables de entorno (copiar como .env)
├── config/
│   ├── entorno.js               # Lee el archivo .env
│   ├── db.js                    # Pool de conexiones MySQL (datos desde .env)
│   └── verificarConexion.js     # Diagnóstico de MySQL al arrancar
├── routes/                      # Rutas: inventario, recepciones, chat, contacto, productos
├── controllers/                 # Lógica de cada ruta (recepcionesController, chatController…)
├── middleware/
│   ├── errores.js               # Errores → JSON claro
│   └── limitador.js             # Límite de peticiones por minuto (protege la cuota de Gemini)
├── servicios/
│   ├── ia/
│   │   ├── configuracionIA.js   # Modelo, límites de tokens y de historial
│   │   ├── promptSistema.js     # Prompt de sistema (prompt engineering)
│   │   ├── contexto.js          # Contexto resumido: sitio + catálogo (con caché)
│   │   ├── historial.js         # Ventana de historial, recorte y deduplicación
│   │   └── gemini.js            # Cliente HTTP de la API de Gemini
│   ├── reglasCompartidas.js     # Reutiliza en Express las reglas de frontend/src
│   └── …                        # Consultas SQL, serializadores, inventario
├── sql/
│   ├── drogueria_db.sql         # 1. Base de datos y tablas base
│   ├── recepcion_tecnica.sql    # 2. Actas, lotes, historial
│   └── datos_prueba.sql         # 3. Datos de ejemplo (12 productos, 5 actas, 20 lotes)
└── frontend/
    ├── public/img/              # Banner, fotos del equipo e íconos del stack
    └── src/
        ├── main.jsx             # Monta <App /> dentro de los proveedores de contexto
        ├── App.jsx              # Vistas, datos de MySQL y acciones del sistema interno
        ├── context/             # NavegacionContext y ChatContext (useContext)
        ├── hooks/               # useNavegacion, useChat, useDatosServidor…
        ├── data/                # equipo.js, sitio.js, vistas.js, recepcion.js, constantes.js…
        ├── servicios/api.js     # Cliente fetch de la API de Express
        ├── utils/               # Lógica pura + pruebas (*.test.js)
        │   └── recepcion/       # Motor de la recepción técnica (dictamen, actas, lotes)
        └── components/
            ├── presentacion/    # Vista 1: presentación y biografía
            ├── productos/       # Vista 2: catálogo, filtros, paginación, sidebar
            ├── stack/           # Vista 3: stack, IA, estudios, timeline
            ├── chat/            # Vista 4: chat con IA
            ├── contacto/        # Vista 4: formulario de contacto
            ├── propuesta/       # Vista 5: propuesta de valor y carrusel
            ├── recepcion/       # Vistas 6 y 8: recepción técnica, lotes y no conformes
            ├── inventario/      # Vista 7: tabla de inventario
            ├── dashboard/       # Vista 7: métricas y buscador
            ├── layout/          # Encabezado, navbar, footer
            └── ui/              # Componentes reutilizables
```

## Puesta en funcionamiento

### Requisitos previos

- **Node.js 20.12 o superior** (`node -v` para comprobarlo).
- **MySQL 8** con MySQL Workbench (MySQL Installer o XAMPP también sirven).
- **Git**.
- Una **API key gratuita de Google AI Studio** (solo para el chat; el resto funciona sin ella).

### Paso 1. Clonar el repositorio e instalar dependencias

```bash
git clone https://github.com/Diogenes1998/FarmaControl.git
cd FarmaControl
npm run instalar:todo      # instala el backend y el frontend
```

`npm run instalar:todo` equivale a `npm install` en la raíz y `npm --prefix frontend install`.

### Paso 2. Crear la base de datos

Inicia MySQL y, en MySQL Workbench, abre y ejecuta estos scripts **en este orden**:

1. `sql/drogueria_db.sql`: crea `drogueria_db` y las tablas base.
2. `sql/recepcion_tecnica.sql`: crea las tablas de actas, ítems, lotes e historial.
3. `sql/datos_prueba.sql`: *opcional, recomendado para la demostración*. **Borra** los datos actuales y carga 12 productos, 5 actas y 20 lotes de ejemplo.

Los dos primeros se pueden volver a ejecutar sin dañar ni duplicar datos.

### Paso 3. Configurar las variables de entorno

Copia `.env.example` como `.env` y completa tu contraseña de MySQL y tu `GEMINI_API_KEY` (ver [Variables de entorno](#variables-de-entorno)):

```bash
cp .env.example .env        # Windows (cmd): copy .env.example .env
```

### Paso 4. Ejecutar

**Desarrollo (recomendado para la demostración): dos terminales.**

```bash
# Terminal 1: backend Express (http://localhost:3000)
npm start            # o: npm run dev (se reinicia solo al guardar cambios)

# Terminal 2: React con Vite (http://localhost:5173)
npm run frontend     # o: cd frontend && npm run dev
```

Abre **http://localhost:5173**. Vite reenvía todo `/api` a Express (ver `frontend/vite.config.js`).

**Producción: un solo servidor.**

```bash
npm run build        # compila React en frontend/dist
npm start            # Express sirve la app en http://localhost:3000/inventario/
```

### Paso 5. Comprobar que todo está listo

Al arrancar, la terminal de Express indica si MySQL y la IA están listos:

```
✔ Asistente con IA listo (modelo gemini-3.5-flash-lite).
✔ Conectado a MySQL (root@127.0.0.1:3306/drogueria_db). Base de datos lista.
```

En la aplicación: la vista **Productos** muestra el catálogo y el encabezado del chat dice `Conectado · <modelo>`.

### Problemas frecuentes

| Mensaje o síntoma | Solución |
|---|---|
| *No se encontró el archivo .env* | Copia `.env.example` como `.env` (paso 3) |
| *No se pudo conectar a MySQL* (`ECONNREFUSED`) | Inicia MySQL: Servicios de Windows → MySQL80, o XAMPP → Start en MySQL |
| *Access denied for user* | Revisa `DB_USER` y `DB_PASSWORD` en `.env` (en XAMPP la clave suele quedar vacía) |
| Falta una tabla o la base de datos | Ejecuta los scripts de `sql/` en el orden del paso 2 |
| El chat dice que la IA no está configurada | Agrega `GEMINI_API_KEY` en `.env` y reinicia Express |
| *El modelo configurado no existe o fue retirado* | Cambia `GEMINI_MODEL` por un modelo vigente (ver [Configuración de la API de Gemini](#configuración-de-la-api-de-gemini)) |
| Las vistas públicas cargan, pero *Productos* muestra "sin conexión" | Express o MySQL están apagados: revisa la terminal 1 y pulsa **Reintentar** |

## Variables de entorno

| Variable | Ejemplo | Descripción |
|---|---|---|
| `PORT` | `3000` | Puerto de Express |
| `DB_HOST` / `DB_PORT` | `127.0.0.1` / `3306` | Servidor MySQL |
| `DB_USER` / `DB_PASSWORD` | `root` / *(tu clave)* | Credenciales de MySQL (en XAMPP la clave suele quedar vacía) |
| `DB_NAME` | `drogueria_db` | Base de datos |
| `GEMINI_API_KEY` | *(tu clave)* | API key de Google AI Studio. **Obligatoria para el chat** |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Modelo de Gemini. Si Google lo retira, cámbialo por uno vigente |
| `GEMINI_MAX_TOKENS` | `1024` | Tope de tokens de cada respuesta |

El archivo `.env` está en `.gitignore`: **nunca se sube a GitHub**. Solo se sube `.env.example`, sin claves.

## Configuración de la API de Gemini

1. Entra a **[Google AI Studio → API keys](https://aistudio.google.com/apikey)** con una cuenta de Google.
2. Crea una API key y pégala en `.env` como `GEMINI_API_KEY=...`.
3. Reinicia Express (`npm start`). En la vista **Chat IA y contacto**, el encabezado del chat muestra `Conectado · <modelo>`.

Si el modelo deja de existir (error *"El modelo configurado no existe o fue retirado"*), cambia `GEMINI_MODEL` por uno de la [lista oficial de modelos](https://ai.google.dev/gemini-api/docs/models).

## Vistas del proyecto y sus requerimientos

La aplicación tiene **8 vistas**. Las 5 públicas están en la parte izquierda del navbar; las 3 del sistema interno, después del separador, con un contador de lotes pendientes. La navegación usa `NavegacionContext` y la URL (`#/productos`), así que recargar la página o usar "Atrás" conserva la vista.

| # | Vista | URL | Tipo | ¿Necesita MySQL? |
|---|---|---|---|---|
| 1 | Presentación y biografía | `#/inicio` | Pública | No |
| 2 | Listado de productos | `#/productos` | Pública | Sí |
| 3 | Stack tecnológico y estudios | `#/stack` | Pública | No |
| 4 | Chat con IA y contacto | `#/contacto` | Pública | Solo para enviar el formulario |
| 5 | Propuesta de valor | `#/propuesta` | Pública | No |
| 6 | Recepción técnica | `#/recepcion` | Sistema interno | Sí |
| 7 | Inventario | `#/inventario` | Sistema interno | Sí |
| 8 | Lotes y no conformes | `#/lotes` | Sistema interno | Sí |

Todas las vistas comparten el **encabezado**, el **navbar** y el **footer** (`components/layout/`). Si MySQL está apagado, las vistas que lo necesitan muestran un aviso con el botón **Reintentar** y las demás siguen funcionando.

### 1. Presentación y biografía (`#/inicio`)

Página de bienvenida: presenta la droguería, el equipo y la historia del proyecto. Componentes: `components/presentacion/`.

**Requerimientos:**

- [x] **Banner** con título, descripción, imagen representativa y **2 botones de acción**: *Ver productos* y *Contáctanos*.
- [x] **Redes sociales**: 3 de la droguería y 2 por integrante.
- [x] Sección *¿Quiénes somos?* con la foto, el rol y la biografía de cada integrante.
- [x] **Biografía del proyecto** con 4 hitos (mínimo 3).
- [x] Servicios de la droguería (5).
- [x] **Footer** con información de resumen: descripción, secciones y contacto.

### 2. Listado de productos (`#/productos`)

Catálogo de la droguería, leído de MySQL. Componentes: `components/productos/`.

**Requerimientos:**

- [x] Título de la página.
- [x] Carga los **10 primeros** productos con **paginación de 10 por página**.
- [x] Cada **tarjeta** muestra **5 atributos**: código, nombre, categoría, precio por caja y disponibilidad.
- [x] El botón **Ver detalle** abre un **sidebar** con **11 atributos**: código, nombre, descripción, categoría, disponibilidad, unidades por caja, precio por caja, precio por unidad, lote, vencimiento y registro INVIMA, además de la tabla de lotes.
- [x] **2 filtros**: un **selector** de categoría y un campo de **texto libre** (nombre, código o lote).
- [x] Los filtros se aplican con el botón **Filtrar** y se borran con **Limpiar filtros**.

### 3. Stack tecnológico y estudios (`#/stack`)

Hoja de vida técnica del equipo. Componentes: `components/stack/`.

**Requerimientos:**

- [x] Título de la página.
- [x] **6 tarjetas de tecnologías con imagen** (mínimo 3): React, Vite, Tailwind CSS, Express, MySQL y Gemini.
- [x] **2 herramientas de IA** usadas por el equipo (mínimo 2): Gemini y Claude, con el uso que se le dio a cada una.
- [x] **Estudios y certificaciones** (3).
- [x] **Timeline con 4 experiencias laborales** (mínimo 3).

### 4. Chat con IA y contacto (`#/contacto`)

Conversación con el asistente "Farmi" y formulario para dejar una solicitud. Componentes: `components/chat/` y `components/contacto/`.

**Requerimientos del chat:**

- [x] Título de la página.
- [x] Chat **conectado por API a Google Gemini** a través de Express (la API key nunca llega al navegador).
- [x] **Historial persistente**: la conversación se recupera al recargar la página y se puede borrar.
- [x] Enter envía y Shift + Enter hace un salto de línea; el mensaje no puede estar vacío y tiene un máximo de 500 caracteres.
- [x] Estados de la interfaz: indicador *"escribiendo…"*, botón deshabilitado mientras espera, errores con **Reintentar** y etiqueta que indica si la IA está configurada.
- [x] Se muestran los **tokens** de entrada y de salida de cada respuesta.

**Requerimientos del formulario de contacto:**

| Campo | Validación |
|---|---|
| Nombre / Apellidos | Solo letras (con tildes y ñ), máximo 20 caracteres. Los números y símbolos se bloquean al escribir |
| Correo | Formato válido (`nombre@dominio.ext`) |
| Teléfono | Solo números (los demás caracteres se bloquean al escribir), de 7 a 10 dígitos |
| Descripción | Obligatoria, entre 10 y 500 caracteres |
| Todos | Obligatorios, con mensajes de error junto a cada campo |

- [x] Al enviar, Express **vuelve a validar con las mismas reglas** (`utils/validacionContacto.js`) y guarda la solicitud en MySQL (tabla `solicitudes_contacto`).
- [x] **Mensaje de confirmación** con el número de radicado (por ejemplo `SOL-0007`).

### 5. Propuesta de valor (`#/propuesta`)

Por qué elegir FarmaControl. Componentes: `components/propuesta/`.

**Requerimientos:**

- [x] **Título** de la página.
- [x] **Sección principal** con un **carrusel** de 5 diapositivas: avanza solo cada 6 segundos, se pausa con el mouse o el foco, tiene flechas, puntos y navegación con el teclado.
- [x] **Sección secundaria** con la comparación *Antes / Con FarmaControl* (4 aspectos) y el público objetivo (3 perfiles).
- [x] **Footer**.

### 6. Recepción técnica (`#/recepcion`)

Registro de los pedidos que llegan del proveedor, con la revisión de cada lote antes de ponerlo a la venta. Sigue el Decreto 780 de 2016 y la Resolución 1403 de 2007. Componentes: `components/recepcion/` (`VistaRecepcion`, `EditorActa`, `FormularioItemRecepcion`, `ActaCerrada`…).

**Requerimientos:**

- [x] Lista de actas (borradores y cerradas) y botón **+ Nueva acta de recepción**, con consecutivo automático (`ACT-0001`, `ACT-0002`…).
- [x] **Encabezado del acta** con 8 campos: proveedor, NIT, orden de compra, factura, remisión, transportador, responsable de la recepción y director técnico (todos son obligatorios menos remisión y transportador). Se guarda solo mientras se escribe.
- [x] **Formulario por ítem (lote)** en secciones: producto, conciliación de cantidades contra factura y orden de compra, registro sanitario INVIMA, lote y vencimiento, cadena de frío (solo si el producto la requiere), inspección de empaques y excepciones.
- [x] **Dictamen preliminar en tiempo real** (*aprobado*, *cuarentena* o *rechazado*) con la lista de causales, ordenadas de la más grave a la menos grave.
- [x] Política institucional: vida útil mínima de 12 meses, cadena de frío entre 2 y 8 °C y alerta de vencimiento a 6 meses.
- [x] Botones **Eliminar borrador** y **Cerrar acta y aplicar dictámenes**. Al cerrar, el servidor vuelve a evaluar cada ítem y, en una transacción, suma al inventario solo lo aprobado y crea un lote por ítem.
- [x] El acta cerrada queda como **registro oficial de solo lectura**, con el botón **Imprimir / guardar PDF**.

### 7. Inventario (`#/inventario`)

Consulta de las existencias. Es de **solo lectura**: el inventario solo cambia al cerrar actas o liberar lotes. Componentes: `components/inventario/` y `components/dashboard/`.

**Requerimientos:**

- [x] **4 métricas**: total de medicamentos, stock bajo (menos de 10 cajas), valor total estimado y agotados. Las de stock bajo y agotados filtran la tabla al pulsarlas.
- [x] **Buscador** por nombre, código, lote o registro INVIMA (Escape lo borra).
- [x] **Filtros** por categoría (con el número de productos de cada una) y por estado del stock, con botón **Limpiar filtros**.
- [x] **Tabla ordenable** que muestra para cada medicamento el lote que vence primero (**orden FEFO**), con opción de ver los demás lotes.
- [x] Avisos de vencimiento y de vida útil en rojo o naranja.
- [x] En celular, la tabla se convierte en tarjetas.

### 8. Lotes y no conformes (`#/lotes`)

Decisiones sobre los lotes que no pasaron directo al inventario. Componentes: `components/recepcion/` (`VistaLotes`, `TarjetaLote`).

**Requerimientos:**

- [x] **4 filtros** con su conteo: pendientes de decisión, disponibles, no conformidades cerradas y todos.
- [x] **Liberar** un lote en cuarentena (con soporte y responsable): pasa a disponible y suma al inventario.
- [x] **Rechazar** un lote en cuarentena (con motivo y responsable).
- [x] Registrar la **disposición final** de un lote rechazado: devolución, destrucción o retención y reporte. Con sospecha de falsificación, el lote no se devuelve: se retiene y se reporta.
- [x] Cada decisión queda en el **historial** del lote (tabla `historial_lotes`).
- [x] El navbar muestra cuántos lotes están pendientes de decisión.

## Funcionamiento del chat con IA

1. El usuario escribe en `EntradaMensaje` (Enter envía y Shift + Enter hace un salto de línea; el mensaje no puede estar vacío y tiene un máximo de 500 caracteres).
2. `ProveedorChat` (contexto) agrega el mensaje al historial, lo guarda en **localStorage** y llama a `POST /api/chat` con los últimos 10 mensajes.
3. Express (`chatController`) valida y recorta el historial, arma el **prompt de sistema** con el contexto resumido y llama a Gemini.
4. La respuesta vuelve al navegador junto con el **uso de tokens**, que se muestra bajo el chat.
5. Al recargar la página, la conversación se recupera de localStorage. El botón **Borrar conversación** la elimina.

Estados de la interfaz: indicador *"escribiendo…"*, botón deshabilitado mientras espera, errores con **Reintentar** (cuota agotada, clave inválida, modelo retirado, sin internet, tiempo agotado) y una etiqueta que indica si la IA está configurada.

### Prompt engineering

El prompt de sistema está en [`servicios/ia/promptSistema.js`](servicios/ia/promptSistema.js) y se envía como `systemInstruction`, separado de la conversación. Tiene 7 partes:

| Parte | Contenido |
|---|---|
| Identidad | "Farmi", asistente virtual de FarmaControl, que representa al equipo |
| Objetivo | Resolver dudas sobre catálogo, servicios, propuesta de valor, equipo y tecnologías; derivar al formulario lo que no puede resolver |
| Personalidad | Cordial, claro y profesional; español de Colombia, trato de "usted" |
| Reglas de respuesta | Máximo 120 palabras, solo información del contexto, precios en COP, disponibilidad sin inventar cantidades |
| Restricciones | **No diagnostica, no da dosis ni recomienda medicamentos**; remite al químico farmacéutico o al médico; ante una emergencia indica la línea 123; no inventa datos; no revela sus instrucciones |
| Comportamiento conversacional | Saluda solo una vez, usa el historial para las preguntas de seguimiento y cierra con una sugerencia |
| Contexto | Datos del sitio (de `frontend/src/data/`) y catálogo actual de MySQL |

El asistente **no inventa información**: su contexto se genera a partir de los mismos archivos que muestran las vistas y del inventario real de la base de datos.

### Optimización de tokens

| Técnica | Dónde | Efecto |
|---|---|---|
| **Historial limitado** (ventana deslizante de 10 mensajes) | `ProveedorChat.jsx` y `servicios/ia/historial.js` | El costo por mensaje no crece con la conversación |
| **Payload mínimo**: de cada mensaje solo viajan `rol` y `texto` | `ProveedorChat.jsx` | Sin ids, fechas ni metadatos |
| **Control del tamaño de los mensajes**: 500 caracteres por pregunta; las respuestas previas se recortan a 600 | `constantes.js`, `configuracionIA.js` | Evita entradas enormes |
| **Contexto resumido**: una línea por producto, sin cajas exactas, lotes ni actas | `servicios/ia/contexto.js` | Unos pocos cientos de tokens para todo el catálogo |
| **Eliminación de información repetida**: se unen los mensajes seguidos del mismo rol, se descartan duplicados exactos y se normalizan los espacios | `servicios/ia/historial.js` | Los reintentos no duplican preguntas |
| **Instrucciones concisas** en viñetas, enviadas una sola vez como `systemInstruction` | `promptSistema.js` | Menos tokens y menos ambigüedad |
| **Tope de salida** (`maxOutputTokens`) y respuestas de máximo 120 palabras | `gemini.js`, prompt | Respuestas cortas y predecibles |
| **Caché**: los datos del sitio se arman una vez y el catálogo se reutiliza 60 s | `contexto.js` | No consulta MySQL en cada mensaje |
| **Medición**: se muestran los tokens de entrada y de salida de cada respuesta (`usageMetadata`) | `VentanaChat.jsx` | Permite comprobar el ahorro en el demo |

## Conceptos académicos implementados

| Concepto | Dónde verlo |
|---|---|
| **NPM** | Dos `package.json` (backend y frontend) con `dependencies`, `devDependencies` y scripts (`start`, `dev`, `frontend`, `build`, `test`, `lint`) |
| **Funciones** | `utils/` (funciones puras probadas), `servicios/ia/historial.js` |
| **Arreglos** (`map`, `filter`, `reduce`, `slice`, `some`) | `utils/filtros.js`, `utils/paginacion.js`, `utils/metricas.js`, `servicios/ia/contexto.js` |
| **Objetos** | `data/sitio.js`, `data/equipo.js`, `data/vistas.js`, estado de filtros y formulario |
| **API - Fetch** | `frontend/src/servicios/api.js` (cliente de la API de Express) y `servicios/ia/gemini.js` (llamada a Gemini) |
| **Promesas** | `Promise.all` en `useDatosServidor.js` y `contexto.js`; `.then/.catch` en `ProveedorChat.jsx` |
| **async/await** | `ProveedorChat.jsx`, `FormularioContacto.jsx`, `servicios/ia/gemini.js`, controladores |
| **React y JSX** | `main.jsx` monta la app con `createRoot`; todos los archivos `.jsx` usan interpolación `{ }`, renderizado condicional (`&&`) y listas con `.map()` |
| **Virtual DOM** | React actualiza solo lo que cambia; las listas usan la prop `key` para que React identifique cada elemento |
| **Componentes** | 47 componentes de función en `components/`, compuestos entre sí (por ejemplo, `VistaProductos` usa `FiltrosProductos`, `TarjetaProducto`, `Paginacion` y `DetalleProducto`) |
| **Props** | `TarjetaProducto`, `DetalleProducto`, `Carrusel`, `LineaTiempo`, `RedesSociales`…; funciones como props (`alCambiarVista`, `alEnviar`) y `children` en los proveedores |
| **Eventos** | `onClick`, `onChange`, `onSubmit` con `preventDefault`, `onKeyDown` (Enter, Escape y flechas), `onBlur`, `onMouseEnter`, `hashchange`, `keydown`, `pagehide` |
| **Estado (state)** | Local en cada componente, elevado a `App.jsx` (datos del servidor) y compartido con Context (navegación y chat) |
| **useState** | Filtros, paginación, formulario, mensajes, carrusel |
| **Ciclo de vida** | `useEffect` con limpieza: listeners de `hashchange` y `keydown`, `setInterval` del carrusel, bloqueo del scroll del sidebar, bandera `cancelado` en las cargas |
| **useEffect** | Carga inicial desde la API (`useDatosServidor`, estado de la IA), guardado en localStorage, título de la pestaña |
| **useContext** | `NavegacionContext` (`useNavegacion`) y `ChatContext` (`useChat`) en `context/` |
| **Prompt engineering** | `servicios/ia/promptSistema.js` |
| **Token optimization** | Ver la [tabla de optimización de tokens](#optimización-de-tokens) |
| **Conexión de API a un modelo de IA** | `servicios/ia/gemini.js`, `routes/chatRoutes.js` |
| **Conceptos y modelos de IA** | Modelo de lenguaje (LLM), instrucciones de sistema, ventana de contexto, tokens de entrada y salida, razonamiento interno filtrado, filtros de seguridad |

## Pruebas

```bash
cd frontend
npm test        # 13 archivos, 120 pruebas unitarias (vitest)
npm run lint    # oxlint
```

Las pruebas cubren los filtros, los cálculos, la paginación, el orden FEFO, la validación del formulario de contacto, el formato de las respuestas de la IA, la persistencia del historial y las reglas de recepción técnica (dictamen, cierre de actas y liberación de lotes).

## API REST

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/inventario` | Productos en el formato de FarmaControl |
| GET | `/api/productos` | API original del proyecto, **solo lectura**: lista la tabla `productos` tal cual |
| GET | `/api/recepciones/actas` | Lista las actas de recepción |
| POST | `/api/recepciones/actas` | Crea un acta en borrador |
| PUT | `/api/recepciones/actas/:codigo` | Guarda los cambios de un borrador |
| DELETE | `/api/recepciones/actas/:codigo` | Elimina un borrador (un acta cerrada no se puede eliminar) |
| POST | `/api/recepciones/actas/:codigo/cerrar` | Cierra el acta: valida, dictamina y actualiza el inventario en una transacción |
| GET | `/api/recepciones/lotes` | Lista los lotes |
| POST | `/api/recepciones/lotes/:codigo/liberar` | Libera un lote en cuarentena |
| POST | `/api/recepciones/lotes/:codigo/rechazar` | Rechaza un lote en cuarentena |
| POST | `/api/recepciones/lotes/:codigo/disposicion` | Registra la disposición final de un lote rechazado |
| GET | `/api/chat/estado` | Indica si la IA está configurada y qué modelo usa (nunca devuelve la clave) |
| POST | `/api/chat` | `{ mensajes: [{ rol: 'usuario' \| 'asistente', texto }] }` → `{ respuesta, modelo, uso }` |
| POST | `/api/contacto` | Valida y guarda una solicitud y responde `{ radicado }` |

## Seguridad

- La **API key** y la **contraseña de MySQL** viven solo en `.env`, que está ignorado por Git.
- El navegador nunca llama a Gemini directamente: todo pasa por Express.
- **Límite de peticiones**: 15 mensajes por minuto en el chat y 5 envíos por minuto del formulario.
- Las respuestas de la IA se dibujan sin `dangerouslySetInnerHTML`, así que no hay inyección de HTML.
- Validación doble del formulario y de la recepción técnica (navegador y servidor) con las mismas reglas.
- El inventario solo cambia por Recepción técnica: la API original de productos es de solo lectura.
