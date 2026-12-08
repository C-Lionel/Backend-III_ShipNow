import { expect } from "chai";
import request from "supertest";
import express from "express";

import app from "../../src/app.js";

import errorMiddleware from "../../src/middlewares/error.middleware.js";

import AppError from "../../src/utils/errors.js";
import logger from "../../src/utils/logger.js";

import {
  ErrorDictionary
} from "../../src/utils/errorDictionary.js";

describe("Error Middleware", () => {

  // Helper para simular errores mediante una aplicación aislada.
  const buildTestApp = (error) => {
    const testApp = express();

    testApp.post("/test/error", (req, res, next) => {
      next(error);
    });

    testApp.use(errorMiddleware);

    return testApp;
  };

  // Helper para registrar las llamadas a Winston.
  const captureLogs = async (callback) => {
    const originalWarning = logger.warning;
    const originalError = logger.error;

    const warnings = [];
    const errors = [];

    try {
      logger.warning = (...args) => {
        warnings.push(args);
      };

      logger.error = (...args) => {
        errors.push(args);
      };

      await callback({ warnings, errors });

    } finally {
      // Restauramos siempre los métodos originales.
      logger.warning = originalWarning;
      logger.error = originalError;
    }
  };

  // TEST 1
  it("debería transformar un error E11000 de entregas en una respuesta 409", async () => {
    const error = new Error("Duplicate key error");

    error.code = 11000;
    error.keyPattern = { order: 1 };

    const response = await request(buildTestApp(error))
      .post("/test/error");

    expect(response.status).to.equal(409);
    expect(response.body.status).to.equal("error");

    expect(response.body.code).to.equal(
      "DELIVERY_ALREADY_EXISTS"
    );

    expect(response.body.message).to.equal(
      ErrorDictionary.DELIVERY_ALREADY_EXISTS.message
    );
  });

  // Tests de regresión del middleware de errores.

  // TEST 2
  it("debería transformar un error E11000 de emails en una respuesta 409", async () => {
    const error = new Error("Duplicate key error");

    error.code = 11000;
    error.keyPattern = { email: 1 };

    const response = await request(buildTestApp(error))
      .post("/test/error");

    expect(response.status).to.equal(409);

    expect(response.body).to.deep.equal({
      status: "error",
      code: "EMAIL_ALREADY_EXISTS",
      message: ErrorDictionary.EMAIL_ALREADY_EXISTS.message
    });
  });

  // TEST 3
  it("debería devolver un error interno para claves duplicadas no contempladas", async () => {
    const error = new Error("Duplicate key error");

    error.code = 11000;
    error.keyPattern = { unknownField: 1 };

    const response = await request(buildTestApp(error))
      .post("/test/error");

    expect(response.status).to.equal(500);

    expect(response.body).to.deep.equal({
      status: "error",
      code: "INTERNAL_SERVER_ERROR",
      message: ErrorDictionary.INTERNAL_SERVER_ERROR.message
    });
  });

  // TEST 4
  it("debería registrar los errores 4xx mediante logger.warning", async () => {
    const error = new AppError(
      ErrorDictionary.VALIDATION_ERROR
    );

    await captureLogs(async ({ warnings, errors }) => {
      const response = await request(buildTestApp(error))
        .post("/test/error");

      expect(response.status).to.equal(400);
      expect(response.body.code).to.equal("VALIDATION_ERROR");

      expect(warnings).to.have.lengthOf(1);
      expect(errors).to.have.lengthOf(0);

      expect(warnings[0][0]).to.include(
        "POST /test/error"
      );

      expect(warnings[0][0]).to.include(
        "VALIDATION_ERROR"
      );

      expect(warnings[0][0]).to.include(
        ErrorDictionary.VALIDATION_ERROR.message
      );
    });
  });

  // TEST 5
  it("debería registrar los errores 5xx mediante logger.error", async () => {
    const error = new AppError(
      ErrorDictionary.FILE_UPLOAD_ERROR
    );

    await captureLogs(async ({ warnings, errors }) => {
      const response = await request(buildTestApp(error))
        .post("/test/error");

      expect(response.status).to.equal(500);
      expect(response.body.code).to.equal("FILE_UPLOAD_ERROR");

      expect(warnings).to.have.lengthOf(0);
      expect(errors).to.have.lengthOf(1);

      expect(errors[0][0]).to.include(
        "POST /test/error"
      );

      expect(errors[0][0]).to.include(
        "FILE_UPLOAD_ERROR"
      );

      expect(errors[0][0]).to.include(
        ErrorDictionary.FILE_UPLOAD_ERROR.message
      );
    });
  });

  // TEST 6
  it("debería ocultar los detalles internos de errores inesperados", async () => {
    const internalMessage =
      "Información interna que no debe exponerse al cliente";

    const error = new Error(internalMessage);

    await captureLogs(async ({ warnings, errors }) => {
      const response = await request(buildTestApp(error))
        .post("/test/error");

      expect(response.status).to.equal(500);

      expect(response.body).to.deep.equal({
        status: "error",
        code: "INTERNAL_SERVER_ERROR",
        message: ErrorDictionary.INTERNAL_SERVER_ERROR.message
      });

      // La respuesta HTTP no debe exponer información interna.
      expect(response.body).to.not.have.property("stack");

      expect(JSON.stringify(response.body)).to.not.include(
        internalMessage
      );

      // El error debe registrarse internamente.
      expect(warnings).to.have.lengthOf(0);
      expect(errors).to.have.lengthOf(1);

      expect(errors[0][0]).to.include(
        "Error inesperado"
      );

      expect(errors[0][0]).to.include(
        internalMessage
      );
    });
  });

  // TEST 7
  it("debería excluir los parámetros de consulta de los logs", async () => {
    const error = new AppError(
      ErrorDictionary.VALIDATION_ERROR
    );

    await captureLogs(async ({ warnings, errors }) => {
      const response = await request(buildTestApp(error))
        .post("/test/error?token=valor-confidencial-de-prueba");

      expect(response.status).to.equal(400);

      expect(warnings).to.have.lengthOf(1);
      expect(errors).to.have.lengthOf(0);

      const logMessage = warnings[0][0];

      expect(logMessage).to.include(
        "POST /test/error"
      );

      expect(logMessage).to.not.include("token=");

      expect(logMessage).to.not.include(
        "valor-confidencial-de-prueba"
      );
    });
  });

  // Tests de límites del cuerpo de las solicitudes HTTP.

  // TEST 8
  it("debería rechazar solicitudes JSON superiores a 100 kB", async () => {
    const payload = {
      firstName: "A".repeat(110000)
    };

    await captureLogs(async ({ warnings, errors }) => {
      const response = await request(app)
        .post("/api/users")
        .set("Content-Type", "application/json")
        .send(payload);

      expect(response.status).to.equal(413);

      expect(response.body).to.deep.equal({
        status: "error",
        code: "PAYLOAD_TOO_LARGE",
        message: ErrorDictionary.PAYLOAD_TOO_LARGE.message
      });

      expect(warnings).to.have.lengthOf(1);
      expect(errors).to.have.lengthOf(0);

      expect(warnings[0][0]).to.include(
        "PAYLOAD_TOO_LARGE"
      );

      // El contenido excesivo no debe incluirse en los logs.
      expect(warnings[0][0]).to.not.include(
        payload.firstName
      );
    });
  });

  // TEST 9
  it("debería rechazar solicitudes URL encoded superiores a 100 kB", async () => {
    const payload = new URLSearchParams({
      firstName: "A".repeat(110000)
    }).toString();

    const response = await request(app)
      .post("/api/users")
      .set("Content-Type", "application/x-www-form-urlencoded")
      .send(payload);

    expect(response.status).to.equal(413);

    expect(response.body).to.deep.equal({
      status: "error",
      code: "PAYLOAD_TOO_LARGE",
      message: ErrorDictionary.PAYLOAD_TOO_LARGE.message
    });
  });

  // TEST 10
  it("debería permitir el procesamiento de un body JSON de exactamente 100 kB", async () => {
    const maxBodySize = 100 * 1024;

    const basePayloadSize = Buffer.byteLength(
      JSON.stringify({ unknownField: "" }),
      "utf8"
    );

    const payload = JSON.stringify({
      unknownField: "A".repeat(maxBodySize - basePayloadSize)
    });

    expect(Buffer.byteLength(payload, "utf8")).to.equal(
      maxBodySize
    );

    const response = await request(app)
      .post("/api/users")
      .set("Content-Type", "application/json")
      .send(payload);

    // El body supera el procesamiento de Express, pero
    // el servicio rechaza el campo no autorizado.
    expect(response.status).to.equal(400);

    expect(response.body).to.deep.equal({
      status: "error",
      code: "VALIDATION_ERROR",
      message: ErrorDictionary.VALIDATION_ERROR.message
    });
  });

  // TEST 11
  it("debería rechazar un body JSON que supere el límite por un byte", async () => {
    const maxBodySize = 100 * 1024;

    const basePayloadSize = Buffer.byteLength(
      JSON.stringify({ unknownField: "" }),
      "utf8"
    );

    const payload = JSON.stringify({
      unknownField: "A".repeat(maxBodySize - basePayloadSize + 1)
    });

    expect(Buffer.byteLength(payload, "utf8")).to.equal(
      maxBodySize + 1
    );

    const response = await request(app)
      .post("/api/users")
      .set("Content-Type", "application/json")
      .send(payload);

    expect(response.status).to.equal(413);

    expect(response.body).to.deep.equal({
      status: "error",
      code: "PAYLOAD_TOO_LARGE",
      message: ErrorDictionary.PAYLOAD_TOO_LARGE.message
    });
  });

  // TEST 12
  it("debería devolver un error 400 cuando el cuerpo JSON es inválido", async () => {
    const response = await request(app)
      .post("/api/users")
      .set("Content-Type", "application/json")
      .send('{"firstName":');

    expect(response.status).to.equal(400);

    expect(response.body).to.deep.equal({
      status: "error",
      code: "INVALID_JSON",
      message: ErrorDictionary.INVALID_JSON.message
    });
  });

});