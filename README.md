# 💊 FarmaControl

**Sistema web para droguerías con asistente de inteligencia artificial.**
Proyecto final de la asignatura *Desarrollo de Apps asistido con IA*, Institución Universitaria Antonio José Camacho.
Línea de desarrollo: **3.28 Droguerías**.

FarmaControl une en una sola aplicación:

- un **sitio público** con las 5 vistas que pide el proyecto: presentación, catálogo de productos, stack tecnológico, chat con IA y contacto, y propuesta de valor;
- el **sistema interno** de la droguería: recepción técnica de pedidos, inventario por lotes (FEFO) y gestión de no conformidades;
- un **asistente virtual ("Farmi")** conectado por API a **Google Gemini**, que conoce el catálogo real (MySQL) y la información del sitio.

> ⚠️ **Datos de ejemplo.** Los nombres del equipo, biografías, redes, experiencias y estudios son de ejemplo. Se editan en un solo archivo: [`frontend/src/data/equipo.js`](frontend/src/data/equipo.js). Los datos de contacto de la droguería están en [`frontend/src/data/sitio.js`](frontend/src/data/sitio.js). Todo lo que hay que cambiar está marcado con `// EJEMPLO`.

---

## Índice

1. [Tecnologías](#tecnologías)
2. [Arquitectura](#arquitectura)
3. [Estructura del proyecto](#estructura-del-proyecto)
4. [Instalación](#instalación)
5. [Ejecución](#ejecución)
6. [Variables de entorno](#variables-de-entorno)
7. [Configuración de la API de Gemini](#configuración-de-la-api-de-gemini)
8. [Funcionamiento del chat con IA](#funcionamiento-del-chat-con-ia)
9. [Las cinco vistas](#las-cinco-vistas)
10. [Sistema interno de la droguería](#sistema-interno-de-la-droguería)
11. [Conceptos académicos implementados](#conceptos-académicos-implementados)
12. [Pruebas](#pruebas)
13. [API REST](#api-rest)
14. [Seguridad](#seguridad)

---

## Tecnologías

| Capa | Tecnología | Uso |
|---|---|---|
| Frontend | **React 19** | Componentes, props y hooks (`useState`, `useEffect`, `useContext`, `useRef`, `useCallback`, `useMemo`) |
| Compilación | **Vite 8** | Servidor de desarrollo y compilación; reenvía `/api` a Express |
| Estilos | **Tailwind CSS 4** | Tokens propios (`farma-azul`, `farma-verde`, `farma-fondo`) y diseño responsive |
| Backend | **Node.js + Express 5** | API REST, validación en el servidor y puente seguro hacia la IA |
| Base de datos | **MySQL** (`mysql2`) | Productos, actas, lotes, historial y solicitudes de contacto, con transacciones |
| IA | **Google Gemini API** (Google AI Studio) | Modelo de lenguaje del asistente (por defecto `gemini-3.5-flash-lite`) |
| Calidad | **Vitest**, **Oxlint** | Pruebas unitarias y revisión de código |

## Arquitectura

```mermaid
flowchart LR
    U[Usuario] --> R[React + Vite<br/>frontend/]
    R -- "fetch /api/..." --> E[Express 5<br/>server.js]
    E -- "mysql2" --> M[(MySQL<br/>drogueria_db)]
    E -- "POST generateContent<br/>API key en el servidor" --> G[Google Gemini API]
    G -- "respuesta + tokens usados" --> E
    E -- "JSON" --> R
```

Flujo del chat: **React → Express → API de Gemini → Express → React**. La API key vive solo en el archivo `.env` del servidor; el navegador nunca la ve.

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
├── controllers/                 # Lógica de cada ruta (chatController, contactoController…)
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
        ├── data/                # equipo.js, sitio.js, vistas.js, constantes.js…
        ├── servicios/api.js     # Cliente fetch de la API de Express
        ├── utils/               # Lógica pura + pruebas (*.test.js)
        └── components/
            ├── presentacion/    # Vista 1: presentación y biografía
            ├── productos/       # Vista 2: catálogo, filtros, paginación, sidebar
            ├── stack/           # Vista 3: stack, IA, estudios, timeline
            ├── chat/            # Vista 4: chat con IA
            ├── contacto/        # Vista 4: formulario de contacto
            ├── propuesta/       # Vista 5: propuesta de valor y carrusel
            ├── recepcion/ inventario/ dashboard/   # Sistema interno
            ├── layout/          # Encabezado, navbar, footer
            └── ui/              # Componentes reutilizables
```

## Instalación

**Requisitos:** Node.js 20.12 o superior, MySQL 8 (Workbench, Installer o XAMPP) y una API key gratuita de Google AI Studio.

```bash
# 1. Clonar e instalar dependencias (backend y frontend)
git clone <url-del-repositorio>
cd FarmaControl
npm install
npm --prefix frontend install
```

**2. Base de datos.** En MySQL Workbench, ejecuta en este orden:

1. `sql/drogueria_db.sql` (crea `drogueria_db` y las tablas base)
2. `sql/recepcion_tecnica.sql` (tablas de recepción técnica y lotes)
3. `sql/datos_prueba.sql` (opcional, recomendado para el demo: borra y carga los datos de ejemplo)

**3. Variables de entorno.** Copia `.env.example` como `.env` y completa tu contraseña de MySQL y tu `GEMINI_API_KEY`:

```bash
cp .env.example .env        # Windows (cmd): copy .env.example .env
```

## Ejecución

### Desarrollo (recomendado para el demo): dos terminales

```bash
# Terminal 1: backend Express (http://localhost:3000)
npm start            # o: node server.js

# Terminal 2: React con Vite (http://localhost:5173)
npm run frontend     # o: cd frontend && npm run dev
```

Abre **http://localhost:5173**. Vite reenvía todo `/api` a Express (ver `frontend/vite.config.js`).

### Producción: un solo servidor

```bash
npm run build        # compila React en frontend/dist
npm start            # Express sirve la app en http://localhost:3000/inventario/
```

Al arrancar, la terminal de Express indica si MySQL y la IA están listos:

```
✔ Asistente con IA listo (modelo gemini-3.5-flash-lite).
✔ Conectado a MySQL (root@127.0.0.1:3306/drogueria_db). Base de datos lista.
```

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

## Las cinco vistas

La navegación usa `NavegacionContext` y la URL (`#/productos`), así que recargar la página o usar "Atrás" conserva la vista.

### 1. Presentación y biografía (`#/inicio`)
`components/presentacion/`. **Banner** con título, descripción, imagen representativa y **2 botones CTA** (*Ver productos*, *Contáctanos*). Incluye **redes sociales** (3 de la droguería y 2 por integrante), la sección *¿Quiénes somos?* con el perfil, foto y biografía de cada integrante, la **biografía** del proyecto con 4 hitos, los servicios y el **footer** con información de resumen (descripción, secciones y contacto).

### 2. Listado de productos (`#/productos`)
`components/productos/`. Carga los **10 primeros** productos de MySQL con **paginación de 10 por página**. Cada **tarjeta** muestra **5 atributos**: código, nombre, categoría, precio por caja y disponibilidad. **Ver detalle** abre un **sidebar** con **11 atributos**: código, nombre, descripción, categoría, disponibilidad, unidades por caja, precio por caja, precio por unidad, lote, vencimiento y registro INVIMA, además de la tabla de lotes. Hay **2 filtros**: un **selector** de categoría y un campo de **texto libre** (nombre, código o lote). Se aplican con el botón **Filtrar** y se borran con **Limpiar filtros**.

### 3. Stack tecnológico y estudios (`#/stack`)
`components/stack/`. **6 tarjetas de tecnologías con imagen**, **2 herramientas de IA** (Gemini y Claude), estudios y certificaciones, y un **timeline con 4 experiencias laborales**.

### 4. Chat de conversación y contacto (`#/contacto`)
`components/chat/` y `components/contacto/`. Chat **conectado por API a Google Gemini**, con historial persistente. **Formulario de contacto** con nombre, apellidos, correo, teléfono y descripción del proyecto:

| Campo | Validación |
|---|---|
| Nombre / Apellidos | Solo letras (con tildes y ñ), máximo 20 caracteres. Los números y símbolos se bloquean al escribir |
| Correo | Formato válido (`nombre@dominio.ext`) |
| Teléfono | Solo números (los demás caracteres se bloquean al escribir), de 7 a 10 dígitos |
| Descripción | Obligatoria, entre 10 y 500 caracteres |
| Todos | Obligatorios, con mensajes de error junto a cada campo |

Al enviar, Express **vuelve a validar con las mismas reglas** (`utils/validacionContacto.js`), guarda la solicitud en MySQL (tabla `solicitudes_contacto`) y la pantalla muestra el **mensaje de confirmación** con el número de radicado.

### 5. Propuesta de valor (`#/propuesta`)
`components/propuesta/`. **Título**, **sección principal** con un **carrusel** de 5 diapositivas (avanza solo, se pausa con el mouse o el foco, tiene flechas, puntos y navegación con el teclado), **sección secundaria** con la comparación *Antes / Con FarmaControl* y el público objetivo, y el **footer**.

> Las vistas públicas funcionan aunque MySQL esté apagado. Solo *Productos* y el sistema interno muestran el aviso de conexión.

## Sistema interno de la droguería

Disponible en el mismo navbar, después del separador:

- **Recepción técnica**: actas por pedido, revisión de cada lote (registro INVIMA, vencimiento, cadena de frío, inspección física) y dictamen automático (*aprobado*, *cuarentena* o *rechazado*). Al cerrar el acta, lo aprobado entra al inventario en una transacción.
- **Inventario**: métricas, buscador, filtros por categoría y estado de stock, y lote, vencimiento e INVIMA en orden FEFO.
- **Lotes y no conformes**: liberación o rechazo de los lotes en cuarentena y disposición final (devolución o destrucción).

## Conceptos académicos implementados

| Concepto | Dónde verlo |
|---|---|
| **Funciones** | `utils/` (funciones puras probadas), `servicios/ia/historial.js` |
| **Arreglos** (`map`, `filter`, `reduce`, `slice`, `some`) | `utils/filtros.js`, `utils/paginacion.js`, `servicios/ia/contexto.js` |
| **Objetos** | `data/sitio.js`, `data/equipo.js`, `data/vistas.js`, estado de filtros y formulario |
| **Eventos** | `onClick`, `onChange`, `onSubmit`, `onKeyDown` (Enter y Escape), `onBlur`, `hashchange`, `keydown`, `pagehide` |
| **Promesas** | `Promise.all` en `useDatosServidor.js` y `contexto.js`; `.then/.catch` en `ProveedorChat.jsx` |
| **async/await** | `ProveedorChat.jsx`, `FormularioContacto.jsx`, `servicios/ia/gemini.js`, controladores |
| **Componentes** | Más de 50 componentes en `components/` |
| **Props** | `TarjetaProducto`, `DetalleProducto`, `Carrusel`, `LineaTiempo`, `RedesSociales`… |
| **Ciclo de vida** | `useEffect` con limpieza: listeners de `hashchange` y `keydown`, `setInterval` del carrusel, bloqueo del scroll del sidebar, bandera `cancelado` en las cargas |
| **useState** | Filtros, paginación, formulario, mensajes, carrusel |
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

Las pruebas cubren los filtros, los cálculos, la paginación, la validación del formulario de contacto, el formato de las respuestas de la IA, la persistencia del historial y las reglas de recepción técnica.

## API REST

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/inventario` | Productos en el formato de FarmaControl |
| GET | `/api/recepciones/actas` · `/lotes` | Actas y lotes |
| POST/PUT/DELETE | `/api/recepciones/...` | Acciones del sistema interno |
| GET | `/api/chat/estado` | Indica si la IA está configurada y qué modelo usa (nunca devuelve la clave) |
| POST | `/api/chat` | `{ mensajes: [{ rol: 'usuario' \| 'asistente', texto }] }` → `{ respuesta, modelo, uso }` |
| POST | `/api/contacto` | Valida y guarda una solicitud y responde `{ radicado }` |

## Seguridad

- La **API key** y la **contraseña de MySQL** viven solo en `.env`, que está ignorado por Git.
- El navegador nunca llama a Gemini directamente: todo pasa por Express.
- **Límite de peticiones**: 15 mensajes por minuto en el chat y 5 envíos por minuto del formulario.
- Las respuestas de la IA se dibujan sin `dangerouslySetInnerHTML`, así que no hay inyección de HTML.
- Validación doble del formulario (navegador y servidor) con las mismas reglas.
