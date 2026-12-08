import dotenv from "dotenv";

const isTest = process.env.NODE_ENV === "test";

// Cargar variables de entorno fuera de testing.
if (!isTest) {
  dotenv.config({ path: ".env" });
}

// Entornos y niveles de logging permitidos.
const allowedEnvironments = [
  "development",
  "test",
  "production"
];

const allowedLogLevels = [
  "fatal",
  "error",
  "warning",
  "info",
  "http",
  "debug"
];

// Validar variables obligatorias.
if (!isTest) {
  const requiredEnv = [
    "PORT",
    "MONGODB_URI",
    "NODE_ENV"
  ];

  requiredEnv.forEach((envVar) => {
    if (!process.env[envVar]?.trim()) {
      throw new Error(
        `Falta configurar la variable: ${envVar}`
      );
    }
  });
}

// Validar entorno de ejecución.
const nodeEnv = process.env.NODE_ENV;

if (!allowedEnvironments.includes(nodeEnv)) {
  throw new Error(
    `NODE_ENV inválido: ${nodeEnv}`
  );
}

// Validar puerto del servidor.
const port = isTest ? 8081 : Number(process.env.PORT);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(
    "PORT debe ser un número entero entre 1 y 65535"
  );
}

// Configurar nivel de logging según el entorno.
const defaultLogLevels = {
  development: "debug",
  test: "error",
  production: "info"
};

const logLevel = process.env.LOG_LEVEL?.trim()
  || defaultLogLevels[nodeEnv];

if (!allowedLogLevels.includes(logLevel)) {
  throw new Error(
    `LOG_LEVEL inválido: ${logLevel}`
  );
}

// Configurar disponibilidad de Swagger.
const swaggerEnabledValue =
  process.env.SWAGGER_ENABLED?.trim() ?? "true";

if (!["true", "false"].includes(swaggerEnabledValue)) {
  throw new Error(
    "SWAGGER_ENABLED debe ser true o false"
  );
}

const swaggerEnabled = swaggerEnabledValue === "true";

// Configuración centralizada de la aplicación.
export const config = Object.freeze({
  port,
  mongoUri: isTest ? null : process.env.MONGODB_URI,
  nodeEnv,
  logLevel,
  swaggerEnabled
});