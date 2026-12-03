import swaggerJSDoc from "swagger-jsdoc";
import { config } from "./config.js";

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "ShipNow API",
      version: "1.0.0",
      description:
        "Documentación de la API ShipNow: usuarios, pedidos, entregas, health, mocks y logger."
    },
    servers: [
      {
        url: "/",
        description: "Servidor actual"
      }
    ],
    tags: [
      { name: "Users", description: "Gestión de usuarios" },
      { name: "Orders", description: "Gestión de pedidos" },
      { name: "Deliveries", description: "Gestión de entregas" },
      { name: "Health", description: "Estado de la aplicación" },
      { name: "Mocks", description: "Generación y carga de datos de prueba" },
      { name: "Logger", description: "Pruebas del sistema de logging" }
    ]
  },
  apis: ["./src/docs/**/*.yaml"]
};

const swaggerSpecs = swaggerJSDoc(swaggerOptions);

// Ocultar endpoints internos en producción.
if (config.nodeEnv === "production") {
  for (const path of Object.keys(swaggerSpecs.paths)) {
    if (
      path === "/api/mocks" ||
      path.startsWith("/api/mocks/") ||
      path === "/api/logger-test"
    ) {
      delete swaggerSpecs.paths[path];
    }
  }

  swaggerSpecs.tags = swaggerSpecs.tags.filter(
    (tag) => !["Mocks", "Logger"].includes(tag.name)
  );

  swaggerSpecs.info.description =
    "Documentación de la API ShipNow: usuarios, pedidos, entregas y health.";
}

export default swaggerSpecs;