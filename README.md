# ShipNow API

API backend de ShipNow desarrollada con Node.js, Express y MongoDB.

El proyecto representa un sistema de gestión logística que permite administrar usuarios, pedidos, entregas, documentos y comprobantes.

La aplicación utiliza una arquitectura por capas para separar las responsabilidades de acceso HTTP, lógica de negocio y persistencia de datos.

El proyecto incorpora manejo centralizado de errores, logging, documentación interactiva, testing automatizado, carga de archivos, optimización de consultas, seguimiento de envíos y ejecución mediante Docker Compose.

## Inicio rápido con Docker Compose

La forma recomendada de evaluar el proyecto es utilizar Docker Compose. No requiere instalar Node.js en el equipo anfitrión ni disponer de una cuenta de MongoDB Atlas.

```bash
git clone https://github.com/C-Lionel/Backend-III_ShipNow.git
cd Backend-III_ShipNow
docker compose up -d --build
docker compose ps
```

Con ambos servicios saludables:

- Swagger: http://localhost:8080/api/docs
- Health Check: http://localhost:8080/api/health
- Usuarios: http://localhost:8080/api/users

La base de datos de Compose comienza vacía cuando se utiliza un volumen nuevo. Para detener el entorno sin perder sus datos, ejecutar `docker compose down` (sin `-v`). La ejecución de tests requiere Node.js y las dependencias de desarrollo, como se explica más adelante.

## Estado actual del proyecto

| Característica | Estado |
|---|---|
| Arquitectura por capas | Implementada |
| Gestión de usuarios | Implementada |
| Gestión de pedidos | Implementada |
| Gestión de entregas | Implementada |
| Generación de mocks | Implementada |
| Seed transaccional | Implementado |
| Manejo centralizado de errores | Implementado |
| Logging con Winston | Implementado |
| Documentación Swagger | Implementada |
| Testing automatizado | 232 pruebas previstas en la suite final; última ejecución de cierre pendiente de confirmación |
| Carga de archivos con Multer | Implementada |
| Paginación y filtros | Implementados |
| Optimización de consultas | Implementada |
| Índices de MongoDB | Implementados |
| Configuración por entornos | Implementada |
| Health Check | Implementado |
| Tracking de envíos | Implementado |
| Límites HTTP y manejo de HTTP 413 | Implementados |
| Swagger configurable por entorno | Implementado |
| Dockerfile multi-stage | Implementado y verificado |
| Docker Compose | Implementado y verificado |
| Healthchecks de API y MongoDB | Verificados |
| Volúmenes persistentes | Configurados; persistencia de MongoDB verificada |
| Colección Postman | Disponible en el repositorio |

**Entrega actual:** Proyecto final — Backend III.

---

## Índice

