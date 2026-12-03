
import { expect } from "chai";
import request from "supertest";
import fs from "node:fs/promises";
import path from "node:path";

import app from "../../src/app.js";
import User from "../../src/models/user.model.js";

import {
  resolveUploadPath
} from "../../src/middlewares/upload.middleware.js";

describe("Users - Document Upload API", function () {
  let userId;
  let userEmail;

  const uploadedPaths = new Set();

  // Archivo PNG mínimo para las pruebas
  const validPng = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lXcAAAAASUVORK5CYII=",
    "base64"
  );

  before(async function () {
    userEmail = `documents.${Date.now()}@ejemplo.com`;

    const user = await User.create({
      firstName: "Usuario",
      lastName: "Documentos",
      email: userEmail,
      password: "Test123456",
      role: "customer"
    });

    userId = user._id.toString();
  });

  after(async function () {
    // Recuperar los documentos asociados al usuario.
    const user = await User.findById(userId);

    if (user) {
      for (const document of user.documents ?? []) {
        if (document.path) {
          uploadedPaths.add(
            resolveUploadPath(document.path)
          );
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

    await User.deleteOne({ _id: userId });
  });
  
  // TEST 1
  it("debería subir un documento de usuario correctamente", async function () {
    const response = await request(app)
      .post(`/api/users/${userId}/documents`)
      .field("documentType", "user_document")
      .attach("document", validPng, "documento.png");

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    const user = await User.findById(userId);

    expect(user).to.not.be.null;
    expect(user.documents).to.have.lengthOf(1);

    const document = user.documents[0];

    const absolutePath = resolveUploadPath(document.path);
    uploadedPaths.add(absolutePath);

    expect(document.originalName).to.equal("documento.png");
    expect(document.documentType).to.equal("user_document");
    expect(document.mimeType).to.equal("image/png");
    expect(document.fileName).to.be.a("string");
    expect(document.size).to.be.greaterThan(0);

    // Verificar que MongoDB almacene una ruta relativa y portable.
    expect(document.path).to.equal(
      `user-documents/${document.fileName}`
    );

    expect(path.isAbsolute(document.path)).to.equal(false);
    expect(document.path).to.not.include("\\");

    // Verificar la existencia física del archivo.
    const fileStats = await fs.stat(absolutePath);

    expect(fileStats.isFile()).to.equal(true);
  });

  // TEST 2
  it("debería subir una licencia de conducir correctamente", async function () {
    const response = await request(app)
      .post(`/api/users/${userId}/documents`)
      .field("documentType", "driver_license")
      .attach("document", validPng, "licencia.png");

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    const user = await User.findById(userId);

    expect(user.documents).to.have.lengthOf(2);

    const license = user.documents.find(
      (document) => document.documentType === "driver_license"
    );

    expect(license).to.exist;

    const absolutePath = resolveUploadPath(license.path);
    uploadedPaths.add(absolutePath);

    expect(license.originalName).to.equal("licencia.png");

    // Verificar que la licencia tenga una ruta relativa y portable.
    expect(license.path).to.equal(
      `driver-licenses/${license.fileName}`
    );

    expect(path.isAbsolute(license.path)).to.equal(false);
    expect(license.path).to.not.include("\\");

    // Verificar la existencia física de la licencia.
    const fileStats = await fs.stat(absolutePath);

    expect(fileStats.isFile()).to.equal(true);
  });

  // TEST 3
  it("debería rechazar una carga sin archivo", async function () {
    const response = await request(app)
      .post(`/api/users/${userId}/documents`)
      .field("documentType", "user_document");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("FILE_REQUIRED");
  });

  // TEST 4
  it("debería rechazar un tipo de documento inválido", async function () {
    const response = await request(app)
      .post(`/api/users/${userId}/documents`)
      .field("documentType", "tipo_invalido")
      .attach("document", validPng, "documento.png");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("INVALID_DOCUMENT_TYPE");
  });

  // TEST 5
  it("debería rechazar archivos con formato no permitido", async function () {
    const response = await request(app)
      .post(`/api/users/${userId}/documents`)
      .field("documentType", "user_document")
      .attach(
        "document",
        Buffer.from("Archivo de prueba"),
        "documento.txt"
      );

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("INVALID_FILE_TYPE");
  });

  // TEST 6
  it("debería rechazar archivos superiores a 5 MB", async function () {
    const largeFile = Buffer.alloc(
      5 * 1024 * 1024 + 1024,
      1
    );

    const response = await request(app)
      .post(`/api/users/${userId}/documents`)
      .field("documentType", "user_document")
      .attach("document", largeFile, "documento.png");

    expect(response.status).to.equal(413);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("FILE_TOO_LARGE");
  });

  // TEST 7
  it("debería devolver 404 si el usuario no existe", async function () {
    const nonexistentUserId = "507f1f77bcf86cd799439011";

    const response = await request(app)
      .post(`/api/users/${nonexistentUserId}/documents`)
      .field("documentType", "user_document")
      .attach("document", validPng, "documento.png");

    expect(response.status).to.equal(404);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("USER_NOT_FOUND");
  });

  // TEST 8
  it("debería rechazar un nombre de campo incorrecto", async function () {
    const response = await request(app)
      .post(`/api/users/${userId}/documents`)
      .field("documentType", "user_document")
      .attach("archivo", validPng, "documento.png");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("INVALID_FILE_FIELD");
  });

  // TEST 9
  it("debería rechazar un ID de usuario inválido", async function () {
    const response = await request(app)
      .post("/api/users/id-invalido/documents")
      .field("documentType", "user_document")
      .attach("document", validPng, "documento.png");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("INVALID_ID");
  });

  // TEST 10
  it("debería impedir modificar documentos mediante PUT", async function () {
    const userBefore = await User.findById(userId);

    expect(userBefore.documents).to.not.be.empty;

    const originalDocuments = userBefore.documents.map(
      (document) => document.fileName
    );

    const response = await request(app)
      .put(`/api/users/${userId}`)
      .send({
        documents: []
      });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const userAfter = await User.findById(userId);

    expect(
      userAfter.documents.map((document) => document.fileName)
    ).to.deep.equal(originalDocuments);
  });

  // TEST 11
  it("debería aceptar archivos con extensiones en mayúsculas", async function () {
    const response = await request(app)
      .post(`/api/users/${userId}/documents`)
      .field("documentType", "user_document")
      .attach("document", validPng, {
        filename: "documento.PNG",
        contentType: "image/png"
      });

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    const user = await User.findById(userId);

    const document = user.documents.find(
      (document) => document.originalName === "documento.PNG"
    );

    expect(document).to.exist;

    const absolutePath = resolveUploadPath(document.path);
    uploadedPaths.add(absolutePath);

    expect(document.originalName).to.equal("documento.PNG");
    expect(document.mimeType).to.equal("image/png");

    // Verificar que la extensión se normalice a minúsculas.
    expect(path.extname(document.fileName)).to.equal(".png");

    // Verificar que la ruta sea relativa.
    expect(document.path).to.equal(
      `user-documents/${document.fileName}`
    );

    expect(path.isAbsolute(document.path)).to.equal(false);

    // Verificar la existencia física del archivo.
    const fileStats = await fs.stat(absolutePath);

    expect(fileStats.isFile()).to.equal(true);
  });

    // Tests de regresión de concurrencia.

  // TEST 12
  it("debería conservar todos los documentos cargados simultáneamente", async function () {
    const userBefore = await User.findById(userId);

    const originalDocuments = userBefore.documents.map(
      (document) => document.fileName
    );

    const quantity = 5;

    const fileNames = Array.from(
      { length: quantity },
      (_, index) => `concurrent-document-${index + 1}.png`
    );

    // Ejecutamos las cargas de manera concurrente.
    const responses = await Promise.all(
      fileNames.map((fileName) =>
        request(app)
          .post(`/api/users/${userId}/documents`)
          .field("documentType", "user_document")
          .attach("document", validPng, fileName)
      )
    );

    // Verificamos que todas las solicitudes sean exitosas.
    responses.forEach((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
    });

    const userAfter = await User.findById(userId);

    expect(userAfter.documents).to.have.lengthOf(
      originalDocuments.length + quantity
    );

    // Verificamos que los documentos anteriores se conserven.
    const savedFileNames = userAfter.documents.map(
      (document) => document.fileName
    );

    originalDocuments.forEach((fileName) => {
      expect(savedFileNames).to.include(fileName);
    });

    // Recuperamos los documentos cargados simultáneamente.
    const newDocuments = userAfter.documents.filter(
      (document) => fileNames.includes(document.originalName)
    );

    expect(newDocuments).to.have.lengthOf(quantity);

    expect(
      newDocuments.map((document) => document.originalName)
    ).to.have.members(fileNames);

    // Verificamos que no existan nombres físicos duplicados.
    expect(
      new Set(
        newDocuments.map((document) => document.fileName)
      ).size
    ).to.equal(quantity);

    for (const document of newDocuments) {
      const absolutePath = resolveUploadPath(document.path);

      uploadedPaths.add(absolutePath);

      expect(document.documentType).to.equal("user_document");

      expect(document.path).to.equal(
        `user-documents/${document.fileName}`
      );

      const fileStats = await fs.stat(absolutePath);

      expect(fileStats.isFile()).to.equal(true);
      expect(fileStats.size).to.equal(validPng.length);
    }
  });

  // TEST 13
  it("debería conservar documentos y licencias cargados simultáneamente", async function () {
    const userBefore = await User.findById(userId);

    const originalDocuments = userBefore.documents.map(
      (document) => document.fileName
    );

    const fixtures = [
      {
        fileName: "concurrent-mixed-document-1.png",
        documentType: "user_document",
        folder: "user-documents"
      },
      {
        fileName: "concurrent-mixed-license-1.png",
        documentType: "driver_license",
        folder: "driver-licenses"
      },
      {
        fileName: "concurrent-mixed-document-2.png",
        documentType: "user_document",
        folder: "user-documents"
      },
      {
        fileName: "concurrent-mixed-license-2.png",
        documentType: "driver_license",
        folder: "driver-licenses"
      }
    ];

    const responses = await Promise.all(
      fixtures.map((fixture) =>
        request(app)
          .post(`/api/users/${userId}/documents`)
          .field("documentType", fixture.documentType)
          .attach("document", validPng, fixture.fileName)
      )
    );

    responses.forEach((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
    });

    const userAfter = await User.findById(userId);

    expect(userAfter.documents).to.have.lengthOf(
      originalDocuments.length + fixtures.length
    );

    const savedFileNames = userAfter.documents.map(
      (document) => document.fileName
    );

    // Verificamos que los documentos anteriores se conserven.
    originalDocuments.forEach((fileName) => {
      expect(savedFileNames).to.include(fileName);
    });

    // Verificamos cada documento y su ubicación física.
    for (const fixture of fixtures) {
      const matchingDocuments = userAfter.documents.filter(
        (document) =>
          document.originalName === fixture.fileName
      );

      expect(matchingDocuments).to.have.lengthOf(1);

      const document = matchingDocuments[0];

      const absolutePath = resolveUploadPath(document.path);

      uploadedPaths.add(absolutePath);

      expect(document.documentType).to.equal(
        fixture.documentType
      );

      expect(document.path).to.equal(
        `${fixture.folder}/${document.fileName}`
      );

      expect(document.mimeType).to.equal("image/png");
      expect(path.isAbsolute(document.path)).to.equal(false);

      const fileStats = await fs.stat(absolutePath);

      expect(fileStats.isFile()).to.equal(true);
      expect(fileStats.size).to.equal(validPng.length);
    }

    // Verificamos que todos los nombres físicos sean únicos.
    expect(new Set(savedFileNames).size).to.equal(
      savedFileNames.length
    );
  });

});
