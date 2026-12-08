import { expect } from "chai";
import request from "supertest";
import { execFileSync } from "node:child_process";

import app from "../../src/app.js";
import swaggerSpecs from "../../src/config/swagger.config.js";

import { ErrorDictionary } from "../../src/utils/errorDictionary.js";

describe("Swagger API", () => {

  // Helper para probar Swagger deshabilitado en un proceso aislado.
  const requestWithSwaggerDisabled = (path) => {
    const script = `
      import request from "supertest";
      import app from "./src/app.js";

      const response = await request(app).get(${JSON.stringify(path)});

      console.log(JSON.stringify({
        status: response.status,
        body: response.body
      }));
    `;

    const output = execFileSync(
      process.execPath,
      ["--input-type=module", "-e", script],
      {
        env: {
          ...process.env,
          NODE_ENV: "test",
          SWAGGER_ENABLED: "false"
        },
        encoding: "utf8",
        timeout: 8000
      }
    );

    return JSON.parse(output.trim());
  };

  // TEST 1
  it("debería mostrar la documentación Swagger UI", async () => {
    const response = await request(app)
      .get("/api/docs/");

    expect(response.status).to.equal(200);
    expect(response.headers["content-type"]).to.include("text/html");
    expect(response.text).to.include("Swagger UI");
  });

  // TEST 2
  it("debería servir los recursos estáticos de Swagger", async () => {
    const response = await request(app)
      .get("/api/docs/swagger-ui.css");

    expect(response.status).to.equal(200);
    expect(response.headers["content-type"]).to.include("text/css");
  });

  // TEST 3
  it("debería tener definida la información de la API", () => {
    expect(swaggerSpecs).to.have.property("info");
    expect(swaggerSpecs.info).to.have.property("title");
    expect(swaggerSpecs.info).to.have.property("version");
  });

  // TEST 4
  it("debería documentar los endpoints de usuarios y pedidos", () => {
    expect(swaggerSpecs).to.have.property("paths");
    expect(swaggerSpecs.paths).to.have.property("/api/users");
    expect(swaggerSpecs.paths).to.have.property("/api/orders");
  });

  // Tests de disponibilidad de Swagger según la configuración.

  // TEST 5
  it("debería devolver 404 cuando Swagger está deshabilitado", () => {
    const response = requestWithSwaggerDisabled("/api/docs/");

    expect(response.status).to.equal(404);

    expect(response.body).to.deep.equal({
      status: "error",
      code: "ROUTE_NOT_FOUND",
      message: ErrorDictionary.ROUTE_NOT_FOUND.message
    });
  });

  // TEST 6
  it("debería impedir el acceso a los recursos estáticos de Swagger deshabilitado", () => {
    const response = requestWithSwaggerDisabled(
      "/api/docs/swagger-ui.css"
    );

    expect(response.status).to.equal(404);

    expect(response.body).to.deep.equal({
      status: "error",
      code: "ROUTE_NOT_FOUND",
      message: ErrorDictionary.ROUTE_NOT_FOUND.message
    });
  });

  // TEST 7
  it("debería impedir el acceso al script de inicialización de Swagger deshabilitado", () => {
    const response = requestWithSwaggerDisabled(
      "/api/docs/swagger-ui-init.js"
    );

    expect(response.status).to.equal(404);

    expect(response.body).to.deep.equal({
      status: "error",
      code: "ROUTE_NOT_FOUND",
      message: ErrorDictionary.ROUTE_NOT_FOUND.message
    });
  });

  // TEST 8
  it("debería mantener disponible el Health Check cuando Swagger está deshabilitado", () => {
    const response = requestWithSwaggerDisabled(
      "/api/health"
    );

    // El proceso aislado no establece una conexión con MongoDB.
    expect(response.status).to.equal(503);
    expect(response.body.status).to.equal("error");
    expect(response.body.environment).to.equal("test");
    expect(response.body.uptime).to.be.a("number");
    expect(response.body.timestamp).to.be.a("string");

    expect(response.body.database).to.deep.equal({
      status: "disconnected"
    });
  });

});