- [Inicio rápido con Docker Compose](#inicio-rápido-con-docker-compose)
- [Módulos desarrollados](#módulos-desarrollados)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Configuración de entornos](#configuración-de-entornos)
- [Ejecución](#ejecución)
- [Health Check](#health-check)
- [Endpoints](#endpoints)
- [Tracking de envíos](#tracking-de-envíos)
- [Constantes del dominio](#constantes-del-dominio)
- [Mocks y Seed](#mocks-y-seed)
- [Manejo centralizado de errores](#manejo-centralizado-de-errores)
- [Logging y monitoreo](#logging-y-monitoreo)
- [Documentación Swagger](#documentación-swagger)
- [Colección Postman](#colección-postman)
- [Testing automatizado](#testing-automatizado)
- [Carga de archivos con Multer](#carga-de-archivos-con-multer)
- [Performance y escalabilidad](#performance-y-escalabilidad)
- [Validaciones y protección de datos](#validaciones-y-protección-de-datos)
- [Docker](#docker)
- [Verificaciones realizadas en Docker](#verificaciones-realizadas-en-docker)
- [Revisión de seguridad de dependencias e imágenes](#revisión-de-seguridad-de-dependencias-e-imágenes)
- [Exclusión de archivos](#exclusión-de-archivos)
- [Scripts y comandos disponibles](#scripts-y-comandos-disponibles)
- [Consideraciones y mejoras futuras](#consideraciones-y-mejoras-futuras)
- [Información de la entrega](#información-de-la-entrega)

---

## Módulos desarrollados

### Módulo 1 — Estructura profesional del proyecto

- Organización del proyecto mediante arquitectura por capas.
- Separación de responsabilidades.
- Configuración inicial de Express y MongoDB.
- Gestión de usuarios.
- Centralización de constantes.

### Módulo 2 — Mocking y generación de datos

- Gestión de pedidos y entregas.
- Generación de usuarios y repartidores simulados.
- Generación de pedidos y entregas relacionados.
- Seed de datos en MongoDB.
- Utilización de transacciones para la carga de datos simulados.

### Módulo 3 — Manejo de errores

- Clase personalizada `AppError`.
- Diccionario centralizado de errores.
- Middleware global de errores.
- Respuestas HTTP consistentes.
- Integración con errores de Express, Mongoose y Multer.

### Módulo 4 — Logging

- Implementación de Winston.
- Niveles personalizados de logging.
- Rotación automática de archivos.
- Registro de eventos y errores.
- Configuración diferenciada según el entorno.

### Módulo 5 — Documentación

- Swagger UI.
- OpenAPI 3.0.0.
- Documentación mediante archivos YAML.
- Esquemas reutilizables.
- Ejemplos de solicitudes y respuestas.

### Módulo 6 — Testing automatizado

- Mocha.
- Chai.
- Supertest.
- MongoDB temporal mediante `mongodb-memory-server`.
- Separación de la base de datos de testing.
- Verificación automatizada de endpoints y reglas de negocio.

### Módulo 7 — Carga de archivos

- Implementación de Multer.
- Documentos de usuarios.
- Licencias de conducir.
- Comprobantes de entregas.
- Validación de formatos y tamaños.
- Almacenamiento local organizado.
- Persistencia de metadatos en MongoDB.
- Rutas relativas y portables.
- Limpieza de archivos ante errores.

### Módulo 8 — Performance, escalabilidad y Docker

- Paginación de listados.
- Filtros de búsqueda.
- Validación centralizada de parámetros.
- Optimización de consultas mediante `lean()`.
- Consultas independientes mediante `Promise.all()`.
- Selección de campos mediante proyecciones.
- Optimización de relaciones mediante `populate()`.
- Incorporación de índices de MongoDB.
- Reducción del tamaño de las respuestas.
- Operaciones asincrónicas sobre el sistema de archivos.
- Actualizaciones atómicas de documentos y comprobantes.
- Protección de campos internos.
- Configuración centralizada de variables de entorno.
- Restricción de endpoints internos en producción.
- Health Check.
- Optimización de logs.
- Dockerfile de producción.
- Exclusión de archivos mediante `.dockerignore`.
- Construcción y ejecución de la imagen de Docker.
- Verificación de la API dentro de un contenedor.
- Ampliación de la suite hasta alcanzar 206 tests aprobados.
- Revisión de dependencias mediante npm audit y de imágenes mediante Docker Scout.
- Actualización de dependencias y migración a Debian 13 Trixie Slim.

### Integración final

- Health Check con estado de conexión de Mongoose y respuesta HTTP 503 ante desconexión.
- Límites explícitos de 100 kB para JSON y URL encoded, con error HTTP 413 normalizado.
- Control de disponibilidad de Swagger mediante `SWAGGER_ENABLED`.
- Healthcheck automático de Docker.
- Endpoint de seguimiento de entregas y registro automático de fechas.
- Enlaces activos `error.log` y `combined.log` con rotación diaria.
- Dockerfile multi-stage y Docker Compose con MongoDB 8.0.
- Arranque condicionado al estado saludable de MongoDB y tres volúmenes persistentes.
- Colección Postman y ampliación de la suite automatizada.

---

## Tecnologías

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- JavaScript ES Modules
- dotenv
- cors
- bcryptjs

### Desarrollo

- Nodemon
- npm

### Logging

- Winston
- winston-daily-rotate-file

### Documentación

- swagger-jsdoc
- swagger-ui-express
- YAML
- OpenAPI 3.0.0
- Postman (colección de solicitudes)

### Testing

- Mocha
- Chai
- Supertest
- cross-env
- mongodb-memory-server

### Almacenamiento

- Multer
- Node.js File System
- UUID

### Contenedores

- Docker
- Docker Desktop
- Docker Compose
- MongoDB 8.0 (servicio de Compose)
- Docker Scout (análisis de seguridad)
- Imagen oficial de Node.js 24 LTS
- Debian 13 Trixie Slim

---

## Arquitectura

La aplicación utiliza una arquitectura por capas:

```text
HTTP Request
     |
     v
   Route
     |
     v
 Middlewares
     |
     v
 Controller
     |
     v
   Service
     |
     v
 Repository
     |
     v
    Model
     |
     v
   MongoDB
```

El middleware global de errores procesa los errores derivados desde las diferentes capas.

### Routes

Definen los endpoints HTTP y establecen los middlewares y controllers correspondientes.

### Controllers

Reciben las solicitudes HTTP, invocan los Services y devuelven las respuestas correspondientes.

Responsabilidades:

- Obtener parámetros de ruta.
- Obtener parámetros de consulta.
- Obtener los datos del body.
- Invocar los servicios.
- Construir las respuestas HTTP.
- Derivar errores mediante `next(error)`.

Los controllers no concentran las reglas de negocio ni las consultas directas a MongoDB.

### Services

Contienen las reglas de negocio de la aplicación.

Entre sus responsabilidades se encuentran:

- Validar los datos recibidos.
- Validar identificadores de MongoDB.
- Validar parámetros de paginación.
- Validar filtros de búsqueda.
- Controlar los campos permitidos.
- Verificar la existencia de usuarios y pedidos.
- Controlar los roles permitidos.
- Normalizar emails.
- Hashear contraseñas mediante bcrypt.
- Calcular importes de pedidos.
- Evitar entregas duplicadas.
- Generar datos simulados.
- Lanzar errores personalizados mediante `AppError`.
- Registrar eventos mediante Winston.
- Validar documentos y comprobantes.
- Persistir metadatos de archivos.
- Proteger propiedades internas.
- Construir la respuesta de seguimiento de entregas y administrar fechas de asignación y entrega.
- Intentar eliminar archivos físicos cuando falla una operación de carga.

### Repositories

Encapsulan las operaciones de acceso a MongoDB mediante Mongoose.

Responsabilidades:

- Consultar documentos.
- Crear documentos.
- Actualizar documentos.
- Eliminar documentos.
- Aplicar filtros.
- Aplicar paginación.
- Ordenar resultados.
- Seleccionar campos.
- Resolver relaciones mediante `populate()`.
- Ejecutar actualizaciones atómicas.

Esta separación permite modificar estrategias de persistencia sin trasladar las consultas a los controllers.

### Models

Definen los esquemas de Mongoose, sus propiedades, validaciones, relaciones e índices.

Los modelos principales del dominio son:

- `User`
- `Order`
- `Delivery`

### Middlewares

Permiten incorporar funcionalidades transversales a las solicitudes HTTP.

Entre ellas:

- Manejo centralizado de errores.
- Procesamiento de archivos mediante Multer.
- Validación de tipos y tamaños de archivos.
- Validación previa de recursos asociados a cargas.
- Creación automática de directorios.
- Normalización de extensiones.
- Conversión y resolución de rutas de almacenamiento.

### Utils

Contienen funcionalidades reutilizables, como:

- Errores personalizados.
- Diccionario de errores.
- Configuración de Winston.
- Validaciones compartidas.

---

## Estructura del proyecto

```text
Backend-III_ShipNow/
├── src/
│   ├── config/
│   │   ├── config.js
│   │   └── swagger.config.js
│   ├── constants/
│   │   └── index.js
│   ├── controllers/
│   ├── docs/
│   │   ├── schemas.yaml
│   │   ├── users.yaml
│   │   ├── orders.yaml
│   │   ├── deliveries.yaml
│   │   ├── mocks.yaml
│   │   ├── logger.yaml
│   │   └── health.yaml
│   ├── middlewares/
│   │   ├── error.middleware.js
│   │   └── upload.middleware.js
│   ├── mocks/
│   ├── models/
│   │   ├── user.model.js
│   │   ├── order.model.js
│   │   └── delivery.model.js
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   │   ├── errors.js
│   │   ├── errorDictionary.js
│   │   ├── logger.js
│   │   └── pagination.js
│   ├── app.js
│   └── server.js
├── tests/
│   ├── config/
│   ├── users/
│   ├── orders/
│   ├── deliveries/
│   ├── mocks/
│   ├── logger/
│   ├── swagger/
│   ├── middlewares/
│   ├── health/
│   └── utils/
├── postman/
│   └── ShipNow.postman_collection.json
├── uploads/
│   ├── temp/
│   ├── user-documents/
│   ├── driver-licenses/
│   └── delivery-proofs/
├── logs/
├── .env.example
├── .env.test.example
├── .gitignore
├── .dockerignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── package-lock.json
└── README.md
```

Las carpetas `uploads/` y `logs/` contienen archivos generados durante la ejecución.

No forman parte del repositorio y se encuentran excluidas mediante `.gitignore` y `.dockerignore`.

Los directorios necesarios se crean automáticamente durante la inicialización de la aplicación.

La estructura anterior representa los principales componentes del proyecto y no enumera todos los archivos individuales.

---

## Requisitos

### Ejecución local

- Node.js compatible con las dependencias del proyecto.
- Se recomienda Node.js 24 LTS.
- npm.
- MongoDB local o MongoDB Atlas.

Para ejecutar el Seed transaccional, MongoDB debe admitir transacciones, por ejemplo mediante un replica set o un clúster compatible de MongoDB Atlas.

### Testing

- Node.js.
- npm.
- Dependencias de desarrollo instaladas.
- Conexión a Internet durante la descarga inicial del ejecutable de MongoDB, si todavía no se encuentra disponible localmente.

No se requiere una cuenta de MongoDB Atlas para ejecutar los tests.

### Ejecución mediante Docker

- Docker Engine o Docker Desktop.
- Motor de Docker iniciado.
- Docker Compose v2 para levantar la API y MongoDB conjuntamente.
- Acceso a Internet para descargar las imágenes durante la primera construcción.

La ejecución mediante Compose no necesita `.env` ni MongoDB Atlas. El modo alternativo de contenedor independiente sí requiere una instancia de MongoDB accesible y configuración externa.

En Windows se puede utilizar Docker Desktop con WSL 2.

No es necesario instalar Node.js ni npm en el sistema anfitrión para ejecutar la imagen de producción de ShipNow.

---

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/C-Lionel/Backend-III_ShipNow.git
```

Ingresar al proyecto:

```bash
cd Backend-III_ShipNow
```

Realizar una instalación limpia de las dependencias:

```bash
npm ci --include=dev
```

Este comando utiliza las versiones registradas en `package-lock.json`.

También es posible instalar las dependencias mediante:

```bash
npm install --include=dev
```

Se recomienda utilizar `npm ci` para instalaciones reproducibles.

Las dependencias de desarrollo son necesarias para utilizar Nodemon y ejecutar la suite de testing.

### Configuración inicial

Crear un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`.

En Linux, macOS o Git Bash:

```bash
cp .env.example .env
```

Completar los datos de conexión correspondientes.

Ejemplo:

```env
PORT=8080
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/shipnow
NODE_ENV=development
LOG_LEVEL=debug
SWAGGER_ENABLED=true
```

La URI anterior es únicamente un ejemplo.

Debe reemplazarse por una conexión válida de MongoDB.

El archivo `.env` contiene información sensible y no debe subirse al repositorio.

---

## Configuración de entornos

La configuración de la aplicación se centraliza en:

```text
src/config/config.js
```

Este archivo administra y valida las variables necesarias antes de iniciar la aplicación.

### Variables de entorno

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto HTTP de la aplicación | `8080` |
| `MONGODB_URI` | URI de conexión a MongoDB | URI de MongoDB Atlas |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `LOG_LEVEL` | Nivel de logging | `debug` |
| `SWAGGER_ENABLED` | Habilita o deshabilita Swagger UI | `true` (predeterminado) |

### Validaciones

La configuración verifica:

- La existencia de las variables obligatorias fuera del entorno de testing.
- Que las variables requeridas no se encuentren vacías.
- Que el puerto sea un número entero válido.
- Que el puerto se encuentre entre 1 y 65535.
- Que el entorno sea reconocido.
- Que el nivel de logging sea válido.
- Que `SWAGGER_ENABLED`, cuando se proporciona, sea `true` o `false`.

Los entornos admitidos son:

```text
development
test
production
```

Los niveles de logging admitidos son:

```text
fatal
error
warning
info
http
debug
```

La configuración exportada se mantiene centralizada mediante un objeto protegido con `Object.freeze()`.

### Development

Configuración orientativa:

```env
PORT=8080
MONGODB_URI=URI_DE_MONGODB
NODE_ENV=development
LOG_LEVEL=debug
SWAGGER_ENABLED=true
```

Características:

- Desarrollo local.
- Logs de consola.
- Archivos de logs.
- Swagger completo cuando está habilitado.
- Generación de mocks.
- Seed habilitado.
- Endpoint de prueba de logging.

### Test

El entorno de testing se configura automáticamente mediante el script de `package.json`.

```env
NODE_ENV=test
```

Características:

- Base de datos temporal independiente.
- Puerto de configuración de testing: 8081.
- Sin necesidad de credenciales de MongoDB Atlas.
- Sin carga del archivo `.env` de desarrollo.
- Seed deshabilitado.
- Mocks disponibles.
- Endpoint de logging disponible para pruebas.
- Logging silenciado para evitar ruido durante la ejecución de la suite.

El archivo `.env.test.example` documenta el comportamiento del entorno de pruebas.

No es necesario crear un archivo `.env.test` para ejecutar la suite actual.

### Production

Configuración orientativa:

```env
PORT=8080
MONGODB_URI=URI_DE_MONGODB
NODE_ENV=production
LOG_LEVEL=info
SWAGGER_ENABLED=true
```

Características:

- Logging menos detallado.
- Logs almacenados en archivos.
- Sin transporte de consola.
- Endpoints internos deshabilitados.
- Swagger sin las categorías Mocks y Logger cuando está habilitado.
- Configuración compatible con Docker.

### Niveles predeterminados de logging

Cuando no se proporciona `LOG_LEVEL`, se utilizan los siguientes valores:

| Entorno | Nivel predeterminado |
|---|---|
| `development` | `debug` |
| `test` | `error` |
| `production` | `info` |

En testing, Winston permanece silenciado.

### Disponibilidad de funcionalidades por entorno

| Funcionalidad | Development | Test | Production |
|---|---|---|---|
| Usuarios | Sí | Sí | Sí |
| Pedidos | Sí | Sí | Sí |
| Entregas | Sí | Sí | Sí |
| Health Check | Sí | Sí | Sí |
| Swagger | Configurable | Configurable | Configurable |
| Tracking | Sí | Sí | Sí |
| GET de mocks | Sí | Sí | No |
| Seed | Sí | No | No |
| Logger test | Sí | Sí | No |
| Logs en consola | Sí | No | No |
| Logs en archivos | Sí | No | Sí |

En producción, los endpoints internos no se registran en la aplicación Express.

Por lo tanto, acceder a ellos genera HTTP `404` con código `ROUTE_NOT_FOUND`.

Esta restricción es efectiva en la API y no consiste únicamente en ocultar los endpoints de Swagger.

`SWAGGER_ENABLED` es opcional, tiene valor predeterminado `true` y se valida estrictamente. Con `false` no se monta Swagger UI; sus rutas devuelven HTTP 404. Esta opción no constituye autenticación ni control de acceso a los endpoints de negocio.

---

## Ejecución

### Desarrollo

```bash
npm run dev
```

Nodemon reinicia la aplicación cuando se modifican los archivos correspondientes.

### Ejecución normal

```bash
npm start
```

El comportamiento depende del valor configurado en `NODE_ENV`.

### Ejecución local en producción

Configurar el archivo `.env` con:

```env
NODE_ENV=production
LOG_LEVEL=info
SWAGGER_ENABLED=true
```

Ejecutar:

```bash
npm start
```

### Ejecución con Docker Compose

```bash
docker compose up -d --build
docker compose ps
```

Compose configura la API en producción y utiliza MongoDB en su red interna. No es necesario copiar `.env.example` para este modo. Detener el servidor local u otro contenedor que ocupe el puerto 8080 antes de iniciar los servicios.

### URLs principales

Con el puerto predeterminado:

| Recurso | URL |
|---|---|
| API | http://localhost:8080 |
| Health Check | http://localhost:8080/api/health |
| Swagger | http://localhost:8080/api/docs |
| Usuarios | http://localhost:8080/api/users |
| Pedidos | http://localhost:8080/api/orders |
| Entregas | http://localhost:8080/api/deliveries |

El servidor comienza a escuchar solicitudes después de establecer la conexión inicial con MongoDB.

Si la inicialización falla, se registra el error correspondiente.

---

## Health Check

Disponible en todos los entornos:

```http
GET /api/health
```

El endpoint informa la disponibilidad HTTP y el estado de conexión de Mongoose mediante `mongoose.connection.readyState`.

### Respuesta saludable — HTTP 200

```json
{
  "status": "ok",
  "environment": "production",
  "uptime": 142,
  "timestamp": "2026-12-08T17:00:00.000Z",
  "database": {
    "status": "connected"
  }
}
```

### Respuesta no saludable — HTTP 503

```json
{
  "status": "error",
  "environment": "production",
  "uptime": 142,
  "timestamp": "2026-12-08T17:00:00.000Z",
  "database": {
    "status": "disconnected"
  }
}
```

### Campos

| Campo | Descripción |
|---|---|
| `status` | `ok` cuando Mongoose está conectado; `error` en otro caso |
| `environment` | Entorno activo |
| `uptime` | Segundos de ejecución del proceso |
| `timestamp` | Fecha y hora ISO |
| `database.status` | Estado de conexión de Mongoose |

Estados contemplados: `disconnected` (0), `connected` (1), `connecting` (2), `disconnecting` (3) y `unknown` para otros valores.

El servidor inicia después de establecer la conexión inicial con MongoDB. Si pierde la conexión y Mongoose informa un estado distinto de conectado, el endpoint devuelve 503. No ejecuta un ping independiente a MongoDB en cada solicitud; informa el estado conocido por Mongoose. El tiempo de detección de una pérdida de conexión depende del controlador.

```bash
curl -i http://localhost:8080/api/health
```

Docker consulta este endpoint automáticamente. Una respuesta 200 representa éxito; otra respuesta o un fallo de conexión representa un fallo del healthcheck.

---

## Endpoints

### Usuarios

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/users` | Listar usuarios con filtros y paginación |
| POST | `/api/users` | Registrar un cliente |
| GET | `/api/users/:id` | Obtener un usuario por ID |
| PUT | `/api/users/:id` | Actualizar un usuario |
| DELETE | `/api/users/:id` | Eliminar un usuario |
| POST | `/api/users/:id/documents` | Cargar un documento de usuario |

#### Reglas de negocio

- El registro público permite crear usuarios con rol `customer`.
- Las contraseñas se almacenan mediante bcrypt.
- Las contraseñas no se incluyen en las respuestas.
- Los emails se normalizan eliminando espacios externos y convirtiéndolos a minúsculas.
- No se permiten emails duplicados.
- No se permite modificar directamente el rol de un usuario.
- Los documentos se cargan mediante endpoints específicos.
- Se rechazan propiedades no autorizadas.

#### Ejemplo de creación

```json
{
  "firstName": "Juan",
  "lastName": "Perez",
  "email": "juan@example.com",
  "password": "Password123",
  "role": "customer"
}
```

#### Ejemplo de actualización

```json
{
  "firstName": "Juan Carlos",
  "email": "nuevo.email@example.com"
}
```

#### Ejemplos de consultas

```http
GET /api/users?page=1&limit=10
GET /api/users?role=customer
GET /api/users?role=driver&page=1&limit=5
```

### Pedidos

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/orders` | Listar pedidos con filtros y paginación |
| POST | `/api/orders` | Crear un pedido |
| GET | `/api/orders/:id` | Obtener un pedido por ID |
| PUT | `/api/orders/:id` | Actualizar un pedido |
| DELETE | `/api/orders/:id` | Eliminar un pedido |

#### Reglas de negocio

- Cada pedido pertenece a un usuario con rol `customer`.
- El cliente debe existir.
- El pedido debe contener al menos un ítem.
- El nombre de cada ítem debe ser válido.
- Las cantidades deben ser números finitos mayores o iguales a 1.
- Los precios deben ser números finitos mayores o iguales a 0.
- El total se calcula automáticamente.
- El costo de envío es establecido por el servidor.
- La prioridad predeterminada es `normal`.
- El estado inicial es `created`.
- No se permite modificar directamente campos protegidos.
- No se permite eliminar un pedido con una entrega asociada.

#### Ejemplo de creación

```json
{
  "customer": "ID_DEL_CLIENTE",
  "items": [
    {
      "name": "Teclado mecanico",
      "quantity": 2,
      "price": 5000
    },
    {
      "name": "Mouse inalambrico",
      "quantity": 1,
      "price": 3000
    }
  ],
  "deliveryAddress": "San Martin 123",
  "priority": "normal"
}
```

Cálculo realizado por el servidor:

```text
Teclado: 2 x 5000 = 10000
Mouse:   1 x 3000 = 3000

Importe de items: 13000
Costo de envio:      10
Total:            13010
```

Si no se proporciona `declaredValue`, se utiliza la suma de los importes de los ítems.

#### Ejemplo de actualización

```json
{
  "status": "in_transit",
  "priority": "high"
}
```

#### Ejemplos de consultas

```http
GET /api/orders?page=1&limit=10
GET /api/orders?status=created
GET /api/orders?priority=high
GET /api/orders?customer=ID_DEL_CLIENTE
GET /api/orders?status=created&priority=normal&page=1&limit=5
```

### Entregas

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/deliveries` | Listar entregas con filtros y paginación |
| POST | `/api/deliveries` | Crear una entrega |
| GET | `/api/deliveries/:id` | Obtener una entrega por ID |
| GET | `/api/deliveries/:id/tracking` | Consultar el seguimiento del envío |
| PUT | `/api/deliveries/:id` | Actualizar una entrega |
| DELETE | `/api/deliveries/:id` | Eliminar una entrega |
| POST | `/api/deliveries/:id/proof` | Cargar un comprobante |

#### Reglas de negocio

- Cada entrega está asociada a un pedido.
- El pedido debe existir.
- No se permite más de una entrega por pedido.
- El repartidor es opcional.
- Cuando se indica un repartidor, debe existir y tener rol `driver`.
- Sin repartidor, la entrega comienza con estado `pending`.
- Con repartidor, la entrega comienza con estado `assigned`.
- La prioridad predeterminada es `normal`.
- No se permite cambiar el pedido asociado mediante PUT.
- No se permite modificar directamente los comprobantes.
- Las fechas internas no pueden establecerse arbitrariamente mediante POST o PUT.
- La primera asignación de un repartidor registra `assignedAt` si todavía no existe.
- La primera actualización al estado `delivered` registra `deliveredAt` si todavía no existe. Las fechas registradas se conservan en actualizaciones posteriores.
- La eliminación de una entrega desvincula su referencia del pedido asociado.

#### Ejemplo de creación

```json
{
  "order": "ID_DEL_PEDIDO",
  "driver": "ID_DEL_REPARTIDOR",
  "priority": "normal"
}
```

También puede crearse una entrega sin repartidor:

```json
{
  "order": "ID_DEL_PEDIDO",
  "priority": "normal"
}
```

#### Ejemplo de actualización

```json
{
  "status": "in_transit",
  "priority": "high"
}
```

#### Ejemplos de consultas

```http
GET /api/deliveries?page=1&limit=10
GET /api/deliveries?status=assigned
GET /api/deliveries?priority=high
GET /api/deliveries?driver=ID_DEL_REPARTIDOR
GET /api/deliveries?status=assigned&priority=normal&page=1&limit=5
```

### Mocks

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/mocks/users?qty=5` | Generar usuarios simulados |
| GET | `/api/mocks/drivers?qty=5` | Generar repartidores simulados |
| GET | `/api/mocks/orders?qty=5` | Generar pedidos simulados |
| GET | `/api/mocks/deliveries?qty=5` | Generar entregas simuladas |
| POST | `/api/mocks/seed` | Insertar datos simulados en MongoDB |

Los endpoints GET están disponibles únicamente en desarrollo y testing.

El Seed solamente puede ejecutarse en desarrollo.

### Logger

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/logger-test` | Generar mensajes de prueba de Winston |

Disponible en desarrollo y testing.

### Health

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Verificar el estado de la aplicación |

Disponible en todos los entornos.

---

## Tracking de envíos

El seguimiento reutiliza los modelos Order y Delivery y la arquitectura Controller → Service → Repository. No requiere nuevas colecciones.

```http
GET /api/deliveries/:id/tracking
```

### Ejemplo de respuesta — HTTP 200

```json
{
  "status": "success",
  "payload": {
    "deliveryId": "671a2b3c4d5e6f7890123458",
    "orderId": "671a2b3c4d5e6f7890123457",
    "status": "in_transit",
    "priority": "normal",
    "driver": {
      "_id": "671a2b3c4d5e6f7890123459",
      "firstName": "Carlos",
      "lastName": "Gomez"
    },
    "assignedAt": "2026-12-08T15:00:00.000Z",
    "deliveredAt": null,
    "createdAt": "2026-12-08T14:00:00.000Z",
    "updatedAt": "2026-12-08T16:00:00.000Z"
  }
}
```

Los identificadores y fechas son ilustrativos. El endpoint devuelve datos básicos del repartidor, no sus contraseñas, documentos ni email. Tampoco devuelve comprobantes ni el detalle completo del pedido. Cuando una referencia poblada no existe, `orderId` o `driver` pueden ser `null`.

| HTTP | Resultado |
|---|---|
| 200 | Seguimiento obtenido correctamente |
| 400 | `INVALID_DELIVERY_ID` |
| 404 | `DELIVERY_NOT_FOUND` |
| 500 | `INTERNAL_SERVER_ERROR` |

### Flujo de ejemplo

1. Crear un cliente y un pedido.
2. Crear una entrega sin repartidor (`pending`).
3. Si existe un repartidor válido, actualizar `driver` y `status: assigned` mediante PUT.
4. Actualizar el estado a `in_transit`.
5. Actualizar el estado a `delivered`.
6. Consultar el tracking después de cada actualización.

```bash
curl -i http://localhost:8080/api/deliveries/ID_DE_LA_ENTREGA/tracking
```

Para asignar un repartidor existente:

```json
{
  "driver": "ID_DEL_REPARTIDOR",
  "status": "assigned"
}
```

Para finalizar la entrega mediante PUT:

```json
{
  "status": "delivered"
}
```

El servidor administra las fechas internas, conserva las primeras fechas registradas y rechaza su modificación directa por el cliente. No se reconstruyen automáticamente fechas históricas faltantes. El flujo anterior es ilustrativo: la API no impone una máquina de estados secuencial ni sincroniza automáticamente todos los estados del pedido y la entrega. El seguimiento representa el estado actual y las fechas registradas, no un historial completo de eventos ni geolocalización en tiempo real.

En Compose es posible probar una entrega sin repartidor; el registro público de usuarios no admite crear drivers. Para disponer de repartidores mediante el seed se utiliza el entorno de desarrollo conectado a una base compatible con transacciones.

---

## Constantes del dominio

Las constantes se encuentran centralizadas en:

```text
src/constants/index.js
```

Esto permite reutilizar los mismos valores en modelos, servicios, validaciones y generación de datos simulados.

### Roles

```text
admin
customer
driver
store
```

### Estados de pedidos

```text
created
assigned
picked_up
in_transit
delivered
cancelled
```

### Estados de entregas

```text
pending
assigned
in_transit
delivered
```

### Prioridades

```text
low
normal
high
```

### Tipos de documentos

```text
user_document
driver_license
delivery_proof
```

---

## Mocks y Seed

### Generación de datos simulados

Los endpoints GET de mocks generan datos en memoria.

No realizan inserciones en MongoDB.

Ejemplos:

```bash
curl "http://localhost:8080/api/mocks/users?qty=5"
```

```bash
curl "http://localhost:8080/api/mocks/drivers?qty=3"
```

```bash
curl "http://localhost:8080/api/mocks/orders?qty=5"
```

```bash
curl "http://localhost:8080/api/mocks/deliveries?qty=5"
```

Los ejemplos deben ejecutarse en desarrollo o testing.

### Validación de cantidades

El parámetro `qty` admite cantidades enteras entre 1 y 100.

Cuando no se proporciona, se utiliza 10.

La validación se encuentra centralizada en el servicio de mocks mediante `validateQuantity()`.

Se admiten:

- Números enteros dentro del rango permitido.
- Strings formados por dígitos decimales cuyo valor se encuentra dentro del rango.

Se rechazan:

- Cantidades iguales a cero.
- Cantidades negativas.
- Cantidades superiores a 100.
- Números no enteros.
- Strings vacíos.
- Strings con espacios.
- Booleanos.
- Valores nulos.
- Arrays.
- Objetos.
- Parámetros repetidos.
- Operadores NoSQL.
- Notación hexadecimal o científica enviada como texto.

Ejemplo inválido:

```bash
curl -i "http://localhost:8080/api/mocks/users?qty=101"
```

Respuesta esperada:

```json
{
  "status": "error",
  "message": "La cantidad debe ser un número entero entre 1 y 100",
  "code": "INVALID_MOCK_QUANTITY"
}
```

Código HTTP:

```text
400 Bad Request
```

### Seed de datos simulados

El endpoint:

```http
POST /api/mocks/seed
```

Permite insertar clientes, repartidores, pedidos y entregas relacionados en MongoDB.

Ejemplo:

```json
{
  "qty": 2
}
```

Respuesta exitosa:

```json
{
  "status": "success",
  "message": "Datos simulados insertados correctamente",
  "payload": {
    "customers": 2,
    "drivers": 2,
    "orders": 2,
    "deliveries": 2
  }
}
```

### Proceso de generación

1. Generar clientes y repartidores.
2. Hashear las contraseñas mediante bcrypt.
3. Insertar los usuarios.
4. Generar pedidos asociados a los clientes.
5. Generar entregas asociadas a pedidos y repartidores.
6. Actualizar las referencias entre pedidos y entregas.

Las operaciones de persistencia del Seed se realizan dentro de una transacción de MongoDB.

El Seed reutiliza la validación de cantidades del servicio de mocks.

### Restricciones

| Entorno | Resultado |
|---|---|
| `development` | Disponible |
| `test` | HTTP 403 — `SEED_FORBIDDEN` |
| `production` | HTTP 404 — `ROUTE_NOT_FOUND` |

**Importante:** el Seed modifica la base de datos. Debe utilizarse únicamente en un entorno de desarrollo controlado.

---

## Manejo centralizado de errores

La API implementa un sistema centralizado para mantener respuestas HTTP consistentes.

### AppError

Archivo:

```text
src/utils/errors.js
```

Define una clase personalizada que extiende `Error`.

Permite representar errores mediante:

- `message`
- `statusCode`
- `code`

### ErrorDictionary

Archivo:

```text
src/utils/errorDictionary.js
```

Centraliza los códigos HTTP, mensajes e identificadores de error.

### Middleware global

Archivo:

```text
src/middlewares/error.middleware.js
```

Procesa los errores derivados mediante `next(error)`.

Contempla:

- Errores personalizados.
- Errores de validación de Mongoose.
- Identificadores inválidos.
- Errores de JSON.
- Cuerpos HTTP que superan el límite permitido.
- Errores de claves duplicadas.
- Errores de Multer.
- Rutas inexistentes.
- Errores inesperados.

### Formato de respuesta

```json
{
  "status": "error",
  "message": "Usuario no encontrado",
  "code": "USER_NOT_FOUND"
}
```

El código HTTP se establece en la respuesta y no se incluye dentro del JSON.

### Errores de claves duplicadas

El middleware contempla el código `11000` de MongoDB.

Cuando el error corresponde al campo `email`, se transforma en:

```text
HTTP 409
EMAIL_ALREADY_EXISTS
```

Cuando corresponde al campo `order` de una entrega:

```text
HTTP 409
DELIVERY_ALREADY_EXISTS
```

Esto complementa las validaciones realizadas previamente por los servicios.

Las restricciones únicas de MongoDB permiten proteger los datos incluso cuando varias solicitudes intentan insertar registros duplicados concurrentemente.

### Clasificación de errores

- Los errores controlados 4xx se registran mediante `warning`.
- Los errores controlados 5xx se registran mediante `error`.
- Los errores inesperados se registran internamente mediante `error`.

Los detalles internos y stack traces de errores inesperados no se exponen en las respuestas HTTP.

El registro de la ruta de la solicitud utiliza su path sin incluir los parámetros de consulta.

### Diccionario de errores

| Código | HTTP | Descripción |
|---|---:|---|
| `USER_NOT_FOUND` | 404 | Usuario no encontrado |
| `USER_ROLE_FORBIDDEN` | 403 | Rol no permitido |
| `EMAIL_ALREADY_EXISTS` | 409 | Email duplicado |
| `USER_ROLE_UPDATE_FORBIDDEN` | 403 | Modificación de rol no permitida |
| `INVALID_PASSWORD` | 400 | Contraseña inválida |
| `ORDER_NOT_FOUND` | 404 | Pedido inexistente |
| `ORDER_CUSTOMER_NOT_FOUND` | 400 | Cliente inexistente |
| `INVALID_CUSTOMER_ROLE` | 400 | Rol de cliente inválido |
| `ORDER_ITEMS_REQUIRED` | 400 | Pedido sin ítems |
| `ORDER_PROTECTED_FIELDS` | 403 | Modificación de campos protegidos |
| `ORDER_HAS_DELIVERY` | 409 | Pedido con entrega asociada |
| `DELIVERY_NOT_FOUND` | 404 | Entrega inexistente |
| `INVALID_DELIVERY_ID` | 400 | ID de entrega inválido |
| `INVALID_ORDER_ID` | 400 | ID de pedido inválido |
| `DELIVERY_ALREADY_EXISTS` | 409 | Entrega duplicada |
| `INVALID_DRIVER_ID` | 400 | ID de repartidor inválido |
| `INVALID_DRIVER` | 400 | Repartidor inválido |
| `DELIVERY_ORDER_CHANGE_FORBIDDEN` | 400 | Cambio de pedido no permitido |
| `INVALID_MOCK_QUANTITY` | 400 | Cantidad de mocks inválida |
| `SEED_FORBIDDEN` | 403 | Seed no permitido |
| `INVALID_ID` | 400 | Identificador inválido |
| `INVALID_JSON` | 400 | JSON mal formado |
| `PAYLOAD_TOO_LARGE` | 413 | Cuerpo HTTP superior a 100 kB |
| `VALIDATION_ERROR` | 400 | Error de validación |
| `ROUTE_NOT_FOUND` | 404 | Ruta inexistente |
| `INTERNAL_SERVER_ERROR` | 500 | Error interno |
| `FILE_REQUIRED` | 400 | Archivo obligatorio |
| `INVALID_FILE_TYPE` | 400 | Formato de archivo no permitido |
| `FILE_TOO_LARGE` | 413 | Archivo superior al tamaño máximo |
| `INVALID_FILE_FIELD` | 400 | Campo de archivo incorrecto |
| `INVALID_DOCUMENT_TYPE` | 400 | Tipo de documento inválido |
| `FILE_UPLOAD_ERROR` | 500 | Error durante la carga |

### Límite del cuerpo HTTP

`express.json()` y `express.urlencoded()` se configuran explícitamente con `limit: "100kb"` (102.400 bytes). Las solicitudes que exceden el límite de estos parsers se rechazan antes de ejecutar la lógica de negocio.

```json
{
  "status": "error",
  "message": "El cuerpo de la solicitud supera el tamaño máximo permitido de 100 kB",
  "code": "PAYLOAD_TOO_LARGE"
}
```

La respuesta utiliza HTTP 413. Este límite es independiente de las cargas `multipart/form-data`, que se controlan mediante Multer y admiten hasta 5.242.880 bytes por archivo.

Ejemplo reproducible con Node.js:

```bash
node -e "fetch('http://localhost:8080/api/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({firstName:'A'.repeat(110000)})}).then(async r=>console.log(r.status,await r.json()))"
```

### Ejemplos de pruebas

Identificador inválido:

```bash
curl -i http://localhost:8080/api/users/123
```

Ruta inexistente:

```bash
curl -i http://localhost:8080/api/ruta-inexistente
```

Pedido inexistente:

```bash
curl -i http://localhost:8080/api/orders/000000000000000000000000
```

Paginación inválida:

```bash
curl -i "http://localhost:8080/api/users?page=0"
```

Límite superior al permitido:

```bash
curl -i "http://localhost:8080/api/orders?limit=101"
```

Filtro inválido:

```bash
curl -i "http://localhost:8080/api/users?role=invalid"
```

---

## Logging y monitoreo

La aplicación utiliza Winston para centralizar los registros.

Archivo:

```text
src/utils/logger.js
```

### Niveles personalizados

| Nivel | Prioridad | Descripción |
|---|---:|---|
| `fatal` | 0 | Fallos críticos |
| `error` | 1 | Errores internos |
| `warning` | 2 | Errores controlados |
| `info` | 3 | Eventos importantes |
| `http` | 4 | Información HTTP |
| `debug` | 5 | Diagnóstico |

La prioridad numérica más baja representa una mayor gravedad.

### Formato

Los registros incluyen fecha, hora, nivel y mensaje.

Ejemplo:

```text
2026-12-03 12:00:00 [info] Pedido creado correctamente
```

### Configuración según el entorno

#### Development

- Nivel predeterminado `debug`.
- Transporte de consola.
- Archivos de logs.
- Información detallada para desarrollo.

#### Test

- Nivel predeterminado `error`.
- Sin transportes activos.
- Logger silenciado.
- Reducción del ruido durante las pruebas automatizadas.

#### Production

- Nivel predeterminado `info`.
- Sin transporte de consola.
- Archivos de logs.
- Menor volumen de mensajes.

El nivel puede configurarse mediante `LOG_LEVEL`.

### Archivos de logs

```text
logs/
├── combined-YYYY-MM-DD.log
├── error-YYYY-MM-DD.log
├── combined.log -> combined-YYYY-MM-DD.log
└── error.log -> error-YYYY-MM-DD.log
```

Los nombres `combined.log` y `error.log` son enlaces simbólicos al archivo activo de cada transporte, mediante `createSymlink` y `symlinkName`. Se conserva la rotación por fecha y tamaño. La creación de enlaces en Windows puede depender de los permisos del sistema; su funcionamiento se comprobó en el contenedor Linux.

#### Archivo combined

Almacena los mensajes correspondientes al nivel de logging configurado y a niveles de mayor gravedad.

#### Archivo error

Almacena los mensajes de nivel `error` y `fatal`, sujetos a la configuración general del logger.

### Rotación automática

La rotación se realiza mediante `winston-daily-rotate-file`.

Configuración:

| Propiedad | Valor |
|---|---|
| Patrón de fecha | `YYYY-MM-DD` |
| Tamaño máximo por archivo | 10 MB |
| Retención | 14 días |

Winston también puede generar archivos auxiliares de auditoría utilizados por el sistema de rotación.

### Endpoint de prueba

```http
GET /api/logger-test
```

Genera mensajes de prueba utilizando los seis niveles personalizados.

Respuesta:

```json
{
  "status": "success",
  "message": "Prueba de logging ejecutada correctamente"
}
```

Disponible únicamente en desarrollo y testing.

En testing se verifica el comportamiento del endpoint, aunque los mensajes del logger permanecen silenciados.

### Optimización del logging

Durante el Módulo 8 se incorporaron las siguientes mejoras:

- Configuración centralizada mediante variables de entorno.
- Reducción de mensajes detallados en producción.
- Eliminación del transporte de consola fuera de desarrollo.
- Silenciamiento del logger durante testing.
- Clasificación diferenciada de errores 4xx y 5xx.
- Exclusión de parámetros de consulta de los mensajes del middleware.
- Evitar registros duplicados innecesarios en determinadas validaciones.

Los archivos de logs no forman parte del repositorio.

---

## Documentación Swagger

La aplicación dispone de documentación interactiva mediante Swagger UI y OpenAPI 3.0.0.

### Configuración

```text
src/config/swagger.config.js
```

### Archivos de documentación

```text
src/docs/
├── schemas.yaml
├── users.yaml
├── orders.yaml
├── deliveries.yaml
├── mocks.yaml
├── logger.yaml
└── health.yaml
```

### Acceso

```text
http://localhost:8080/api/docs
```

Swagger permite:

- Consultar endpoints.
- Revisar parámetros de ruta.
- Revisar filtros y parámetros de paginación.
- Visualizar los cuerpos de solicitud.
- Consultar respuestas HTTP.
- Revisar esquemas reutilizables.
- Ejecutar solicitudes reales mediante `Try it out`.
- Cargar archivos mediante `multipart/form-data`.
- Consultar metadatos de archivos.

### Documentación por entorno

Swagger adapta su documentación según `NODE_ENV` y su disponibilidad se controla mediante `SWAGGER_ENABLED`. La tabla siguiente corresponde a Swagger habilitado.

| Categoría | Development / Test | Production |
|---|---:|---:|
| Users | 6 | 6 |
| Orders | 5 | 5 |
| Deliveries | 7 | 7 |
| Health | 1 | 1 |
| Mocks | 5 | 0 |
| Logger | 1 | 0 |
| **Total** | **25** | **19** |

En producción se excluyen las rutas y categorías de mocks y logger.

Con `SWAGGER_ENABLED=false` no se registra Swagger UI, incluso en desarrollo. Con `true` (valor predeterminado) permanece accesible, con la documentación correspondiente al entorno. El tracking está documentado mediante un esquema específico dentro de `deliveries.yaml`, sin incrementar los 18 esquemas compartidos.

La documentación utiliza una URL relativa:

```yaml
servers:
  - url: /
    description: Servidor actual
```

Esto permite utilizar Swagger tanto en ejecución local como dentro de Docker sin depender de una dirección absoluta específica.

### Esquemas compartidos

La documentación contiene 18 esquemas reutilizables:

1. `ErrorResponse`
2. `SuccessResponse`
3. `UploadedDocument`
4. `User`
5. `UserListItem`
6. `UserCreate`
7. `CustomerSummary`
8. `OrderItem`
9. `Order`
10. `OrderListItem`
11. `Delivery`
12. `DeliverySummary`
13. `DeliveryDetail`
14. `OrderDetail`
15. `DriverSummary`
16. `DeliveryListItem`
17. `OrderWithVersion`
18. `DeliveryPopulatedDetail`

Los esquemas permiten representar de manera diferenciada los listados optimizados y las consultas individuales.

### Actualizaciones del Módulo 8

- Documentación de filtros.
- Documentación de paginación.
- Campos excluidos de los listados.
- Validación de ObjectId.
- Restricciones de campos autorizados.
- Normalización de emails.
- Errores de claves duplicadas.
- Protección de propiedades internas.
- Restricciones de operadores MongoDB.
- Cargas concurrentes de documentos y comprobantes.
- Actualizaciones atómicas.
- Validación estricta de cantidades de mocks.
- Documentación de Health Check.
- Restricción de endpoints internos en producción.

### Uso de Swagger UI

1. Iniciar la aplicación.
2. Abrir `http://localhost:8080/api/docs`.
3. Seleccionar una categoría.
4. Desplegar un endpoint.
5. Presionar `Try it out`.
6. Completar los parámetros necesarios.
7. Presionar `Execute`.
8. Revisar el código HTTP y la respuesta.

**Importante:** las operaciones POST, PUT y DELETE pueden modificar los datos de MongoDB.

---

## Colección Postman

La colección exportada en formato Postman v2.1 se encuentra en:

```text
postman/ShipNow.postman_collection.json
```

Incluye 33 solicitudes de usuarios, pedidos, entregas, tracking, mocks, Health Check y Logger, junto con ejemplos de solicitudes válidas e inválidas.

### Importación y uso

1. Abrir Postman y seleccionar Import.
2. Elegir el archivo JSON de la carpeta `postman/`.
3. Revisar las variables de la colección.
4. Confirmar que la API se encuentra disponible.
5. Ejecutar individualmente las solicitudes de interés.

| Variable | Uso |
|---|---|
| `baseUrl` | `http://localhost:8080` |
| `customerId` | Identificador de un cliente existente |
| `driverId` | Identificador de un repartidor existente |
| `orderId` | Identificador del pedido |
| `deliveryId` | Identificador de la entrega |

Las solicitudes de creación de cliente, pedido y entrega guardan sus identificadores mediante scripts de Postman cuando la operación tiene éxito. El repartidor debe existir previamente. Los archivos multipart se seleccionan manualmente desde la computadora del evaluador.

No ejecutar toda la colección indiscriminadamente: contiene operaciones de eliminación, seed y casos de error intencionales. En producción, mocks y logger responden 404. El registro público de drivers responde 403. Para utilizar el seed, iniciar desarrollo con MongoDB compatible con transacciones. Los IDs de una base de datos no son necesariamente válidos en otra; actualizar las variables al cambiar de entorno.

La colección complementa Swagger y la suite automatizada. Su importación y ejecución completa no forman parte de las verificaciones automatizadas realizadas.

---

## Testing automatizado

El proyecto incorpora pruebas automatizadas para verificar el comportamiento de la API y sus reglas de negocio.

### Herramientas

| Herramienta | Función |
|---|---|
| Mocha | Organización y ejecución de tests |
| Chai | Aserciones |
| Supertest | Solicitudes HTTP de prueba |
| cross-env | Configuración multiplataforma del entorno |
| mongodb-memory-server | Instancia temporal de MongoDB |

### Instalación de dependencias

```bash
npm ci --include=dev
```

### Ejecución de la suite

```bash
npm test
```

Resultado esperado de la suite del proyecto final:

```text
232 passing
```

La pre-entrega 8 registró 206 pruebas aprobadas. Durante las mejoras finales se confirmó una ejecución de 226 pruebas aprobadas y posteriormente se incorporaron seis pruebas de tracking. El total de 232 corresponde a la suite prevista; debe confirmarse mediante `npm test` en la revisión de cierre.

### Configuración del script

El script definido en `package.json` es:

```json
{
  "scripts": {
    "test": "cross-env NODE_ENV=test mocha --file tests/config/test.setup.js \"tests/**/*.test.js\" --timeout 10000"
  }
}
```

El script:

1. Configura `NODE_ENV=test`.
2. Ejecuta Mocha.
3. Carga la configuración global.
4. Busca todos los archivos `.test.js`.
5. Establece un timeout general de 10 segundos por test.

La inicialización de MongoDB temporal utiliza un timeout específico de 120 segundos.

### Configuración de MongoDB para testing

Archivo:

```text
tests/config/test.setup.js
```

Las pruebas utilizan una instancia temporal de MongoDB mediante `mongodb-memory-server`.

Nombre de la base:

```text
shipnow_test
```

Funcionamiento:

1. Se inicia una instancia temporal de MongoDB.
2. Mongoose se conecta a la instancia.
3. Se ejecutan las pruebas.
4. Los tests crean y consultan registros de prueba.
5. Se ejecutan los mecanismos de limpieza.
6. Mongoose cierra la conexión.
7. MongoDB temporal se detiene.
8. Los datos temporales se descartan.

La suite no necesita utilizar la base de MongoDB Atlas.

No es necesario proporcionar credenciales externas ni crear un archivo `.env.test`.

### Organización de pruebas

```text
tests/
├── config/
│   ├── test.setup.js
│   └── config.test.js
├── users/
│   ├── users.test.js
│   └── documents.test.js
├── orders/
│   └── orders.test.js
├── deliveries/
│   ├── deliveries.test.js
│   └── proofs.test.js
├── mocks/
│   └── mocks.test.js
├── logger/
│   └── logger.test.js
├── swagger/
│   └── swagger.test.js
├── middlewares/
│   ├── error.test.js
│   └── upload.test.js
├── health/
│   └── health.test.js
└── utils/
    └── pagination.test.js
```

También se incorporaron verificaciones automatizadas del Health Check, configuración y middleware global de errores.

### Pruebas de usuarios

Se verifica:

- Listado de usuarios.
- Creación de usuarios.
- Consulta por ID.
- Actualización de usuarios.
- Eliminación de usuarios.
- Restricción de roles.
- Validación de contraseñas.
- Hasheo de contraseñas.
- Exclusión de contraseñas en respuestas.
- Validación de identificadores.
- Normalización de emails.
- Rechazo de emails duplicados.
- Rechazo de emails duplicados durante actualizaciones.
- Paginación.
- Filtros por rol.
- Exclusión de campos innecesarios.
- Rechazo de propiedades desconocidas.
- Rechazo de operadores MongoDB.
- Protección de documentos.
- Solicitudes concurrentes con emails duplicados.

### Pruebas de pedidos

Se verifica:

- Listado de pedidos.
- Creación de pedidos.
- Consulta por ID.
- Actualización de estado y prioridad.
- Eliminación de pedidos.
- Validación de clientes.
- Validación del rol del cliente.
- Validación de ítems.
- Cálculo de importes.
- Valores predeterminados.
- Protección de campos internos.
- Restricción de operadores MongoDB.
- Relaciones con entregas.
- Restricción de eliminación de pedidos con entregas.
- Paginación.
- Filtros por estado, prioridad y cliente.
- Optimización de los campos devueltos.

### Pruebas de entregas

Se verifica:

- Listado de entregas.
- Creación con repartidor.
- Creación sin repartidor.
- Consulta por ID.
- Actualización de estado.
- Actualización de prioridad.
- Asignación de repartidores.
- Validación de repartidores.
- Validación del pedido asociado.
- Prevención de entregas duplicadas.
- Restricción única de MongoDB.
- Eliminación y desvinculación del pedido.
- Protección de relaciones.
- Protección de fechas internas.
- Protección de comprobantes.
- Rechazo de campos desconocidos.
- Rechazo de operadores MongoDB.
- Paginación.
- Filtros por estado, prioridad y repartidor.
- Tracking con y sin repartidor.
- Flujo de creación, asignación, tránsito y entrega.
- Registro y conservación de las fechas internas.
- Errores 400 y 404 del tracking.

### Pruebas de mocks

Se verifica:

- Generación predeterminada de datos.
- Generación de cantidades personalizadas.
- Generación de clientes.
- Generación de repartidores.
- Generación de pedidos.
- Generación de entregas.
- Exclusión de contraseñas.
- Cantidades mínimas y máximas.
- Rechazo de cantidades inválidas.
- Rechazo de parámetros repetidos.
- Rechazo de arrays y objetos.
- Rechazo de operadores NoSQL.
- Validación de tipos JavaScript.
- Restricción del Seed durante testing.

### Pruebas de documentos y comprobantes

Se verifica:

- Cargas válidas.
- Cargas de licencias.
- Cargas de comprobantes.
- Rechazo de formatos inválidos.
- Rechazo de archivos superiores a 5 MB.
- Rechazo de solicitudes sin archivo.
- Rechazo de nombres de campos incorrectos.
- Validación de identificadores.
- Validación de recursos existentes.
- Persistencia de metadatos.
- Existencia física de archivos.
- Resolución de rutas relativas.
- Normalización de extensiones.
- Protección de arreglos de metadatos.
- Cargas concurrentes.
- Conservación de archivos y metadatos anteriores.
- Generación de nombres físicos únicos.

### Pruebas del middleware de errores

Se verifica:

- Transformación de errores E11000 de emails.
- Transformación de errores E11000 de entregas.
- Tratamiento de claves duplicadas no contempladas.
- Clasificación de errores 4xx.
- Clasificación de errores 5xx.
- Protección de detalles internos.
- Exclusión de parámetros de consulta en los logs.
- Rechazo de cuerpos JSON y URL encoded superiores a 100 kB.
- Comprobación del límite exacto y de JSON inválido.

### Pruebas adicionales

La suite también verifica:

- Configuración de Winston.
- Disponibilidad del endpoint de logging.
- Configuración del entorno de testing.
- Disponibilidad de Swagger.
- Recursos estáticos de Swagger.
- Documentación de endpoints.
- Creación automática de directorios.
- Funcionamiento de Health Check y estados de conexión de Mongoose.
- Swagger habilitado y deshabilitado, incluidos recursos estáticos.
- Validación y valores predeterminados de `SWAGGER_ENABLED`.

### Evolución de la suite

| Etapa | Total de tests |
|---|---:|
| Módulo 6 | 61 |
| Módulo 7 | 83 |
| Módulo 8 antes de la auditoría | 159 |
| Módulo 8 después de la auditoría | 206 |
| Mejoras finales del profesor (ejecución confirmada) | 226 |
| Proyecto final con tracking (total previsto) | 232 |

Durante el Módulo 8 se incorporaron 123 pruebas adicionales respecto al cierre del Módulo 7.

De ellas, 47 corresponden a las pruebas de regresión incorporadas durante la auditoría técnica.

### Tests de regresión de la auditoría

| Componente | Nuevos tests |
|---|---:|
| Usuarios | 9 |
| Pedidos | 10 |
| Entregas | 10 |
| Documentos concurrentes | 2 |
| Comprobantes concurrentes | 2 |
| Mocks | 8 |
| Middleware de errores | 6 |
| **Total** | **47** |

### Ampliación para el proyecto final

| Componente | Nuevos tests |
|---|---:|
| Health Check | 4 |
| Límites HTTP y middleware | 5 |
| Disponibilidad de Swagger | 4 |
| Configuración | 7 |
| Tracking | 6 |
| **Total** | **26** |

### Aislamiento y limpieza

Los tests utilizan hooks como:

```text
before
beforeEach
afterEach
after
```

Estos hooks permiten preparar y eliminar los registros necesarios.

Las pruebas de carga también eliminan los archivos físicos de prueba registrados por los mecanismos de limpieza.

La base de datos temporal se descarta al finalizar la suite.

Los datos de testing permanecen separados de la base utilizada en desarrollo y producción.

### Consideraciones

- La primera ejecución puede requerir descargar el ejecutable de MongoDB.
- Las dependencias de testing deben estar instaladas.
- Los tests se ejecutan localmente mediante npm.
- La imagen de Docker de producción no contiene las dependencias de desarrollo ni la carpeta de tests.
- La cantidad de tests aprobados no representa por sí sola un porcentaje de cobertura de código.

### Resolución de problemas

Si aparece:

```text
cross-env: not found
```

Ejecutar:

```bash
npm ci --include=dev
```

Luego:

```bash
npm test
```

No es necesario instalar las herramientas de testing globalmente.

---

## Carga de archivos con Multer

La aplicación permite asociar documentos a usuarios y comprobantes a entregas.

Los archivos se almacenan físicamente en el sistema de archivos y sus metadatos se registran en MongoDB.

### Configuración centralizada

```text
src/middlewares/upload.middleware.js
```

El middleware utiliza `multer.diskStorage()` y centraliza:

- Directorios de almacenamiento.
- Nombres de archivos.
- Extensiones permitidas.
- Tipos MIME declarados.
- Tamaños máximos.
- Cantidad de archivos por solicitud.
- Resolución de rutas.

### Directorios

```text
uploads/
├── temp/
├── user-documents/
├── driver-licenses/
└── delivery-proofs/
```

| Directorio | Función |
|---|---|
| `temp/` | Almacenamiento temporal |
| `user-documents/` | Documentos generales de usuarios |
| `driver-licenses/` | Licencias de conducir |
| `delivery-proofs/` | Comprobantes de entregas |

### Creación automática de directorios

Durante el Módulo 8 se reemplazaron las operaciones sincrónicas de inicialización por operaciones asincrónicas mediante `node:fs/promises`.

Se utiliza `fs.mkdir()` con la opción:

```javascript
{
  recursive: true
}
```

Los directorios independientes pueden inicializarse concurrentemente mediante `Promise.all()`.

La aplicación no requiere que las carpetas se creen manualmente antes de iniciar.

### Formatos permitidos

| Formato | Extensiones | MIME |
|---|---|---|
| PDF | `.pdf` | `application/pdf` |
| JPG/JPEG | `.jpg`, `.jpeg` | `image/jpeg` |
| PNG | `.png` | `image/png` |
| WebP | `.webp` | `image/webp` |

Se valida tanto la extensión como el tipo MIME declarado del archivo.

La validación actual no realiza un análisis completo del contenido binario ni un escaneo antimalware.

### Normalización de extensiones

Se aceptan extensiones en mayúsculas, minúsculas o combinaciones de ambas.

Ejemplos:

```text
documento.pdf
DOCUMENTO.PDF
imagen.PNG
licencia.JpG
comprobante.WEBP
```

La extensión se normaliza mediante:

```javascript
path.extname(file.originalname).toLowerCase();
```

El nombre original se conserva en `originalName`.

El nombre de almacenamiento utiliza la extensión normalizada.

### Tamaño máximo

```text
5 MB por archivo
5.242.880 bytes
```

La configuración utiliza:

```javascript
5 * 1024 * 1024
```

Se permite un archivo por solicitud.

Un archivo superior al tamaño máximo genera:

```text
HTTP 413
FILE_TOO_LARGE
```

### Nombres únicos

Se utiliza `randomUUID()` para generar nombres de almacenamiento.

Ejemplo:

```text
390f9446-1a84-4294-b0cd-51120118d839.png
```

Esto permite almacenar archivos con nombres originales repetidos sin depender de esos nombres como identificadores físicos.

### Documentos de usuarios

Endpoint:

```http
POST /api/users/:id/documents
```

Tipo de contenido:

```text
multipart/form-data
```

Campos:

| Campo | Tipo | Descripción |
|---|---|---|
| `documentType` | Text | Tipo de documento |
| `document` | File | Archivo adjunto |

Tipos admitidos:

```text
user_document
driver_license
```

Ejemplo de documento:

```bash
curl -X POST "http://localhost:8080/api/users/ID_DEL_USUARIO/documents" \
  -F "documentType=user_document" \
  -F "document=@documento.pdf"
```

Ejemplo de licencia:

```bash
curl -X POST "http://localhost:8080/api/users/ID_DEL_USUARIO/documents" \
  -F "documentType=driver_license" \
  -F "document=@licencia.pdf"
```

Reemplazar `ID_DEL_USUARIO` por un identificador existente.

Los archivos indicados deben existir en la computadora desde la cual se ejecuta cURL.

### Proceso de carga de documentos

1. Validar el identificador y la existencia del usuario.
2. Recibir el archivo mediante Multer.
3. Validar el formato declarado y el tamaño.
4. Generar un nombre único.
5. Almacenar temporalmente el archivo.
6. Validar el tipo de documento.
7. Trasladar el archivo a su directorio definitivo.
8. Generar la ruta relativa.
9. Registrar los metadatos mediante una actualización atómica.
10. Devolver el usuario actualizado.

La operación exitosa devuelve HTTP `200`.

### Comprobantes de entregas

Endpoint:

```http
POST /api/deliveries/:id/proof
```

Tipo de contenido:

```text
multipart/form-data
```

Campo requerido:

| Campo | Tipo | Descripción |
|---|---|---|
| `proof` | File | Comprobante de entrega |

Ejemplo:

```bash
curl -X POST "http://localhost:8080/api/deliveries/ID_DE_LA_ENTREGA/proof" \
  -F "proof=@comprobante.png"
```

Los archivos se almacenan en:

```text
uploads/delivery-proofs/
```

Los metadatos se incorporan al arreglo `proofs`.

Una entrega puede contener múltiples comprobantes, cargados mediante solicitudes individuales.

La carga no modifica automáticamente el estado de la entrega.

La operación exitosa devuelve HTTP `200`.

### Persistencia de metadatos

Los documentos y comprobantes utilizan los siguientes campos:

| Campo | Descripción |
|---|---|
| `originalName` | Nombre original |
| `fileName` | Nombre único de almacenamiento |
| `path` | Ruta relativa |
| `mimeType` | Tipo MIME |
| `size` | Tamaño en bytes |
| `documentType` | Categoría del documento |
| `uploadedAt` | Fecha de carga |

Ejemplo:

```json
{
  "originalName": "documento.pdf",
  "fileName": "550e8400-e29b-41d4-a716-446655440000.pdf",
  "path": "user-documents/550e8400-e29b-41d4-a716-446655440000.pdf",
  "mimeType": "application/pdf",
  "size": 245760,
  "documentType": "user_document",
  "uploadedAt": "2026-12-03T12:00:00.000Z"
}
```

Los metadatos de usuarios se almacenan en:

```text
User.documents
```

Los metadatos de entregas se almacenan en:

```text
Delivery.proofs
```

### Rutas relativas y portabilidad

Los metadatos de las nuevas cargas utilizan rutas relativas al directorio `uploads/`.

Ejemplos:

```text
user-documents/documento.pdf
driver-licenses/licencia.pdf
delivery-proofs/comprobante.png
```

Las rutas no incluyen:

- Letra de unidad.
- Nombre del usuario del sistema operativo.
- Ubicación absoluta del proyecto.
- Prefijo `uploads/`.

Los separadores se normalizan utilizando `/`.

Esto mejora la portabilidad entre Windows, Linux y macOS.

### Funciones auxiliares

#### getRelativeUploadPath

Convierte una ruta física en una ruta relativa al directorio de almacenamiento.

#### resolveUploadPath

Resuelve una ruta relativa a su ubicación física dentro de `uploads/`.

Las funciones realizan comprobaciones de rutas para rechazar intentos de salir del directorio de almacenamiento.

Estas comprobaciones se realizan a nivel de ruta y no sustituyen mecanismos adicionales de protección frente a enlaces simbólicos.

### Compatibilidad con registros anteriores

Los archivos registrados antes de implementar rutas relativas pueden conservar rutas absolutas en MongoDB.

Estos registros no se migran automáticamente.

Para trasladar archivos existentes a otro entorno puede ser necesario:

- Migrar los metadatos anteriores.
- Copiar los archivos físicos correspondientes.
- Conservar la estructura de directorios.

Las rutas relativas mejoran la portabilidad de los metadatos, pero no trasladan automáticamente los archivos físicos.

### Actualizaciones atómicas

Durante el Módulo 8 se reemplazaron las actualizaciones del arreglo completo por operaciones atómicas de MongoDB.

Para documentos de usuarios:

```javascript
{
  $push: {
    documents: document
  }
}
```

Para comprobantes de entregas:

```javascript
{
  $push: {
    proofs: proof
  }
}
```

Los repositories ejecutan estas operaciones mediante métodos específicos de actualización.

Se utilizan opciones de Mongoose para devolver el documento actualizado y ejecutar las validaciones correspondientes.

#### Beneficio frente a concurrencia

Anteriormente, varias solicitudes podían leer el mismo arreglo y posteriormente sobrescribir sus modificaciones.

La utilización de `$push` evita reemplazar el arreglo completo al incorporar un nuevo elemento.

Ejemplo conceptual:

```text
Estado inicial:
[A]

Solicitud 1:
$push B

Solicitud 2:
$push C

Resultado:
[A, B, C]
```

El orden de los nuevos elementos puede variar según el orden de ejecución.

Se incorporaron pruebas concurrentes para verificar:

- Conservación de documentos anteriores.
- Conservación de comprobantes anteriores.
- Registro de todos los archivos nuevos.
- Existencia física de los archivos.
- Unicidad de nombres.
- Conservación de las demás propiedades del recurso.

La atomicidad corresponde a la actualización del documento en MongoDB.

No constituye una transacción conjunta entre MongoDB y el sistema de archivos.

### Protección de metadatos

Los arreglos `documents` y `proofs` no pueden establecerse directamente mediante solicitudes POST o PUT de los recursos principales.

Ejemplo de actualización no permitida:

```json
{
  "documents": []
}
```

Ejemplo de actualización no permitida:

```json
{
  "proofs": []
}
```

También se rechazan operadores enviados por el cliente, como:

```json
{
  "$push": {
    "documents": {}
  }
}
```

Estas operaciones generan:

```text
HTTP 400
VALIDATION_ERROR
```

Los operadores de actualización utilizados internamente por los repositories no se exponen como propiedades autorizadas en las solicitudes HTTP.

### Limpieza de archivos ante errores

Si una operación falla después de que Multer recibe el archivo, el servicio intenta eliminar el archivo físico generado.

La eliminación se realiza mediante operaciones asincrónicas de `node:fs/promises`.

Esto permite reducir la acumulación de archivos huérfanos.

Cuando un archivo ya no existe, el error `ENOENT` se contempla durante la limpieza correspondiente.

Si ocurre otro error de limpieza, se registra mediante Winston.

La implementación realiza una limpieza de mejor esfuerzo y no garantiza atomicidad entre la base de datos y el almacenamiento físico.

### Errores de carga

| Código | HTTP |
|---|---:|
| `FILE_REQUIRED` | 400 |
| `INVALID_FILE_TYPE` | 400 |
| `FILE_TOO_LARGE` | 413 |
| `INVALID_FILE_FIELD` | 400 |
| `INVALID_DOCUMENT_TYPE` | 400 |
| `VALIDATION_ERROR` | 400 |
| `INVALID_ID` | 400 |
| `INVALID_DELIVERY_ID` | 400 |
| `USER_NOT_FOUND` | 404 |
| `DELIVERY_NOT_FOUND` | 404 |
| `FILE_UPLOAD_ERROR` | 500 |

### Pruebas mediante Swagger

1. Iniciar la aplicación.
2. Abrir Swagger UI.
3. Obtener el ID de un usuario o entrega existente.
4. Seleccionar el endpoint de carga.
5. Presionar `Try it out`.
6. Completar los campos correspondientes.
7. Adjuntar un archivo permitido.
8. Ejecutar la solicitud.
9. Revisar el código HTTP y los metadatos.

Las cargas válidas, inválidas y concurrentes también se encuentran contempladas en la suite de testing.

---

## Performance y escalabilidad

Durante el Módulo 8 se incorporaron optimizaciones orientadas a mejorar el comportamiento de la API frente a un mayor volumen de datos y solicitudes.

### Objetivos

- Limitar la cantidad de registros por solicitud.
- Evitar respuestas innecesariamente grandes.
- Mejorar las consultas a MongoDB.
- Incorporar filtros reutilizables.
- Facilitar el uso de índices.
- Reducir operaciones bloqueantes.
- Mejorar el comportamiento de cargas concurrentes.
- Diferenciar la configuración según el entorno.
- Preparar la aplicación para ejecutarse mediante contenedores.

### Paginación

Se incorporó paginación en:

```http
GET /api/users
GET /api/orders
GET /api/deliveries
```

Parámetros:

| Parámetro | Valor predeterminado | Restricción |
|---|---:|---|
| `page` | 1 | Entero mayor o igual a 1 |
| `limit` | 10 | Entero entre 1 y 100 |

Ejemplo:

```http
GET /api/users?page=2&limit=5
```

La validación de paginación se encuentra centralizada y es reutilizada por los servicios.

Se rechazan:

- Valores negativos.
- Valores iguales a cero.
- Valores no enteros.
- Valores no numéricos.
- Parámetros repetidos.
- Arrays.
- Objetos.
- Límites superiores a 100.

Los valores inválidos generan:

```text
HTTP 400
VALIDATION_ERROR
```

### Formato de respuesta paginada

Ejemplo ilustrativo:

```json
{
  "status": "success",
  "payload": [
    {
      "_id": "671a2b3c4d5e6f7890123456",
      "firstName": "Juan",
      "lastName": "Perez",
      "email": "juan@example.com",
      "role": "customer"
    }
  ],
  "pagination": {
    "total": 12,
    "page": 1,
    "limit": 1,
    "totalPages": 12
  }
}
```

### Metadatos de paginación

| Campo | Descripción |
|---|---|
| `total` | Cantidad total de registros que coinciden con el filtro |
| `page` | Página solicitada |
| `limit` | Cantidad máxima por página |
| `totalPages` | Cantidad total de páginas disponibles |

El total de páginas se calcula a partir de la cantidad de registros y el límite solicitado.

Si no existen registros para una página determinada, se devuelve un arreglo vacío.

### Implementación de consultas paginadas

Los repositories utilizan operaciones como:

```javascript
.sort({ _id: 1 })
.skip((page - 1) * limit)
.limit(limit)
.lean()
```

También utilizan:

```javascript
countDocuments(filter)
```

Para obtener la cantidad total de documentos que coinciden con los filtros.

Las consultas de registros y conteo se ejecutan concurrentemente mediante `Promise.all()`.

El ordenamiento por `_id` proporciona un criterio consistente para la paginación.

La estrategia actual utiliza paginación por desplazamiento mediante `skip()` y `limit()`.

Para volúmenes muy grandes o páginas profundas podría evaluarse posteriormente la paginación mediante cursores.

### Filtros

#### Usuarios

| Filtro | Valores |
|---|---|
| `role` | `admin`, `customer`, `driver`, `store` |

Ejemplo:

```http
GET /api/users?role=driver&page=1&limit=5
```

#### Pedidos

| Filtro | Valores |
|---|---|
| `status` | Estados válidos de pedidos |
| `priority` | `low`, `normal`, `high` |
| `customer` | ObjectId del cliente |

Ejemplo:

```http
GET /api/orders?status=created&priority=high&page=1&limit=10
```

#### Entregas

| Filtro | Valores |
|---|---|
| `status` | Estados válidos de entregas |
| `priority` | `low`, `normal`, `high` |
| `driver` | ObjectId del repartidor |

Ejemplo:

```http
GET /api/deliveries?status=assigned&priority=normal&page=1&limit=10
```

### Validación de filtros

Los filtros se construyen explícitamente dentro de los servicios.

No se utiliza directamente el objeto completo de parámetros HTTP como filtro de MongoDB.

Se rechazan valores inválidos en los filtros admitidos, incluyendo:

- Arrays.
- Objetos.
- Operadores NoSQL.
- Valores repetidos.
- Estados inexistentes.
- Roles inexistentes.
- Prioridades inexistentes.
- Identificadores inválidos.

Los filtros por identificador requieren ObjectId válidos de MongoDB.

### Optimización mediante lean()

Se utiliza `lean()` en consultas de lectura de listados.

Esto permite obtener objetos JavaScript simples en lugar de documentos completos de Mongoose.

Beneficios:

- Menor procesamiento de objetos.
- Menor consumo de memoria asociado a la hidratación.
- Respuestas de lectura más livianas.
- Eliminación de funcionalidades de documento que no son necesarias para los listados.

Las operaciones que requieren documentos de Mongoose mantienen el comportamiento correspondiente.

### Consultas concurrentes

Cuando dos consultas son independientes, se utiliza `Promise.all()`.

Por ejemplo:

```javascript
const [users, total] = await Promise.all([
  usersQuery,
  countQuery
]);
```

Esto permite ejecutar ambas operaciones sin esperar innecesariamente a que finalice una antes de iniciar la otra.

No implica que ambas consultas formen parte de una misma transacción o snapshot consistente.

### Proyecciones

Las consultas seleccionan los campos necesarios mediante `select()` y las opciones de `populate()`.

El objetivo es evitar transferir información que no se necesita en cada respuesta.

### Optimización de listados

#### Usuarios

Los listados no incluyen:

- Contraseña.
- Documentos asociados.
- Campo interno de versionado `__v`.

Los documentos pueden consultarse mediante el endpoint individual.

#### Pedidos

Los listados incluyen:

- Información del pedido.
- Datos resumidos del cliente.
- Información resumida de la entrega asociada.

Se excluyen:

- Contraseñas.
- Comprobantes de la entrega.
- Campos internos de versionado correspondientes.

#### Entregas

Los listados incluyen:

- Información de la entrega.
- Información del pedido asociado.
- Datos resumidos del repartidor.

Se excluyen:

- Contraseñas.
- Documentos de repartidores.
- Comprobantes de entrega.
- Campos internos de versionado correspondientes.

### Consultas individuales

Los endpoints individuales conservan información más detallada del recurso.

Esto permite utilizar listados optimizados sin perder acceso a información necesaria en consultas específicas.

### Índices de MongoDB

Se revisaron e incorporaron índices para acompañar los principales patrones de búsqueda y ordenamiento.

| Modelo | Índice | Finalidad |
|---|---|---|
| User | `email` único | Evitar emails duplicados |
| User | `role`, `_id` | Filtrado por rol y ordenamiento |
| Order | `customer`, `_id` | Filtrado por cliente y ordenamiento |
| Order | `status`, `_id` | Filtrado por estado y ordenamiento |
| Delivery | `order` único | Evitar entregas duplicadas |
| Delivery | `driver`, `_id` | Filtrado por repartidor y ordenamiento |
| Delivery | `status`, `_id` | Filtrado por estado y ordenamiento |

Los índices se encuentran definidos en los modelos correspondientes.

La combinación de filtros, ordenamiento y paginación permite aprovechar estos índices en los patrones de consulta contemplados.

### Verificación de índices

Durante la revisión se utilizaron herramientas de análisis de consultas de MongoDB Compass.

Se revisaron planes de ejecución para consultas representativas.

El objetivo fue comprobar el aprovechamiento de los índices y evitar ordenamientos o recorridos completos innecesarios cuando el patrón de consulta permite utilizar un índice.

La elección del plan de ejecución depende de MongoDB, los filtros utilizados, la distribución de los datos y los índices disponibles.

No se realizaron pruebas de carga masiva ni benchmarks destinados a establecer una capacidad máxima de solicitudes por segundo.

### Reducción del tamaño de las respuestas

Las principales medidas aplicadas fueron:

- Límite máximo de 100 registros por solicitud.
- Exclusión de contraseñas.
- Exclusión de documentos de los listados.
- Exclusión de comprobantes de los listados.
- Selección de campos mediante proyecciones.
- Representaciones resumidas de relaciones.
- Separación entre listados y consultas individuales.

### Event loop y operaciones asincrónicas

Las operaciones de archivos utilizan `node:fs/promises`.

Entre las operaciones contempladas se encuentran:

- Creación de directorios.
- Traslado de documentos.
- Eliminación de archivos.

Ejemplos de métodos utilizados:

```javascript
await fs.mkdir(directory, {
  recursive: true
});
```

```javascript
await fs.rename(sourcePath, destinationPath);
```

```javascript
await fs.unlink(filePath);
```

El objetivo es evitar operaciones sincrónicas de filesystem dentro de los flujos de procesamiento de solicitudes.

Esto reduce el bloqueo innecesario del event loop durante operaciones de entrada y salida.

### Optimización del almacenamiento

Multer utiliza almacenamiento en disco.

Se establecen límites de tamaño y cantidad de archivos por solicitud.

Los archivos se mantienen fuera del repositorio.

MongoDB almacena los metadatos correspondientes en lugar del contenido binario completo de los documentos.

### Límites del body HTTP

Los parsers JSON y URL encoded establecen un límite explícito de 100 kB. El middleware global convierte `entity.too.large` en `PAYLOAD_TOO_LARGE` (HTTP 413). Las cargas multipart mantienen sus límites independientes de Multer.

### Preparación para escalabilidad

Las medidas incorporadas permiten mejorar el comportamiento de la aplicación y facilitan su despliegue mediante contenedores.

La aplicación utiliza almacenamiento local para logs y archivos; Docker Compose lo conserva mediante volúmenes nombrados.

Por lo tanto, un despliegue horizontal con múltiples instancias requeriría resolver la persistencia y disponibilidad compartida de esos archivos.

---

## Validaciones y protección de datos

Durante la auditoría técnica del Módulo 8 se reforzaron las validaciones de los recursos principales.

### Campos autorizados de usuarios

#### Creación

```text
firstName
lastName
email
password
role
```

#### Actualización

```text
firstName
lastName
email
password
```

No se permite modificar directamente:

- Rol.
- Documentos.
- Identificador.
- Fechas internas.
- Propiedades no autorizadas.

La modificación directa del rol genera:

```text
HTTP 403
USER_ROLE_UPDATE_FORBIDDEN
```

Las propiedades desconocidas generan:

```text
HTTP 400
VALIDATION_ERROR
```

### Campos autorizados de pedidos

#### Creación

```text
customer
items
deliveryAddress
declaredValue
priority
```

#### Actualización

```text
status
priority
```

Los siguientes campos se encuentran protegidos durante la actualización:

```text
customer
items
total
shippingCost
declaredValue
delivery
```

Los intentos de modificación directa de estos campos generan:

```text
HTTP 403
ORDER_PROTECTED_FIELDS
```

Otros campos no autorizados generan `VALIDATION_ERROR`.

### Campos autorizados de entregas

#### Creación

```text
order
driver
priority
```

#### Actualización

```text
driver
status
priority
```

No se permite modificar directamente:

```text
order
proofs
assignedAt
deliveredAt
```

El intento de cambiar directamente el pedido asociado genera:

```text
HTTP 400
DELIVERY_ORDER_CHANGE_FORBIDDEN
```

La modificación de otras propiedades no autorizadas genera `VALIDATION_ERROR`.

### Protección frente a operadores MongoDB

Los servicios rechazan propiedades de actualización enviadas mediante operadores no autorizados.

Ejemplos:

```text
$set
$push
$unset
$inc
```

Ejemplo de solicitud no permitida:

```json
{
  "$set": {
    "role": "admin"
  }
}
```

Otro ejemplo:

```json
{
  "$inc": {
    "total": 1000
  }
}
```

Estos intentos generan:

```text
HTTP 400
VALIDATION_ERROR
```

### Normalización de emails

Durante la creación y actualización de usuarios:

- Se eliminan espacios externos.
- Se convierte el email a minúsculas.
- Se comprueba la existencia de duplicados.

La restricción única de MongoDB complementa las verificaciones de aplicación.

### Validación de identificadores

Las operaciones utilizan validaciones estrictas de identificadores de MongoDB.

Los servicios comprueban los identificadores necesarios antes de utilizarlos en operaciones de persistencia.

### Alcance de las protecciones

Estas medidas protegen determinadas reglas de negocio, campos internos y operaciones de persistencia.

No sustituyen un sistema completo de autenticación, autorización, control de acceso o protección perimetral para una API pública.

---

## Docker

ShipNow dispone de dos modalidades de ejecución en contenedores: Docker Compose (recomendada para la evaluación) y contenedor independiente conectado a una instancia externa de MongoDB.

### Objetivos

- Reproducir el entorno Linux de ejecución.
- Separar la instalación de dependencias de la imagen final mediante multi-stage.
- Utilizar Node.js 24 LTS y únicamente las dependencias de producción.
- Ejecutar la API con un usuario sin privilegios.
- Evitar incorporar credenciales, documentos y registros a la imagen.
- Coordinar la API y MongoDB mediante healthchecks y una red de Compose.
- Mantener datos, archivos y logs mediante volúmenes persistentes.

### Docker Desktop

En Windows se recomienda Docker Desktop con contenedores Linux y WSL 2. Documentación: https://docs.docker.com/desktop/setup/install/windows-install/

```bash
docker --version
docker compose version
docker run hello-world
```

### Dockerfile multi-stage

El Dockerfile se encuentra en la raíz del proyecto. Su configuración funcional es:

```dockerfile
# STAGE 1: Instalación de dependencias de producción.
FROM node:24-trixie-slim AS dependencies

WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# STAGE 2: Imagen final de ejecución.
FROM node:24-trixie-slim AS runtime

WORKDIR /app
ENV NODE_ENV=production
COPY --chown=node:node package.json package-lock.json ./
COPY --from=dependencies --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node src ./src
RUN mkdir -p logs uploads \
    && chown -R node:node logs uploads
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 8080) + '/api/health').then(res => process.exit(res.status === 200 ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "src/server.js"]
```

| Instrucción | Función |
|---|---|
| `FROM ... AS dependencies` | Etapa de instalación de dependencias |
| `RUN npm ci --omit=dev` | Instalación reproducible sin dependencias de desarrollo |
| `FROM ... AS runtime` | Imagen final de ejecución |
| `COPY --from=dependencies` | Copia únicamente las dependencias instaladas |
| `COPY --chown=node:node` | Copia archivos con propietario adecuado |
| `USER node` | Ejecuta la API sin privilegios de root |
| `EXPOSE 8080` | Documenta el puerto HTTP |
| `HEALTHCHECK` | Comprueba automáticamente la disponibilidad de la API |
| `CMD` | Inicia `src/server.js` |

Se reutiliza la misma imagen base en ambas etapas para mantener compatibilidad de dependencias. La imagen final no incorpora la caché de npm generada en la etapa de instalación. No contiene los tests, herramientas de desarrollo ni archivos `.env`.

### Construcción de la imagen

```bash
docker build --pull -t shipnow-api:1.2.0 .
docker images shipnow-api
```

Los tamaños observados durante el desarrollo fueron:

| Imagen | Tamaño informado |
|---|---:|
| `shipnow-api:1.0.0` | 433 MB |
| `shipnow-api:1.1.0` | 433 MB |
| `shipnow-api:1.2.0` | 403 MB |

La reducción observada es de 30 MB, aproximadamente 6,93 %. Los tamaños pueden variar según la plataforma y las versiones de imágenes utilizadas. La versión 1.2.0 es una etiqueta de imagen; no implica modificar la versión 1.0.0 del paquete npm.

### Healthcheck de la API

| Parámetro | Valor |
|---|---|
| Intervalo | 30 segundos |
| Timeout | 5 segundos |
| Período inicial | 30 segundos |
| Fallos consecutivos | 3 |

El comando interno utiliza `fetch()` de Node.js y consulta `/api/health`. Devuelve código de salida 0 ante HTTP 200 y 1 ante otra respuesta o fallo de conexión. Docker distingue los estados `starting`, `healthy` y `unhealthy`. Un estado `unhealthy` por sí solo no reinicia automáticamente el contenedor.

### Docker Compose

Archivo `docker-compose.yml` en la raíz del proyecto (comentarios omitidos en este ejemplo):

```yaml
name: shipnow

services:
  mongodb:
    image: mongo:8.0
    restart: unless-stopped
    volumes:
      - mongodb_data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval", "quit(db.adminCommand({ ping: 1 }).ok === 1 ? 0 : 1)"]
      interval: 10s
      timeout: 5s
      start_period: 30s
      retries: 5

  api:
    build:
      context: .
      dockerfile: Dockerfile
    image: shipnow-api:1.2.0
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      NODE_ENV: production
      PORT: 8080
      MONGODB_URI: mongodb://mongodb:27017/shipnow
      LOG_LEVEL: info
      SWAGGER_ENABLED: "true"
    depends_on:
      mongodb:
        condition: service_healthy
    volumes:
      - api_logs:/app/logs
      - api_uploads:/app/uploads

volumes:
  mongodb_data:
  api_logs:
  api_uploads:
```

#### Servicios y red

- `api`: construye la imagen multi-stage y publica el puerto 8080.
- `mongodb`: utiliza la imagen oficial MongoDB 8.0 y no publica el puerto 27017 al host.
- `shipnow_default`: red de Compose que permite resolver el nombre `mongodb` desde la API.
- `depends_on` con `service_healthy`: espera el healthcheck exitoso de MongoDB antes de iniciar la API.
- `restart: unless-stopped`: política de reinicio ante finalización del proceso, no ante un simple estado `unhealthy`.

MongoDB se comprueba mediante `mongosh` y `db.adminCommand({ ping: 1 })`. La API hereda el healthcheck del Dockerfile.

#### Volúmenes persistentes

| Volumen lógico | Nombre creado | Ruta en el contenedor |
|---|---|---|
| `mongodb_data` | `shipnow_mongodb_data` | `/data/db` |
| `api_logs` | `shipnow_api_logs` | `/app/logs` |
| `api_uploads` | `shipnow_api_uploads` | `/app/uploads` |

Los volúmenes nombrados conservan su contenido al detener, eliminar y recrear los contenedores mediante Compose, siempre que no se eliminen los volúmenes. Los metadatos de los archivos permanecen en MongoDB, mientras que el contenido físico se almacena en uploads.

#### Configuración y alcance

Compose utiliza variables explícitas en `environment`, sin requerir credenciales de Atlas ni un `.env` local. Su base de datos es independiente de la utilizada en desarrollo.

MongoDB funciona como instancia standalone sin autenticación y sin puerto publicado al host. Es una configuración académica para un entorno controlado, no un despliegue público seguro. La API publica el puerto 8080 en las interfaces del host; para restringirlo al equipo local puede cambiarse el mapeo a `127.0.0.1:8080:8080`.

El seed transaccional necesita un replica set o clúster compatible. No se habilita en Compose porque este entorno ejecuta la API en producción. Para generar repartidores mediante seed se debe utilizar el entorno de desarrollo con una base compatible con transacciones. No se deben utilizar datos personales reales durante la evaluación.

### Ejecutar Docker Compose

Desde la raíz del proyecto, con Docker iniciado y el puerto 8080 libre:

```bash
docker compose config
docker compose up -d --build
docker compose ps
```

Ambos servicios deben alcanzar el estado `healthy`.

```bash
curl -i http://localhost:8080/api/health
curl -i http://localhost:8080/api/users
curl -i http://localhost:8080/api/orders
curl -i http://localhost:8080/api/deliveries
```

Swagger: http://localhost:8080/api/docs

En producción y con Swagger habilitado se documentan Users, Orders, Deliveries y Health, con 19 operaciones previstas. Los endpoints internos de mocks y logger devuelven 404.

### Verificar logs, uploads y usuario de ejecución

```bash
docker compose exec api whoami
docker compose exec api ls -la logs
docker compose exec api cat logs/combined.log
docker compose exec api ls -la uploads
docker compose exec api sh -c 'test -w logs && test -w uploads && echo OK'
```

Winston escribe en archivos en producción. `docker compose logs api` muestra la salida estándar y de error del proceso, no necesariamente los registros de Winston.

```bash
docker compose logs mongodb
docker volume ls
```

### Detener, recrear y actualizar los servicios

```bash
docker compose stop
docker compose start
```

Para eliminar los contenedores y la red, conservando los volúmenes:

```bash
docker compose down
docker compose up -d
```

Para incorporar modificaciones del código:

```bash
docker compose up -d --build
```

**Advertencia:** `docker compose down -v` elimina los volúmenes del proyecto, incluidos los datos de MongoDB, logs y archivos subidos. No utilizarlo para una detención normal ni sin respaldo de los datos necesarios.

### Verificación reproducible de persistencia

1. Iniciar Compose y comprobar que ambos servicios están saludables.
2. Crear un cliente de prueba mediante POST `/api/users`.
3. Conservar el ID devuelto.
4. Ejecutar `docker compose down` sin `-v`.
5. Ejecutar `docker compose up -d`.
6. Consultar el cliente mediante GET `/api/users/:id` o el listado de usuarios.
7. Confirmar que mantiene el mismo ID y datos.

Esta prueba se realizó satisfactoriamente durante la entrega final. También se verificaron los archivos activos de Winston y los directorios de uploads después de recrear los contenedores. No se realizó una prueba específica de supervivencia de un archivo físico subido mediante Multer después de recrear los servicios.

### Alternativa: contenedor independiente con MongoDB externo

Esta modalidad conserva la configuración de las entregas anteriores. Requiere un archivo `.env` válido y una instancia de MongoDB accesible desde el contenedor.

No ejecutar simultáneamente con Compose si ambos utilizan el puerto 8080.

```bash
docker build --pull -t shipnow-api:1.2.0 .
docker run -d --name shipnow-api -p 8080:8080 --env-file .env -e NODE_ENV=production -e LOG_LEVEL=info -e PORT=8080 -e SWAGGER_ENABLED=true shipnow-api:1.2.0
```

```bash
docker ps
docker inspect --format='{{json .State.Health}}' shipnow-api
docker exec shipnow-api whoami
docker exec shipnow-api ls -la logs
```

Para detener o eliminar el contenedor independiente:

```bash
docker stop shipnow-api
docker rm shipnow-api
```

El ejemplo de `docker run` no monta volúmenes: eliminar ese contenedor elimina su almacenamiento local de logs y uploads. Para persistencia de estos archivos utilizar Compose o configurar montajes explícitos. Los datos de MongoDB externo no se eliminan al quitar el contenedor de la API.

### Testing y Docker

La imagen de producción no incorpora dependencias de desarrollo ni la carpeta tests. Ejecutar la suite desde el entorno local:

```bash
npm ci --include=dev
npm test
```

No se necesita MongoDB Atlas ni los servicios de Compose para ejecutar la suite automatizada.

---

## Verificaciones realizadas en Docker

### Antecedentes de la Pre-entrega 8

Durante la Pre-entrega 8 se construyó y ejecutó la imagen de ShipNow en un entorno Windows con Docker Desktop y contenedores Linux.

### Entorno utilizado

| Componente | Resultado |
|---|---|
| Docker | 27.2.0 |
| Docker Compose | 2.29.2-desktop.2 |
| Arquitectura | AMD64 |
| Imagen base | Node.js 24 Trixie Slim (Debian 13) |
| Imagen de aplicación | `shipnow-api:1.0.0` |
| Entorno de aplicación | `production` |
| Usuario de ejecución | `node` |
| Puerto publicado | 8080 |

### Construcción de la imagen

Resultados observados:

| Verificación | Resultado |
|---|---|
| Etapas de construcción | 11 de 11 completadas |
| Tiempo observado en la construcción final | 15,9 segundos |
| Instalación de dependencias | 7,9 segundos |
| Paquetes indexados por Docker Scout | 422 |
| Identificador informado por Docker Scout | `c857f89d2711` |
| Errores de construcción | 0 |

Estos valores corresponden a la construcción realizada durante la verificación y pueden variar en otros equipos.

### Verificación del contenedor

Se comprobó:

- Creación del contenedor.
- Estado `Up`.
- Publicación del puerto 8080.
- Lectura de variables de entorno externas.
- Ejecución en modo producción.
- Conexión inicial con MongoDB Atlas.
- Disponibilidad del endpoint Health.

### Health Check de la verificación inicial

```json
{
  "status": "ok",
  "environment": "production",
  "uptime": 142,
  "timestamp": "2026-12-03T12:14:34.487Z"
}
```

### Swagger en producción

Se verificó:

- Disponibilidad de Swagger UI.
- Conservación de los 18 esquemas compartidos.
- Disponibilidad de 18 operaciones.
- Exclusión de las categorías Mocks y Logger.
- Utilización del servidor relativo.

### Consultas principales

Se realizaron consultas reales a MongoDB Atlas desde la API ejecutada dentro del contenedor.

| Endpoint | Resultado observado |
|---|---|
| `/api/users` | 12 registros totales |
| `/api/orders` | 6 registros totales |
| `/api/deliveries` | 5 registros totales |

Las tres consultas devolvieron `status: success`.

En el listado de usuarios se verificó que el límite predeterminado de 10 registros generó correctamente dos páginas para un total de 12 usuarios.

También se comprobó:

- Paginación.
- Relaciones mediante `populate()`.
- Ordenamiento de resultados.
- Exclusión de contraseñas.
- Exclusión de documentos de usuarios en listados.
- Exclusión de comprobantes de entregas en listados.
- Exclusión de campos internos de versionado.

Las cantidades anteriores corresponden a los datos disponibles en la base al momento de realizar la prueba inicial. Los tres endpoints se verificaron nuevamente con el contenedor actualizado.

### Restricción de endpoints internos

Los endpoints:

```text
/api/mocks/users
/api/logger-test
```

Devolvieron:

```json
{
  "status": "error",
  "message": "Ruta no encontrada",
  "code": "ROUTE_NOT_FOUND"
}
```

Esto permitió comprobar que las rutas internas se encuentran efectivamente deshabilitadas en producción.

### Archivos de logs

Se verificó la creación de:

```text
combined-2026-12-03.log
error-2026-12-03.log
```

También se comprobaron los archivos auxiliares de auditoría de Winston.

En el contenedor actualizado, el archivo combinado tenía 310 bytes y el archivo de errores se encontraba vacío al momento de realizar la verificación.

### Directorios de almacenamiento

Se comprobó la creación automática de:

```text
uploads/temp/
uploads/user-documents/
uploads/driver-licenses/
uploads/delivery-proofs/
```

### Permisos

Se verificó:

- Usuario de ejecución `node`.
- Propiedad de los directorios.
- Permisos de escritura sobre logs y uploads.

La comprobación de permisos devolvió:

```text
OK
```

### Resultado general

| Verificación | Estado |
|---|---|
| Instalación de Docker | Correcta |
| Motor de Docker | Correcto |
| Construcción de la imagen | Correcta |
| Instalación de dependencias | Correcta |
| Creación del contenedor | Correcta |
| Ejecución de la API | Correcta |
| Conexión a MongoDB | Correcta |
| Health Check | Correcto |
| Swagger en producción | Correcto |
| Consultas principales | Correctas |
| Restricciones de producción | Correctas |
| Directorios de logs | Correctos |
| Directorios de uploads | Correctos |
| Usuario sin privilegios | Correcto |
| Permisos de escritura | Correctos |

Todas las verificaciones previstas para esta pre-entrega finalizaron correctamente.

Después de actualizar las dependencias, las pruebas automatizadas se ejecutaron nuevamente en el entorno local, obteniendo:

```text
206 passing
```

Las verificaciones de Docker contemplaron la disponibilidad de la API, consultas de lectura, configuración, restricciones y permisos.

No se realizó una ejecución completa de la suite automatizada ni una prueba de carga física de archivos dentro del contenedor.

Tras migrar a Debian 13 se eliminó el contenedor anterior, se creó uno nuevo y se verificaron nuevamente Health, Swagger, los tres endpoints de lectura, las restricciones de producción, el usuario de ejecución, los logs, los directorios de uploads y los permisos de escritura de las carpetas principales.

### Verificaciones de la entrega final — 8 de diciembre de 2026

| Comprobación | Resultado observado |
|---|---|
| Health Check con MongoDB conectado | HTTP 200, estado `connected` |
| Cuerpo JSON y URL encoded excesivo | HTTP 413 |
| Swagger configurable | Habilitación y deshabilitación comprobadas localmente |
| Imagen 1.1.0 con HEALTHCHECK | Construcción exitosa |
| Detección de fallo de API | `unhealthy`, 3 y luego 4 fallos consecutivos |
| Recuperación de API | `healthy`, contador 0 |
| Dockerfile multi-stage 1.2.0 | 14/14 operaciones, 12,1 segundos |
| Tamaño de imagen 1.2.0 | 403 MB frente a 433 MB anteriores |
| `docker compose config` | Configuración válida |
| MongoDB 8.0 y API | Ambos servicios `healthy` |
| Dependencia `service_healthy` | MongoDB saludable antes de iniciar API |
| MongoDB en Compose | Base inicialmente vacía; creación y consulta de cliente exitosas |
| Persistencia de MongoDB | Mismo cliente, ID y fechas después de `down` y `up` |
| Winston en Compose | Archivos con rotación y enlaces activos disponibles |
| Uploads en Compose | Cuatro directorios disponibles, propiedad de `node` |

La prueba de fallo del healthcheck se realizó suspendiendo y reanudando el proceso principal mediante señales STOP y CONT desde Docker. No se modificaron datos de Atlas ni se reinició el contenedor para recuperar el estado saludable. Esta prueba comprobó la falta de respuesta de la API, no una caída específica de MongoDB.

Los tres volúmenes se crearon correctamente y se reutilizaron al recrear los servicios. Los archivos de auditoría de Winston conservaron sus fechas anteriores a la recreación. No se comprobó de extremo a extremo la persistencia de un documento físico subido mediante Multer. Las verificaciones históricas de la imagen 1.0.0 no deben confundirse con un nuevo análisis de seguridad de la imagen 1.2.0.

---

## Revisión de seguridad de dependencias e imágenes

Antes de finalizar la Pre-entrega 8 se realizó una revisión adicional de seguridad a partir de una advertencia del editor sobre la imagen base de Docker.

### Herramientas y comandos utilizados

```bash
npm audit
npm audit --omit=dev
npm explain cross-spawn
npm update cross-spawn
npm audit fix
npm ls express body-parser mongoose qs cross-spawn
npm test
```

```bash
docker scout quickview shipnow-api:1.0.0
docker scout cves --only-severity critical shipnow-api:1.0.0
docker scout recommendations shipnow-api:1.0.0
docker pull --platform linux/amd64 node:24-trixie-slim
docker scout quickview node:24-trixie-slim
```

Docker Scout requiere autenticación para el análisis realizado en este entorno. No es necesario publicar la imagen de ShipNow en Docker Hub para ejecutarla ni para realizar esta revisión local.

### Actualización de dependencias

El análisis inicial de Docker Scout informó una vulnerabilidad crítica asociada a la dependencia transitiva `cross-spawn`. Se actualizaron las dependencias y se repitió el análisis; la imagen histórica posterior no informó vulnerabilidades críticas.

Se aplicaron además las correcciones compatibles propuestas por `npm audit fix`, sin utilizar `--force`.

Versiones verificadas después de las actualizaciones:

| Paquete | Versión instalada |
|---|---|
| `cross-spawn` | 7.1.2 |
| `express` | 4.22.3 |
| `body-parser` | 1.20.9 |
| `mongoose` | 8.24.12 |
| `qs` (producción) | 6.16.2 |

Se mantuvieron Swagger JSDoc 6, Express 4 y Mongoose 8. Las 206 pruebas automatizadas volvieron a aprobarse localmente.

### Resultado de npm audit

| Gravedad | Producción (`--omit=dev`) | Proyecto completo |
|---|---:|---:|
| Críticas | 0 | 0 |
| Altas | 0 | 0 |
| Moderadas | 3 | 5 |

Las vulnerabilidades moderadas restantes se relacionan con `glob` y `minimatch` y las dependencias que los utilizan. No se aplicaron degradaciones forzadas de Swagger JSDoc o Mocha para evitar cambios incompatibles sin una evaluación adicional. Los patrones de búsqueda de Swagger se definen en la aplicación, no mediante parámetros de los usuarios; esto limita algunos escenarios de exposición, pero no elimina las vulnerabilidades.

### Cambio de imagen base

Se comparó la imagen inicial `node:24-bookworm-slim` (Debian 12) con `node:24-trixie-slim` (Debian 13). Se seleccionó Trixie Slim por su menor cantidad de vulnerabilidades detectadas, manteniendo Node.js 24 LTS y una imagen oficial basada en Debian.

### Resultados de Docker Scout

Resultados observados el 3 de diciembre de 2026:

| Gravedad | Imagen inicial | Dependencias actualizadas (Debian 12) | Imagen final (Debian 13) |
|---|---:|---:|---:|
| Críticas | 1 | 0 | 0 |
| Altas | 27 | 24 | 17 |
| Moderadas | 20 | 17 | 10 |
| Bajas | 43 | 43 | 28 |
| Desconocidas | 1 | 1 | 1 |
| **Total** | **92** | **85** | **56** |

La cantidad total de vulnerabilidades detectadas se redujo en 36 (39,1 %). La imagen final contiene 422 paquetes indexados. La imagen base Trixie Slim informó 0 críticas, 17 altas, 7 moderadas, 28 bajas y 1 desconocida.

### Alcance y riesgos pendientes

Los resultados corresponden a los análisis realizados en esa fecha y pueden cambiar con nuevas publicaciones de seguridad o actualizaciones de imágenes.

Las 17 vulnerabilidades altas restantes coinciden en cantidad con las informadas para la imagen base. No se evaluaron individualmente todas las vulnerabilidades restantes ni la disponibilidad de sus correcciones. Por lo tanto, la imagen no se considera libre de vulnerabilidades ni certificada para un despliegue público.

Se conserva Trixie Slim para la entrega final. Los resultados anteriores pertenecen a la auditoría de la imagen 1.0.0; no se realizó un nuevo análisis completo de Docker Scout sobre la imagen 1.2.0. La revisión periódica de dependencias, imágenes y riesgos pendientes deberá continuar antes de un despliegue comercial.

---

## Exclusión de archivos

### .gitignore

El proyecto utiliza `.gitignore` para excluir archivos innecesarios o sensibles del repositorio.

Configuración:

```gitignore
node_modules/

.env
.env.*
!.env.example
!.env.test.example

npm-debug.log*

/logs/
/uploads/
/coverage/
/tmp/

*.tmp

.DS_Store
Thumbs.db
```

Se conservan los archivos de ejemplo de variables de entorno.

No se incluyen:

- Credenciales.
- Dependencias instaladas.
- Logs.
- Documentos cargados.
- Comprobantes.
- Archivos temporales.
- Resultados de cobertura.

### Verificar archivos registrados

```bash
git ls-files -- uploads logs .env .env.test node_modules
```

Si el comando no devuelve resultados, no existen archivos registrados en Git dentro de las rutas consultadas.

### Verificar archivos ignorados

```bash
git check-ignore -v uploads/temp/prueba.pdf
```

También puede verificarse:

```bash
git check-ignore -v .env
```

### .dockerignore

El proyecto utiliza `.dockerignore` para excluir archivos del contexto de construcción de Docker.

Configuración:

```dockerignore
# Dependencias locales.
node_modules/

# Variables de entorno y credenciales.
.env
.env.*

# Control de versiones.
.git/
.gitignore

# Archivos de logs.
logs/
npm-debug.log*

# Archivos cargados mediante Multer.
uploads/

# Tests y cobertura.
tests/
coverage/

# Archivos temporales.
tmp/
*.tmp

# Archivos del sistema operativo.
.DS_Store
Thumbs.db

# Configuracion del editor.
.vscode/
.idea/
```

### Diferencia entre .gitignore y .dockerignore

| Archivo | Función |
|---|---|
| `.gitignore` | Excluir archivos del control de versiones |
| `.dockerignore` | Excluir archivos del contexto de construcción |

El `.dockerignore` permite reducir el tamaño del contexto enviado a Docker.

También evita enviar credenciales, archivos cargados, logs y dependencias locales innecesarias.

La configuración de Docker instala sus propias dependencias para Linux y no reutiliza los `node_modules` del sistema anfitrión.

La colección JSON de Postman se mantiene en el repositorio como documentación de prueba, sin archivos adjuntos personales ni credenciales reales. El Dockerfile copia únicamente los manifiestos npm, las dependencias y `src/`, por lo que no incorpora la colección a la imagen final.

---

## Scripts y comandos disponibles

### npm

| Comando | Descripción |
|---|---|
| `npm ci --include=dev` | Instalación limpia con dependencias de desarrollo |
| `npm install --include=dev` | Instalación de dependencias |
| `npm ls --depth=0` | Consultar dependencias instaladas |
| `npm run dev` | Ejecutar con Nodemon |
| `npm start` | Ejecutar la aplicación |
| `npm test` | Ejecutar la suite automatizada |
| `npm audit` | Analizar dependencias |
| `npm audit --omit=dev` | Analizar dependencias de producción |

### Docker y Docker Compose

| Comando | Descripción |
|---|---|
| `docker --version` | Consultar versión de Docker |
| `docker compose version` | Consultar versión de Compose |
| `docker compose config` | Validar configuración |
| `docker compose up -d --build` | Construir y levantar API y MongoDB |
| `docker compose ps` | Consultar servicios y estado de salud |
| `docker compose stop` | Detener servicios |
| `docker compose start` | Reiniciar servicios detenidos |
| `docker compose down` | Eliminar contenedores y red, conservando volúmenes |
| `docker compose exec api ls -la logs` | Consultar logs |
| `docker compose exec api cat logs/combined.log` | Leer el registro general activo |
| `docker compose exec api ls -la uploads` | Consultar directorios de carga |
| `docker compose exec api whoami` | Consultar usuario del contenedor |
| `docker compose logs mongodb` | Consultar salida de MongoDB |
| `docker volume ls` | Consultar volúmenes |
| `docker build --pull -t shipnow-api:1.2.0 .` | Construir imagen independiente |
| `docker images shipnow-api` | Consultar imágenes |
| `docker scout quickview shipnow-api:1.2.0` | Comando para un nuevo análisis de seguridad |

### Ejecución reproducible de tests desde cero

```bash
git clone https://github.com/C-Lionel/Backend-III_ShipNow.git
cd Backend-III_ShipNow
npm ci --include=dev
npm test
```

Total esperado de la suite final: `232 passing`. Confirmar el resultado en la ejecución de cierre. No se requieren credenciales de Atlas.

### Ejecución reproducible con Docker Compose

```bash
git clone https://github.com/C-Lionel/Backend-III_ShipNow.git
cd Backend-III_ShipNow
docker compose up -d --build
docker compose ps
curl -i http://localhost:8080/api/health
```

Abrir http://localhost:8080/api/docs o importar `postman/ShipNow.postman_collection.json` en Postman. No es necesario crear `.env` para este modo.

### Verificación final del repositorio

```bash
git status --short
git ls-files -- uploads logs .env .env.test node_modules coverage
```

La segunda instrucción no debe devolver archivos. Verificar que el README, Dockerfile, `docker-compose.yml`, los archivos de ejemplo de entorno, la colección Postman y los tests se encuentren incluidos en el repositorio.

---

## Consideraciones y mejoras futuras

El proyecto final integra las funcionalidades desarrolladas durante los ocho módulos y las mejoras de integración final. Las siguientes consideraciones delimitan el alcance académico y no se presentan como funcionalidades implementadas.

### Infraestructura

- Imagen específica para ejecutar tests dentro de Docker, si se requiere.
- Autenticación de MongoDB y gestión de secretos para despliegues públicos.
- Replica set en un entorno de Compose de desarrollo si se desea ejecutar allí el seed transaccional.
- Políticas de backup, restauración y retención de volúmenes.
- Verificación adicional de persistencia de archivos físicos mediante cargas reales y recreación de contenedores.

### Persistencia y concurrencia

- Evaluación de transacciones para operaciones que modifican múltiples documentos relacionados fuera del seed.
- Revisión de consistencia entre archivos físicos y metadatos.
- Políticas de eliminación y retención de archivos.
- Almacenamiento compartido para múltiples instancias.
- Migración de metadatos antiguos cuando corresponda.

### Seguimiento

- Historial de eventos y transiciones de estado estrictas, si lo requiere el negocio.
- Sincronización de estados entre pedidos y entregas según reglas de negocio definidas.
- Geolocalización, si se incorpora posteriormente como requisito.

### Seguridad

- Autenticación, autorización y políticas de acceso a documentos.
- Validación del contenido binario y análisis antimalware.
- Protección adicional frente a manipulaciones de rutas y enlaces simbólicos.
- Revisión del tratamiento de información sensible en logs.
- Protección perimetral, TLS y restricciones de exposición de servicios.
- Revisión periódica de dependencias e imágenes base y evaluación individual de vulnerabilidades pendientes.

### Performance

- Pruebas de carga y benchmarks con mayores volúmenes de datos.
- Monitoreo de latencia.
- Evaluación de paginación mediante cursores.
- Revisión de índices según patrones reales de acceso.
- Cierre ordenado del servidor y conexiones.

El uso de contenedores y las validaciones incorporadas no equivalen a una certificación de seguridad, escalabilidad o disponibilidad para un entorno comercial.

---

## Información de la entrega

**Curso:** Backend III

**Proyecto:** ShipNow API

**Versión del paquete:** 1.0.0

**Etiqueta de imagen Docker:** `shipnow-api:1.2.0`

**Entrega:** Proyecto final.

**Repositorio:** https://github.com/C-Lionel/Backend-III_ShipNow

### Funcionalidades principales

- Arquitectura por capas y modelos User, Order y Delivery.
- CRUD, relaciones, mocking y seed transaccional.
- Manejo centralizado de errores y validación de campos autorizados.
- Logging con Winston, rotación y archivos activos `error.log` y `combined.log`.
- Swagger configurable y colección Postman.
- Testing automatizado con MongoDB temporal.
- Carga de documentos y comprobantes con Multer y metadatos portables.
- Paginación, filtros, índices, proyecciones y actualizaciones atómicas de arreglos.
- Health Check con estado de conexión de MongoDB y límites explícitos del body HTTP.
- Tracking de entregas y registro automático de fechas.
- Dockerfile multi-stage, ejecución sin privilegios y healthcheck de API.
- Docker Compose con MongoDB 8.0, dependencia saludable y volúmenes persistentes.

### Resultados y alcance de verificación

| Indicador | Resultado |
|---|---|
| Suite aprobada en la pre-entrega 8 | 206 pruebas |
| Última ejecución con resultado numérico confirmado | 226 pruebas aprobadas |
| Suite final prevista | 232 pruebas (confirmar en ejecución de cierre) |
| Operaciones Swagger previstas en desarrollo / testing | 25 |
| Operaciones Swagger previstas en producción | 19 |
| Esquemas compartidos de Swagger | 18 |
| Imagen multi-stage | Construcción y ejecución verificadas |
| Tamaño observado | 403 MB |
| Reducción frente a imagen anterior | 30 MB (6,93 %) |
| Docker Compose | Configuración y ejecución verificadas |
| Healthchecks | Ambos servicios saludables |
| Detección y recuperación de fallo de API | Verificadas en imagen 1.1.0 |
| Volúmenes nombrados | 3 |
| Persistencia de MongoDB tras recrear contenedores | Verificada |
| Archivos activos de Winston | Verificados en Compose |
| Directorios uploads | Verificados; persistencia de cargas físicas no ensayada |
| Auditoría de seguridad histórica | Documentada en su sección correspondiente |

**Base de testing:** MongoDB temporal mediante `mongodb-memory-server`.

**Imagen base de API:** `node:24-trixie-slim`.

**Imagen de MongoDB en Compose:** `mongo:8.0`.

**Instalación:** npm y `package-lock.json`.

**Documentación interactiva:** http://localhost:8080/api/docs

**Health Check:** http://localhost:8080/api/health

**Colección Postman:** `postman/ShipNow.postman_collection.json`.

**Licencia:** MIT (según la información del proyecto).
