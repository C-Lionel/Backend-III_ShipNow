import { expect } from "chai";
import request from "supertest";
import express from "express";

import errorMiddleware from "../../src/middlewares/error.middleware.js";

import {
  ErrorDictionary
} from "../../src/utils/errorDictionary.js";

describe("Error Middleware", () => {

  it("debería transformar un error E11000 de entregas en una respuesta 409", async () => {
    const testApp = express();

    // Simulamos un error de clave duplicada de MongoDB.
    testApp.post("/test/duplicate-delivery", (req, res, next) => {
      const error = new Error("Duplicate key error");

      error.code = 11000;
      error.keyPattern = { order: 1 };

      next(error);
    });

    // Registramos el middleware global de errores.
    testApp.use(errorMiddleware);

    const response = await request(testApp)
      .post("/test/duplicate-delivery");

    expect(response.status).to.equal(409);
    expect(response.body.status).to.equal("error");

    expect(response.body.code).to.equal(
      "DELIVERY_ALREADY_EXISTS"
    );

    expect(response.body.message).to.equal(
      ErrorDictionary.DELIVERY_ALREADY_EXISTS.message
    );
  });

});