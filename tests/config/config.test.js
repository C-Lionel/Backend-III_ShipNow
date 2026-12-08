import { expect } from "chai";
import { spawnSync } from "node:child_process";

describe("Application Config", () => {

  // Helper para cargar la configuración en un proceso aislado.
  const loadConfig = (swaggerEnabled) => {
    const env = {
      ...process.env,
      NODE_ENV: "test"
    };

    if (swaggerEnabled === undefined) {
      delete env.SWAGGER_ENABLED;
    } else {
      env.SWAGGER_ENABLED = swaggerEnabled;
    }

    const script = `
      import { config } from "./src/config/config.js";

      console.log(JSON.stringify({
        swaggerEnabled: config.swaggerEnabled,
        isFrozen: Object.isFrozen(config)
      }));
    `;

    return spawnSync(
      process.execPath,
      ["--input-type=module", "-e", script],
      {
        env,
        encoding: "utf8",
        timeout: 8000
      }
    );
  };

  // TEST 1
  it("debería habilitar Swagger cuando SWAGGER_ENABLED es true", () => {
    const result = loadConfig("true");

    expect(result.status).to.equal(0);

    const config = JSON.parse(result.stdout.trim());

    expect(config.swaggerEnabled).to.equal(true);
  });

  // TEST 2
  it("debería deshabilitar Swagger cuando SWAGGER_ENABLED es false", () => {
    const result = loadConfig("false");

    expect(result.status).to.equal(0);

    const config = JSON.parse(result.stdout.trim());

    expect(config.swaggerEnabled).to.equal(false);
  });

  // TEST 3
  it("debería habilitar Swagger por defecto si la variable no está definida", () => {
    const result = loadConfig();

    expect(result.status).to.equal(0);

    const config = JSON.parse(result.stdout.trim());

    expect(config.swaggerEnabled).to.equal(true);
  });

  // TEST 4
  it("debería rechazar un valor inválido de SWAGGER_ENABLED", () => {
    const result = loadConfig("invalid");

    expect(result.status).to.equal(1);

    expect(result.stderr).to.include(
      "SWAGGER_ENABLED debe ser true o false"
    );
  });

  // TEST 5
  it("debería rechazar un valor vacío de SWAGGER_ENABLED", () => {
    const result = loadConfig("");

    expect(result.status).to.equal(1);

    expect(result.stderr).to.include(
      "SWAGGER_ENABLED debe ser true o false"
    );
  });

  // TEST 6
  it("debería rechazar valores numéricos en SWAGGER_ENABLED", () => {
    const result = loadConfig("1");

    expect(result.status).to.equal(1);

    expect(result.stderr).to.include(
      "SWAGGER_ENABLED debe ser true o false"
    );
  });

  // TEST 7
  it("debería conservar la configuración centralizada como inmutable", () => {
    const result = loadConfig("true");

    expect(result.status).to.equal(0);

    const config = JSON.parse(result.stdout.trim());

    expect(config.isFrozen).to.equal(true);
  });

});