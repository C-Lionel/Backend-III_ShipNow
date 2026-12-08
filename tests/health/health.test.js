import { expect } from "chai";
import request from "supertest";
import mongoose from "mongoose";

import app from "../../src/app.js";

describe("Health API", () => {

  // TEST 1
  it("debería devolver el estado y la información de la aplicación con MongoDB conectado", async () => {
    const response = await request(app)
      .get("/api/health");

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("ok");
    expect(response.body.environment).to.equal("test");

    expect(response.body.uptime).to.be.a("number");
    expect(response.body.uptime).to.be.at.least(0);

    expect(response.body.timestamp).to.be.a("string");
    expect(
      Number.isNaN(Date.parse(response.body.timestamp))
    ).to.equal(false);

    expect(response.body.database).to.be.an("object");
    expect(response.body.database.status).to.equal("connected");
  });

  // Tests de disponibilidad de MongoDB.

  // TEST 2
  it("debería devolver 503 cuando MongoDB está desconectado", async () => {
    const originalReadyState = mongoose.connection.readyState;

    try {
      // Simulamos una conexión desconectada.
      mongoose.connection.readyState = 0;

      const response = await request(app)
        .get("/api/health");

      expect(response.status).to.equal(503);
      expect(response.body.status).to.equal("error");
      expect(response.body.environment).to.equal("test");

      expect(response.body.uptime).to.be.a("number");
      expect(response.body.uptime).to.be.at.least(0);

      expect(response.body.timestamp).to.be.a("string");
      expect(
        Number.isNaN(Date.parse(response.body.timestamp))
      ).to.equal(false);

      expect(response.body.database).to.be.an("object");
      expect(response.body.database.status).to.equal("disconnected");

    } finally {
      // Restauramos el estado original de la conexión.
      mongoose.connection.readyState = originalReadyState;
    }
  });

  // TEST 3
  it("debería devolver 503 cuando MongoDB está estableciendo la conexión", async () => {
    const originalReadyState = mongoose.connection.readyState;

    try {
      // Simulamos una conexión en proceso.
      mongoose.connection.readyState = 2;

      const response = await request(app)
        .get("/api/health");

      expect(response.status).to.equal(503);
      expect(response.body.status).to.equal("error");
      expect(response.body.environment).to.equal("test");
      expect(response.body.database.status).to.equal("connecting");

    } finally {
      // Restauramos el estado original de la conexión.
      mongoose.connection.readyState = originalReadyState;
    }
  });

  // TEST 4
  it("debería devolver 503 cuando MongoDB está cerrando la conexión", async () => {
    const originalReadyState = mongoose.connection.readyState;

    try {
      // Simulamos una conexión en proceso de cierre.
      mongoose.connection.readyState = 3;

      const response = await request(app)
        .get("/api/health");

      expect(response.status).to.equal(503);
      expect(response.body.status).to.equal("error");
      expect(response.body.environment).to.equal("test");
      expect(response.body.database.status).to.equal("disconnecting");

    } finally {
      // Restauramos el estado original de la conexión.
      mongoose.connection.readyState = originalReadyState;
    }
  });

  // TEST 5
  it("debería responder correctamente después de restaurar el estado de conexión", async () => {
    const originalReadyState = mongoose.connection.readyState;

    try {
      // Simulamos una desconexión.
      mongoose.connection.readyState = 0;

      const unavailableResponse = await request(app)
        .get("/api/health");

      expect(unavailableResponse.status).to.equal(503);
      expect(unavailableResponse.body.status).to.equal("error");
      expect(unavailableResponse.body.database.status)
        .to.equal("disconnected");

    } finally {
      // Restauramos el estado original de la conexión.
      mongoose.connection.readyState = originalReadyState;
    }

    const availableResponse = await request(app)
      .get("/api/health");

    expect(availableResponse.status).to.equal(200);
    expect(availableResponse.body.status).to.equal("ok");
    expect(availableResponse.body.database.status)
      .to.equal("connected");
  });

});