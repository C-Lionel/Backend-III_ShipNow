
import { expect } from "chai";
import request from "supertest";
import mongoose from "mongoose";
import fs from "node:fs/promises";
import path from "node:path";

import app from "../../src/app.js";

import User from "../../src/models/user.model.js";
import Order from "../../src/models/order.model.js";
import Delivery from "../../src/models/delivery.model.js";

import {
  resolveUploadPath
} from "../../src/middlewares/upload.middleware.js";

import {
  USER_ROLES,
  DELIVERY_STATUS,
  DOCUMENT_TYPES
} from "../../src/constants/index.js";

describe("Deliveries - Proof Upload API", function () {
  let customer;
  let order;
  let delivery;

  const uploadedPaths = new Set();

  // Imagen PNG pequeña utilizada como archivo de prueba.
  const validPng = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lXcAAAAASUVORK5CYII=",
    "base64"
  );

  // Crear los datos necesarios antes de cada prueba.
  beforeEach(async function () {
    const uniqueId = new mongoose.Types.ObjectId().toString();

    customer = await User.create({
      firstName: "Cliente",
      lastName: "Comprobantes",
      email: `proof.customer.${uniqueId}@ejemplo.com`,
      password: "PasswordDePrueba",
      role: USER_ROLES.CUSTOMER
    });

    order = await Order.create({
      customer: customer._id,
      items: [
        {
          name: "Paquete de prueba",
          quantity: 1,
          price: 100
        }
      ],
      deliveryAddress: "San Martín 123",
      total: 110,
      shippingCost: 10,
      declaredValue: 100
    });

    delivery = await Delivery.create({
      order: order._id,
      status: DELIVERY_STATUS.PENDING
    });
  });

  // Eliminar los registros y archivos creados por cada prueba.
  afterEach(async function () {
    if (delivery?._id) {
      const savedDelivery = await Delivery.findById(delivery._id);

      if (savedDelivery) {
        for (const proof of savedDelivery.proofs ?? []) {
          if (proof.path) {
            uploadedPaths.add(
              resolveUploadPath(proof.path)
            );
          }
        }
      }
    }

    // Eliminar los archivos físicos registrados.
    for (const filePath of uploadedPaths) {
      await fs.unlink(filePath).catch((error) => {
        if (error.code !== "ENOENT") {
          throw error;
        }
      });
    }

    uploadedPaths.clear();

    if (delivery?._id) {
      await Delivery.findByIdAndDelete(delivery._id);
    }

    if (order?._id) {
      await Order.findByIdAndDelete(order._id);
    }

    if (customer?._id) {
      await User.findByIdAndDelete(customer._id);
    }
  });

  it("debería subir un comprobante correctamente", async function () {
    const response = await request(app)
      .post(`/api/deliveries/${delivery._id}/proof`)
      .attach("proof", validPng, "comprobante.png");

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    const savedDelivery = await Delivery.findById(delivery._id);

    expect(savedDelivery).to.not.be.null;
    expect(savedDelivery.proofs).to.have.lengthOf(1);

    const proof = savedDelivery.proofs[0];

    const absolutePath = resolveUploadPath(proof.path);
    uploadedPaths.add(absolutePath);

    expect(proof.originalName).to.equal("comprobante.png");
    expect(proof.mimeType).to.equal("image/png");
    expect(proof.documentType).to.equal(
      DOCUMENT_TYPES.DELIVERY_PROOF
    );
    expect(proof.fileName).to.be.a("string");
    expect(proof.size).to.be.greaterThan(0);

    // Verificar que MongoDB almacene una ruta relativa y portable.
    expect(proof.path).to.equal(
      `delivery-proofs/${proof.fileName}`
    );

    expect(path.isAbsolute(proof.path)).to.equal(false);
    expect(proof.path).to.not.include("\\");

    // Verificar la existencia física del comprobante.
    const fileStats = await fs.stat(absolutePath);

    expect(fileStats.isFile()).to.equal(true);
  });

  it("debería permitir subir varios comprobantes a una entrega", async function () {
    const firstResponse = await request(app)
      .post(`/api/deliveries/${delivery._id}/proof`)
      .attach("proof", validPng, "comprobante-1.png");

    expect(firstResponse.status).to.equal(200);

    const secondResponse = await request(app)
      .post(`/api/deliveries/${delivery._id}/proof`)
      .attach("proof", validPng, "comprobante-2.png");

    expect(secondResponse.status).to.equal(200);

    const savedDelivery = await Delivery.findById(delivery._id);

    expect(savedDelivery.proofs).to.have.lengthOf(2);

    const fileNames = savedDelivery.proofs.map(
      (proof) => proof.fileName
    );

    expect(fileNames[0]).to.not.equal(fileNames[1]);

    for (const proof of savedDelivery.proofs) {
      const absolutePath = resolveUploadPath(proof.path);

      uploadedPaths.add(absolutePath);

      // Verificar que cada comprobante tenga una ruta relativa.
      expect(proof.path).to.equal(
        `delivery-proofs/${proof.fileName}`
      );

      expect(path.isAbsolute(proof.path)).to.equal(false);
      expect(proof.path).to.not.include("\\");

      // Verificar que ambos archivos existan físicamente.
      const fileStats = await fs.stat(absolutePath);

      expect(fileStats.isFile()).to.equal(true);
    }
  });

  it("debería conservar el estado de la entrega al subir un comprobante", async function () {
    const response = await request(app)
      .post(`/api/deliveries/${delivery._id}/proof`)
      .attach("proof", validPng, "comprobante.png");

    expect(response.status).to.equal(200);

    const savedDelivery = await Delivery.findById(delivery._id);

    expect(savedDelivery.status).to.equal(
      DELIVERY_STATUS.PENDING
    );

    for (const proof of savedDelivery.proofs) {
      uploadedPaths.add(
        resolveUploadPath(proof.path)
      );
    }
  });

  it("debería rechazar una carga sin archivo", async function () {
    const response = await request(app)
      .post(`/api/deliveries/${delivery._id}/proof`)
      .field("description", "Comprobante sin archivo");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("FILE_REQUIRED");
  });

  it("debería rechazar archivos con formato no permitido", async function () {
    const response = await request(app)
      .post(`/api/deliveries/${delivery._id}/proof`)
      .attach(
        "proof",
        Buffer.from("Archivo de prueba"),
        "comprobante.txt"
      );

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("INVALID_FILE_TYPE");
  });

  it("debería rechazar archivos superiores a 5 MB", async function () {
    const largeFile = Buffer.alloc(
      5 * 1024 * 1024 + 1024,
      1
    );

    const response = await request(app)
      .post(`/api/deliveries/${delivery._id}/proof`)
      .attach("proof", largeFile, "comprobante.png");

    expect(response.status).to.equal(413);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("FILE_TOO_LARGE");
  });

  it("debería devolver 404 si la entrega no existe", async function () {
    const nonexistentDeliveryId = "507f1f77bcf86cd799439011";

    const response = await request(app)
      .post(`/api/deliveries/${nonexistentDeliveryId}/proof`)
      .attach("proof", validPng, "comprobante.png");

    expect(response.status).to.equal(404);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("DELIVERY_NOT_FOUND");
  });

  it("debería rechazar un nombre de campo incorrecto", async function () {
    const response = await request(app)
      .post(`/api/deliveries/${delivery._id}/proof`)
      .attach("archivo", validPng, "comprobante.png");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("INVALID_FILE_FIELD");
  });

  it("debería rechazar un ID de entrega inválido", async function () {
    const response = await request(app)
      .post("/api/deliveries/id-invalido/proof")
      .attach("proof", validPng, "comprobante.png");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("INVALID_DELIVERY_ID");
  });

  it("debería impedir modificar comprobantes mediante PUT", async function () {
    // Primero subimos un comprobante válido.
    const uploadResponse = await request(app)
      .post(`/api/deliveries/${delivery._id}/proof`)
      .attach("proof", validPng, "comprobante-protegido.png");

    expect(uploadResponse.status).to.equal(200);

    // Guardamos los comprobantes originales.
    const deliveryBefore = await Delivery.findById(delivery._id);

    expect(deliveryBefore.proofs).to.have.lengthOf(1);

    const originalFileNames = deliveryBefore.proofs.map(
      (proof) => proof.fileName
    );

    // Intentamos eliminar los comprobantes mediante PUT.
    const response = await request(app)
      .put(`/api/deliveries/${delivery._id}`)
      .send({
        proofs: []
      });

    // La API debe rechazar la modificación.
    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    // Comprobamos que MongoDB conserva los comprobantes.
    const deliveryAfter = await Delivery.findById(delivery._id);

    expect(
      deliveryAfter.proofs.map((proof) => proof.fileName)
    ).to.deep.equal(originalFileNames);
  });

    // Tests de regresión de concurrencia.

  // TEST 11
  it("debería conservar todos los comprobantes cargados simultáneamente", async function () {
    const quantity = 5;

    const fileNames = Array.from(
      { length: quantity },
      (_, index) => `concurrent-proof-${index + 1}.png`
    );

    // Ejecutamos las cargas de manera concurrente.
    const responses = await Promise.all(
      fileNames.map((fileName) =>
        request(app)
          .post(`/api/deliveries/${delivery._id}/proof`)
          .attach("proof", validPng, fileName)
      )
    );

    // Verificamos que todas las solicitudes sean exitosas.
    responses.forEach((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
    });

    const savedDelivery = await Delivery.findById(
      delivery._id
    );

    expect(savedDelivery).to.not.be.null;

    expect(savedDelivery.proofs).to.have.lengthOf(
      quantity
    );

    // Verificamos que se hayan conservado todos los comprobantes.
    expect(
      savedDelivery.proofs.map(
        (proof) => proof.originalName
      )
    ).to.have.members(fileNames);

    // Verificamos que los nombres físicos sean únicos.
    expect(
      new Set(
        savedDelivery.proofs.map(
          (proof) => proof.fileName
        )
      ).size
    ).to.equal(quantity);

    for (const proof of savedDelivery.proofs) {
      const absolutePath = resolveUploadPath(proof.path);

      uploadedPaths.add(absolutePath);

      expect(proof.documentType).to.equal(
        DOCUMENT_TYPES.DELIVERY_PROOF
      );

      expect(proof.mimeType).to.equal("image/png");

      expect(proof.path).to.equal(
        `delivery-proofs/${proof.fileName}`
      );

      expect(path.isAbsolute(proof.path)).to.equal(false);
      expect(proof.path).to.not.include("\\");

      // Verificamos la existencia física de cada comprobante.
      const fileStats = await fs.stat(absolutePath);

      expect(fileStats.isFile()).to.equal(true);
      expect(fileStats.size).to.equal(validPng.length);
    }

    // Verificamos que la carga no modifique la entrega.
    expect(savedDelivery.status).to.equal(
      DELIVERY_STATUS.PENDING
    );

    expect(savedDelivery.order.toString()).to.equal(
      order._id.toString()
    );
  });

  // TEST 12
  it("debería conservar los comprobantes anteriores durante cargas concurrentes", async function () {
    // Primero cargamos un comprobante mediante la API.
    const initialResponse = await request(app)
      .post(`/api/deliveries/${delivery._id}/proof`)
      .attach("proof", validPng, "comprobante-original.png");

    expect(initialResponse.status).to.equal(200);
    expect(initialResponse.body.status).to.equal("success");

    const deliveryBefore = await Delivery.findById(
      delivery._id
    );

    expect(deliveryBefore.proofs).to.have.lengthOf(1);

    const originalProof = deliveryBefore.proofs[0];

    uploadedPaths.add(
      resolveUploadPath(originalProof.path)
    );

    const fileNames = [
      "concurrent-existing-proof-1.png",
      "concurrent-existing-proof-2.png",
      "concurrent-existing-proof-3.png",
      "concurrent-existing-proof-4.png"
    ];

    // Cargamos cuatro comprobantes simultáneamente.
    const responses = await Promise.all(
      fileNames.map((fileName) =>
        request(app)
          .post(`/api/deliveries/${delivery._id}/proof`)
          .attach("proof", validPng, fileName)
      )
    );

    responses.forEach((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
    });

    const deliveryAfter = await Delivery.findById(
      delivery._id
    );

    expect(deliveryAfter.proofs).to.have.lengthOf(
      fileNames.length + 1
    );

    // Verificamos que el comprobante original se conserve.
    const preservedProof = deliveryAfter.proofs.find(
      (proof) => proof.fileName === originalProof.fileName
    );

    expect(preservedProof).to.exist;

    expect(preservedProof.originalName).to.equal(
      originalProof.originalName
    );

    expect(preservedProof.path).to.equal(
      originalProof.path
    );

    // Verificamos que todos los comprobantes estén registrados.
    expect(
      deliveryAfter.proofs.map(
        (proof) => proof.originalName
      )
    ).to.have.members([
      originalProof.originalName,
      ...fileNames
    ]);

    const savedFileNames = deliveryAfter.proofs.map(
      (proof) => proof.fileName
    );

    expect(new Set(savedFileNames).size).to.equal(
      deliveryAfter.proofs.length
    );

    // Verificamos que todos los archivos existan físicamente.
    for (const proof of deliveryAfter.proofs) {
      const absolutePath = resolveUploadPath(proof.path);

      uploadedPaths.add(absolutePath);

      expect(proof.path).to.equal(
        `delivery-proofs/${proof.fileName}`
      );

      expect(proof.documentType).to.equal(
        DOCUMENT_TYPES.DELIVERY_PROOF
      );

      const fileStats = await fs.stat(absolutePath);

      expect(fileStats.isFile()).to.equal(true);
      expect(fileStats.size).to.equal(validPng.length);
    }

    // Verificamos que los demás campos permanezcan intactos.
    expect(deliveryAfter.status).to.equal(
      deliveryBefore.status
    );

    expect(deliveryAfter.priority).to.equal(
      deliveryBefore.priority
    );

    expect(deliveryAfter.order.toString()).to.equal(
      deliveryBefore.order.toString()
    );

    expect(deliveryAfter.driver).to.equal(
      deliveryBefore.driver
    );

    expect(deliveryAfter.assignedAt).to.deep.equal(
      deliveryBefore.assignedAt
    );

    expect(deliveryAfter.deliveredAt).to.deep.equal(
      deliveryBefore.deliveredAt
    );
  });

});
