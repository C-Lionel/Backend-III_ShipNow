# ShipNow API

API backend de ShipNow desarrollada con Node.js, Express y MongoDB.

El proyecto representa un sistema de gestión logística que permite administrar usuarios, pedidos, entregas, documentos y comprobantes.

La aplicación utiliza una arquitectura por capas para separar las responsabilidades de acceso HTTP, lógica de negocio y persistencia de datos.

El proyecto incorpora manejo centralizado de errores, logging, documentación interactiva, testing automatizado, carga de archivos, optimización de consultas y ejecución mediante Docker.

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
| Testing automatizado | 206 pruebas aprobadas |
| Carga de archivos con Multer | Implementada |
| Paginación y filtros | Implementados |
| Optimización de consultas | Implementada |
| Índices de MongoDB | Implementados |
| Configuración por entornos | Implementada |
| Health Check | Implementado |
| Docker | Implementado y verificado |

**Entrega actual:** Pre-entrega Módulo 8 — Performance, escalabilidad y Docker.

---

## Índice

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
- [Constantes del dominio](#constantes-del-dominio)
- [Mocks y Seed](#mocks-y-seed)
- [Manejo centralizado de errores](#manejo-centralizado-de-errores)
- [Logging y monitoreo](#logging-y-monitoreo)
- [Documentación Swagger](#documentación-swagger)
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
│   │   └── Validaciones reutilizables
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
│   └── middlewares/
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
- Acceso a una instancia de MongoDB.
- Archivo `.env` configurado externamente.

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

### Validaciones

La configuración verifica:

- La existencia de las variables obligatorias fuera del entorno de testing.
- Que las variables requeridas no se encuentren vacías.
- Que el puerto sea un número entero válido.
- Que el puerto se encuentre entre 1 y 65535.
- Que el entorno sea reconocido.
- Que el nivel de logging sea válido.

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
```

Características:

- Desarrollo local.
- Logs de consola.
- Archivos de logs.
- Swagger completo.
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
```

Características:

- Logging menos detallado.
- Logs almacenados en archivos.
- Sin transporte de consola.
- Endpoints internos deshabilitados.
- Swagger sin las categorías Mocks y Logger.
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
| Swagger | Sí | Sí | Sí |
| GET de mocks | Sí | Sí | No |
| Seed | Sí | No | No |
| Logger test | Sí | Sí | No |
| Logs en consola | Sí | No | No |
| Logs en archivos | Sí | No | Sí |

En producción, los endpoints internos no se registran en la aplicación Express.

Por lo tanto, acceder a ellos genera HTTP `404` con código `ROUTE_NOT_FOUND`.

Esta restricción es efectiva en la API y no consiste únicamente en ocultar los endpoints de Swagger.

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
```

Ejecutar:

```bash
npm start
```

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

La API incorpora un endpoint para verificar que la aplicación se encuentra disponible.

```http
GET /api/health
```

Ejemplo de respuesta:

```json
{
  "status": "ok",
  "environment": "production",
  "uptime": 142,
  "timestamp": "2026-12-03T12:14:34.487Z"
}
```

### Campos

| Campo | Descripción |
|---|---|
| `status` | Estado general de la aplicación |
| `environment` | Entorno de ejecución |
| `uptime` | Tiempo de ejecución del proceso en segundos |
| `timestamp` | Fecha y hora actual en formato ISO |

El endpoint está disponible en todos los entornos.

Puede utilizarse para:

- Verificar que el servidor responde.
- Identificar el entorno activo.
- Comprobar la ejecución dentro de Docker.
- Facilitar futuras integraciones con herramientas de monitoreo.

Prueba mediante cURL:

```bash
curl -i http://localhost:8080/api/health
```

Resultado esperado:

```text
HTTP 200
```

El Health Check comprueba la disponibilidad del proceso HTTP.

No realiza una consulta independiente a MongoDB en cada solicitud, por lo que no sustituye una comprobación específica del estado actual de la base de datos.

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
| `VALIDATION_ERROR` | 400 | Error de validación |
| `ROUTE_NOT_FOUND` | 404 | Ruta inexistente |
| `INTERNAL_SERVER_ERROR` | 500 | Error interno |
| `FILE_REQUIRED` | 400 | Archivo obligatorio |
| `INVALID_FILE_TYPE` | 400 | Formato de archivo no permitido |
| `FILE_TOO_LARGE` | 413 | Archivo superior al tamaño máximo |
| `INVALID_FILE_FIELD` | 400 | Campo de archivo incorrecto |
| `INVALID_DOCUMENT_TYPE` | 400 | Tipo de documento inválido |
| `FILE_UPLOAD_ERROR` | 500 | Error durante la carga |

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
└── error-YYYY-MM-DD.log
```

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

Swagger adapta su documentación según `NODE_ENV`.

| Categoría | Development / Test | Production |
|---|---:|---:|
| Users | 6 | 6 |
| Orders | 5 | 5 |
| Deliveries | 6 | 6 |
| Health | 1 | 1 |
| Mocks | 5 | 0 |
| Logger | 1 | 0 |
| **Total** | **24** | **18** |

En producción se excluyen las rutas y categorías de mocks y logger.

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

Resultado obtenido al finalizar la Pre-entrega 8:

```text
206 passing
```

Todas las pruebas finalizaron correctamente, sin tests fallidos. La suite se ejecutó nuevamente de forma local después de actualizar las dependencias durante la revisión de seguridad, con el mismo resultado: 206 pruebas aprobadas.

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
│   └── test.setup.js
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
└── middlewares/
```

También se incorporaron verificaciones automatizadas del Health Check y del middleware global de errores.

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

### Pruebas adicionales

La suite también verifica:

- Configuración de Winston.
- Disponibilidad del endpoint de logging.
- Configuración del entorno de testing.
- Disponibilidad de Swagger.
- Recursos estáticos de Swagger.
- Documentación de endpoints.
- Creación automática de directorios.
- Funcionamiento de Health Check.

### Evolución de la suite

| Etapa | Total de tests |
|---|---:|
| Módulo 6 | 61 |
| Módulo 7 | 83 |
| Módulo 8 antes de la auditoría | 159 |
| Módulo 8 después de la auditoría | 206 |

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

### Preparación para escalabilidad

Las medidas incorporadas permiten mejorar el comportamiento de la aplicación y facilitan su despliegue mediante contenedores.

La aplicación todavía utiliza almacenamiento local para logs y archivos.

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

Durante el Módulo 8 se incorporó una configuración de Docker para construir y ejecutar ShipNow en un entorno Linux aislado.

### Objetivos

- Reproducir el entorno de ejecución.
- Separar la aplicación del sistema operativo anfitrión.
- Utilizar una versión definida de Node.js.
- Instalar únicamente las dependencias de producción.
- Excluir archivos sensibles.
- Ejecutar la aplicación con un usuario sin privilegios.
- Facilitar el despliegue.
- Verificar el comportamiento real en producción.

### Docker Desktop

Para utilizar Docker en Windows se puede instalar Docker Desktop.

Documentación oficial:

https://docs.docker.com/desktop/setup/install/windows-install/

Se recomienda utilizar el motor de contenedores Linux mediante WSL 2.

Verificar la instalación:

```bash
docker --version
```

```bash
docker compose version
```

Comprobar el funcionamiento del motor:

```bash
docker run hello-world
```

Resultado esperado:

```text
Hello from Docker!
This message shows that your installation appears to be working correctly.
```

Docker Compose no es necesario para ejecutar la implementación actual.

### Dockerfile

El archivo se encuentra en la raíz del proyecto:

```text
Dockerfile
```

Contenido:

```dockerfile
# Imagen oficial de Node.js LTS.
FROM node:24-trixie-slim

# Directorio de trabajo dentro del contenedor.
WORKDIR /app

# Configuración del entorno de producción.
ENV NODE_ENV=production

# Copiar los archivos de dependencias.
COPY package.json package-lock.json ./

# Instalar únicamente las dependencias de producción.
RUN npm ci --omit=dev

# Copiar el código fuente de la aplicación.
COPY --chown=node:node src ./src

# Crear los directorios necesarios para logs y archivos.
RUN mkdir -p logs uploads \
    && chown -R node:node logs uploads

# Ejecutar la aplicación con un usuario sin privilegios.
USER node

# Documentar el puerto utilizado por la API.
EXPOSE 8080

# Iniciar el servidor.
CMD ["node", "src/server.js"]
```

### Explicación del Dockerfile

| Instrucción | Función |
|---|---|
| `FROM` | Define la imagen base |
| `WORKDIR` | Establece el directorio de trabajo |
| `ENV` | Configura el entorno |
| `COPY` | Copia archivos necesarios |
| `RUN` | Ejecuta instrucciones de construcción |
| `USER` | Define el usuario de ejecución |
| `EXPOSE` | Documenta el puerto del contenedor |
| `CMD` | Establece el comando de inicio |

### Imagen base

```dockerfile
FROM node:24-trixie-slim
```

Se utiliza una imagen oficial de Node.js 24 LTS basada en Debian 13 Trixie Slim.

Esta imagen proporciona el entorno necesario para ejecutar la aplicación.

### Instalación de dependencias

```dockerfile
RUN npm ci --omit=dev
```

Se utilizan las versiones registradas en `package-lock.json`.

Se excluyen las dependencias de desarrollo, incluyendo:

- Nodemon.
- Mocha.
- Chai.
- Supertest.
- cross-env.
- mongodb-memory-server.

Esto evita incorporar herramientas innecesarias en la imagen de producción.

### Caché de construcción

Los archivos de dependencias se copian antes del código fuente.

De esta manera, Docker puede reutilizar la capa de instalación de dependencias cuando `package.json` y `package-lock.json` no cambian.

### Usuario sin privilegios

La aplicación se ejecuta mediante:

```dockerfile
USER node
```

Esto evita ejecutar el proceso principal como usuario `root`.

Los directorios de logs y uploads se preparan con los permisos correspondientes.

### Construcción de la imagen

Con Docker iniciado, ejecutar desde la raíz del proyecto:

```bash
docker build --pull -t shipnow-api:1.0.0 .
```

Donde:

- `docker build` construye la imagen.
- `--pull` comprueba si hay una versión más reciente de la imagen base.
- `-t` asigna nombre y etiqueta.
- `shipnow-api` es el nombre.
- `1.0.0` es la versión.
- `.` utiliza el directorio actual como contexto.

### Verificar la imagen

```bash
docker images shipnow-api
```

El comando muestra el repositorio, la etiqueta, el identificador y el tamaño de la imagen local. El identificador y el tamaño pueden variar según el entorno y las versiones utilizadas durante la construcción.

### Configuración externa

Las credenciales de MongoDB no se incluyen en la imagen.

El archivo `.env` se proporciona externamente al ejecutar el contenedor.

Esto permite reutilizar la misma imagen con diferentes configuraciones.

Ejemplo:

```env
PORT=8080
MONGODB_URI=URI_DE_MONGODB
NODE_ENV=production
LOG_LEVEL=info
```

La URI debe corresponder a una instancia de MongoDB accesible desde el contenedor.

Cuando se utiliza MongoDB Atlas, la configuración de acceso de red debe permitir la conexión desde el entorno correspondiente.

### Ejecutar el contenedor

Antes de ejecutar Docker, detener cualquier servidor local que esté utilizando el puerto 8080.

Ejecutar desde la raíz del proyecto:

```bash
docker run -d \
  --name shipnow-api \
  -p 8080:8080 \
  --env-file .env \
  -e NODE_ENV=production \
  -e LOG_LEVEL=info \
  -e PORT=8080 \
  shipnow-api:1.0.0
```

También puede ejecutarse en una sola línea:

```bash
docker run -d --name shipnow-api -p 8080:8080 --env-file .env -e NODE_ENV=production -e LOG_LEVEL=info -e PORT=8080 shipnow-api:1.0.0
```

### Parámetros

| Parámetro | Descripción |
|---|---|
| `-d` | Ejecuta el contenedor en segundo plano |
| `--name` | Asigna un nombre al contenedor |
| `-p 8080:8080` | Publica el puerto |
| `--env-file .env` | Proporciona variables externas |
| `-e NODE_ENV=production` | Configura producción |
| `-e LOG_LEVEL=info` | Configura el nivel de logging |
| `-e PORT=8080` | Define el puerto interno |

El puerto publicado mediante `-p 8080:8080` puede quedar accesible desde otras interfaces de red del equipo.

Si se desea limitar las pruebas al propio equipo, puede utilizarse:

```text
-p 127.0.0.1:8080:8080
```

### Verificar el contenedor

```bash
docker ps
```

También puede consultarse específicamente ShipNow:

```bash
docker ps -a --filter name=shipnow-api
```

Resultado esperado:

```text
STATUS: Up
PORTS: 8080->8080/tcp
```

### Verificar Health Check

```bash
curl -i http://localhost:8080/api/health
```

Respuesta esperada:

```json
{
  "status": "ok",
  "environment": "production",
  "uptime": 120,
  "timestamp": "2026-12-03T12:00:00.000Z"
}
```

Los valores de fecha y tiempo de ejecución pueden variar.

### Acceder a Swagger

```text
http://localhost:8080/api/docs
```

En producción deben aparecer únicamente:

- Users.
- Orders.
- Deliveries.
- Health.

### Verificar endpoints principales

```bash
curl -i "http://localhost:8080/api/users?page=1&limit=10"
```

```bash
curl -i "http://localhost:8080/api/orders?page=1&limit=10"
```

```bash
curl -i "http://localhost:8080/api/deliveries?page=1&limit=10"
```

### Verificar endpoints internos

```bash
curl -i http://localhost:8080/api/mocks/users
```

```bash
curl -i http://localhost:8080/api/logger-test
```

Resultado esperado en producción:

```json
{
  "status": "error",
  "message": "Ruta no encontrada",
  "code": "ROUTE_NOT_FOUND"
}
```

Código HTTP esperado:

```text
404 Not Found
```

### Verificar usuario de ejecución

```bash
docker exec shipnow-api whoami
```

Resultado esperado:

```text
node
```

### Verificar logs

```bash
docker exec shipnow-api ls -la logs
```

Archivos esperados:

```text
combined-YYYY-MM-DD.log
error-YYYY-MM-DD.log
```

Para consultar el contenido de un archivo generado:

```bash
docker exec shipnow-api cat logs/combined-2026-12-03.log
```

Reemplazar la fecha por la correspondiente.

El comando `docker logs` permite consultar la salida estándar del contenedor.

Los logs de Winston de producción se almacenan en archivos, por lo que no necesariamente aparecen en esa salida.

### Verificar uploads

```bash
docker exec shipnow-api ls -la uploads
```

Directorios esperados:

```text
delivery-proofs
driver-licenses
temp
user-documents
```

### Verificar permisos

```bash
docker exec shipnow-api sh -c "test -w logs && test -w uploads && echo OK"
```

Resultado esperado:

```text
OK
```

### Detener el contenedor

```bash
docker stop shipnow-api
```

Este comando detiene el contenedor sin eliminarlo.

### Reiniciar un contenedor existente

```bash
docker start shipnow-api
```

### Eliminar el contenedor

```bash
docker rm shipnow-api
```

El contenedor debe estar detenido antes de utilizar este comando.

### Reconstruir la imagen

Cuando se modifica el código fuente, las dependencias o el Dockerfile, es necesario reconstruir la imagen:

```bash
docker build --pull -t shipnow-api:1.0.0 .
```

Para ejecutar la imagen actualizada se debe crear un nuevo contenedor.

Si existe un contenedor anterior con el mismo nombre:

```bash
docker stop shipnow-api
docker rm shipnow-api
```

Luego ejecutar nuevamente el comando `docker run`.

**Importante:** antes de eliminar un contenedor deben respaldarse los archivos que sea necesario conservar.

La configuración actual no utiliza volúmenes persistentes.

### Persistencia de datos

MongoDB se ejecuta externamente al contenedor de ShipNow.

Los registros de la base de datos permanecen en la instancia de MongoDB utilizada.

Sin embargo, los archivos de logs y uploads se almacenan dentro del sistema de archivos del contenedor.

Detener y volver a iniciar el mismo contenedor conserva normalmente esos archivos.

Eliminar el contenedor elimina su almacenamiento local no persistido externamente.

Los metadatos de MongoDB no sustituyen los archivos físicos.

La incorporación de volúmenes persistentes forma parte de las mejoras previstas para el proyecto final.

### Testing y Docker

La imagen actual está orientada exclusivamente a producción.

No contiene:

- Dependencias de desarrollo.
- Herramientas de testing.
- Carpeta `tests/`.

Por lo tanto, la suite automatizada se ejecuta localmente mediante:

```bash
npm test
```

La ejecución de tests dentro de una imagen específica de testing puede incorporarse posteriormente mediante un Dockerfile multi-stage.

---

## Verificaciones realizadas en Docker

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

El análisis inicial de Docker Scout informó una vulnerabilidad crítica (CVE-2026-137199) en `cross-spawn@7.0.6`, dependencia transitiva de Swagger y cross-env. Se actualizó a `7.1.2`, fuera del rango vulnerable informado por Scout.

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

Se conserva Trixie Slim para esta pre-entrega tras verificar nuevamente la API dentro del contenedor. La revisión periódica de dependencias, imágenes y riesgos pendientes deberá continuar antes de un despliegue comercial.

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

---

## Scripts y comandos disponibles

### npm

| Comando | Descripción |
|---|---|
| `npm ci --include=dev` | Instalación limpia con dependencias de desarrollo |
| `npm install --include=dev` | Instalación de dependencias |
| `npm ls --depth=0` | Consultar dependencias instaladas |
| `npm run dev` | Ejecutar la aplicación con Nodemon |
| `npm start` | Ejecutar la aplicación |
| `npm test` | Ejecutar la suite automatizada |
| `npm audit` | Analizar vulnerabilidades de dependencias |
| `npm audit --omit=dev` | Analizar dependencias de producción |

### Docker

| Comando | Descripción |
|---|---|
| `docker --version` | Consultar versión de Docker |
| `docker compose version` | Consultar versión de Docker Compose |
| `docker run hello-world` | Verificar el motor de Docker |
| `docker build --pull -t shipnow-api:1.0.0 .` | Construir la imagen |
| `docker images shipnow-api` | Consultar la imagen |
| `docker scout quickview shipnow-api:1.0.0` | Consultar vulnerabilidades de la imagen |
| `docker ps` | Consultar contenedores activos |
| `docker ps -a` | Consultar todos los contenedores |
| `docker stop shipnow-api` | Detener el contenedor |
| `docker start shipnow-api` | Iniciar un contenedor existente |
| `docker rm shipnow-api` | Eliminar el contenedor detenido |
| `docker exec shipnow-api whoami` | Consultar usuario de ejecución |
| `docker exec shipnow-api ls -la logs` | Consultar archivos de logs |
| `docker exec shipnow-api ls -la uploads` | Consultar directorios de archivos |

### Ejecución reproducible de tests desde cero

```bash
git clone https://github.com/C-Lionel/Backend-III_ShipNow.git
cd Backend-III_ShipNow
npm ci --include=dev
npm test
```

Resultado esperado:

```text
206 passing
```

No se requiere una conexión externa a MongoDB Atlas para ejecutar estas pruebas.

### Ejecución reproducible con Docker

```bash
git clone https://github.com/C-Lionel/Backend-III_ShipNow.git
cd Backend-III_ShipNow
```

Crear y configurar el archivo `.env` a partir de `.env.example`.

Construir la imagen:

```bash
docker build --pull -t shipnow-api:1.0.0 .
```

Ejecutar el contenedor:

```bash
docker run -d --name shipnow-api -p 8080:8080 --env-file .env -e NODE_ENV=production -e LOG_LEVEL=info -e PORT=8080 shipnow-api:1.0.0
```

Verificar la aplicación:

```bash
curl -i http://localhost:8080/api/health
```

Acceder a Swagger:

```text
http://localhost:8080/api/docs
```

---

## Consideraciones y mejoras futuras

La Pre-entrega 8 incorpora las funcionalidades de performance, configuración y Docker previstas para esta etapa.

La implementación actual permite ejecutar la API en un contenedor de producción y verificar su funcionamiento con MongoDB externo.

Para futuras etapas se contempla:

### Docker

- Dockerfile multi-stage.
- Docker Compose.
- Orquestación de la API y MongoDB.
- Configuración de servicios y dependencias.
- Health checks a nivel de contenedor.
- Volúmenes persistentes.
- Posible imagen específica de testing.
- Revisión adicional del tamaño de la imagen.

### Persistencia y concurrencia

- Evaluación de transacciones para operaciones que modifican múltiples documentos relacionados.
- Revisión de estrategias de consistencia entre archivos físicos y metadatos.
- Políticas de eliminación y retención de archivos.
- Almacenamiento compartido para múltiples instancias.
- Migración de metadatos antiguos cuando corresponda.

### Seguridad

- Autenticación.
- Autorización.
- Políticas de acceso a documentos.
- Validación del contenido binario de archivos.
- Análisis antimalware.
- Protección adicional frente a manipulaciones de rutas y enlaces simbólicos.
- Revisión del tratamiento de información sensible en logs.
- Protección adicional para despliegues públicos.
- Revisión periódica de dependencias e imágenes base y evaluación individual de vulnerabilidades pendientes.

### Performance

- Pruebas de carga.
- Benchmarks con mayores volúmenes de datos.
- Monitoreo de latencia.
- Evaluación de paginación mediante cursores.
- Revisión de índices según los patrones reales de acceso.
- Cierre ordenado del servidor y conexiones.

Estas consideraciones representan posibles mejoras o funcionalidades pendientes.

No se presentan como implementaciones finalizadas de la Pre-entrega 8.

---

## Información de la entrega

**Curso:** Backend III

**Proyecto:** ShipNow API

**Versión:** 1.0.0

**Entrega:** Pre-entrega Módulo 8 — Performance, escalabilidad y Docker.

### Funcionalidades principales incorporadas

- Paginación de usuarios, pedidos y entregas.
- Filtros de búsqueda.
- Validación centralizada de paginación.
- Optimización de consultas a MongoDB.
- Utilización de `lean()`.
- Utilización de `Promise.all()`.
- Proyecciones de campos.
- Optimización de relaciones mediante `populate()`.
- Incorporación y revisión de índices.
- Reducción del tamaño de las respuestas.
- Operaciones asincrónicas sobre archivos.
- Límites de carga.
- Actualizaciones atómicas de documentos y comprobantes.
- Protección de campos internos.
- Validación estricta de datos.
- Manejo de claves duplicadas.
- Configuración centralizada de entornos.
- Restricción de endpoints internos.
- Health Check.
- Optimización de logging.
- Actualización de Swagger.
- Ampliación del testing automatizado.
- Dockerfile.
- `.dockerignore`.
- Construcción y ejecución de la imagen de producción.
- Verificación de funcionamiento dentro de Docker.
- Actualización de dependencias y revisión de seguridad mediante npm audit y Docker Scout.
- Migración de la imagen base a Debian 13 Trixie Slim.

### Resultados

| Indicador | Resultado |
|---|---|
| Tests automatizados aprobados | 206 |
| Tests fallidos | 0 |
| Tests nuevos respecto al Módulo 7 | 123 |
| Tests de regresión de la auditoría | 47 |
| Operaciones Swagger en desarrollo | 24 |
| Operaciones Swagger en producción | 18 |
| Esquemas compartidos de Swagger | 18 |
| Construcción de Docker | Exitosa |
| Ejecución del contenedor | Exitosa |
| Health Check | Verificado |
| Consultas a MongoDB desde Docker | Verificadas |
| Restricciones de producción | Verificadas |
| Directorios y permisos | Verificados |
| Vulnerabilidades altas y críticas de npm | 0 detectadas |
| Vulnerabilidades críticas de Docker Scout | 0 detectadas |
| Vulnerabilidades totales de Docker Scout | 56 (antes: 92) |
| Reducción del total detectado | 39,1 % |

**Base de testing:** MongoDB temporal mediante `mongodb-memory-server`.

**Imagen de Docker:** `shipnow-api:1.0.0`.

**Imagen base:** `node:24-trixie-slim`.

**Instalación:** Dependencias administradas mediante npm y `package-lock.json`.

**Documentación interactiva:** http://localhost:8080/api/docs

**Health Check:** http://localhost:8080/api/health

**Repositorio:** https://github.com/C-Lionel/Backend-III_ShipNow

**Licencia:** MIT.