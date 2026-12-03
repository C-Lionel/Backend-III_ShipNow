import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import fs from "node:fs/promises";

import {
  USER_ROLES,
  DOCUMENT_TYPES
} from "../constants/index.js";

import usersRepository from "../repositories/users.repository.js";
import AppError from "../utils/errors.js";
import { ErrorDictionary } from "../utils/errorDictionary.js";
import logger from "../utils/logger.js";
import { validatePagination } from "../utils/pagination.js";

import {
  moveUserDocument,
  getRelativeUploadPath
} from "../middlewares/upload.middleware.js";

const ALLOWED_USER_DOCUMENT_TYPES = [
  DOCUMENT_TYPES.USER_DOCUMENT,
  DOCUMENT_TYPES.DRIVER_LICENSE
];

const ALLOWED_CREATE_FIELDS = Object.freeze([
  "firstName",
  "lastName",
  "email",
  "password",
  "role"
]);

const ALLOWED_UPDATE_FIELDS = Object.freeze([
  "firstName",
  "lastName",
  "email",
  "password"
]);

class UsersService {
  async findAll(query = {}) {
    const { page, limit } = validatePagination(query);

    const filter = {};

    if (query.role !== undefined) {
      if (
        typeof query.role !== "string" ||
        !Object.values(USER_ROLES).includes(query.role)
      ) {
        throw new AppError(ErrorDictionary.VALIDATION_ERROR);
      }

      filter.role = query.role;
    }

    return usersRepository.findAll({
      page,
      limit,
      filter
    });
  }

  async findById(id) {
    const user = await usersRepository.findById(id);

    if (!user) {
      throw new AppError(ErrorDictionary.USER_NOT_FOUND);
    }

    return user;
  }

  async create(user) {
    if (
      !user ||
      typeof user !== "object" ||
      Array.isArray(user)
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    if (
      user.role !== undefined &&
      user.role !== USER_ROLES.CUSTOMER
    ) {
      throw new AppError(ErrorDictionary.USER_ROLE_FORBIDDEN);
    }

    // Rechazar campos no permitidos durante la creación.
    if (
      Object.keys(user).some(
        (field) => !ALLOWED_CREATE_FIELDS.includes(field)
      )
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    // Validar la contraseña antes de consultar MongoDB.
    if (
      typeof user.password !== "string" ||
      !user.password.trim()
    ) {
      throw new AppError(ErrorDictionary.INVALID_PASSWORD);
    }

    if (
      typeof user.email !== "string" ||
      !user.email.trim()
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    const normalizedEmail = user.email.trim().toLowerCase();

    const existingUser = await usersRepository.findByEmail(
      normalizedEmail
    );

    if (existingUser) {
      throw new AppError(ErrorDictionary.EMAIL_ALREADY_EXISTS);
    }

    const hashedPassword = await bcrypt.hash(user.password, 12);

    // Construir explícitamente los datos permitidos.
    return usersRepository.create({
      firstName: user.firstName,
      lastName: user.lastName,
      email: normalizedEmail,
      password: hashedPassword,
      role: USER_ROLES.CUSTOMER
    });
  }

  async update(id, user) {
    if (
      !user ||
      typeof user !== "object" ||
      Array.isArray(user)
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    if (user.role !== undefined) {
      throw new AppError(ErrorDictionary.USER_ROLE_UPDATE_FORBIDDEN);
    }

    // Rechazar campos protegidos y operadores de MongoDB.
    if (
      Object.keys(user).some(
        (field) => !ALLOWED_UPDATE_FIELDS.includes(field)
      )
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    const dataToUpdate = {};

    // Incorporar únicamente los campos autorizados.
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (Object.hasOwn(user, field)) {
        dataToUpdate[field] = user[field];
      }
    }

    if (dataToUpdate.password !== undefined) {
      if (
        typeof dataToUpdate.password !== "string" ||
        !dataToUpdate.password.trim()
      ) {
        throw new AppError(ErrorDictionary.INVALID_PASSWORD);
      }

      dataToUpdate.password = await bcrypt.hash(
        dataToUpdate.password,
        12
      );
    }

    if (dataToUpdate.email !== undefined) {
      if (
        typeof dataToUpdate.email !== "string" ||
        !dataToUpdate.email.trim()
      ) {
        throw new AppError(ErrorDictionary.VALIDATION_ERROR);
      }

      dataToUpdate.email = dataToUpdate.email.trim().toLowerCase();

      const existingUser = await usersRepository.findByEmail(
        dataToUpdate.email
      );

      if (
        existingUser &&
        existingUser._id.toString() !== id.toString()
      ) {
        throw new AppError(ErrorDictionary.EMAIL_ALREADY_EXISTS);
      }
    }

    const updatedUser = await usersRepository.update(
      id,
      dataToUpdate
    );

    if (!updatedUser) {
      throw new AppError(ErrorDictionary.USER_NOT_FOUND);
    }

    return updatedUser;
  }

  async delete(id) {
    const deletedUser = await usersRepository.delete(id);

    if (!deletedUser) {
      throw new AppError(ErrorDictionary.USER_NOT_FOUND);
    }

    return deletedUser;
  }

  // Asociar un documento a un usuario.
  async addDocument(id, file, documentType) {
    try {
      if (!file) {
        throw new AppError(ErrorDictionary.FILE_REQUIRED);
      }

      if (!ALLOWED_USER_DOCUMENT_TYPES.includes(documentType)) {
        throw new AppError(ErrorDictionary.INVALID_DOCUMENT_TYPE);
      }

      if (!mongoose.isObjectIdOrHexString(id)) {
        throw new AppError(ErrorDictionary.INVALID_ID);
      }

      await moveUserDocument(file, documentType);

      // Guardar la ruta relativa a uploads para garantizar portabilidad.
      const document = {
        originalName: file.originalname,
        fileName: file.filename,
        path: getRelativeUploadPath(file.path),
        mimeType: file.mimetype,
        size: file.size,
        documentType,
        uploadedAt: new Date()
      };

      // Agregar el documento mediante una actualización atómica.
      const updatedUser = await usersRepository.addDocument(
        id,
        document
      );

      if (!updatedUser) {
        throw new AppError(ErrorDictionary.USER_NOT_FOUND);
      }

      logger.info(
        `Documento cargado correctamente - Usuario: ${id} - Tipo: ${documentType} - Archivo: ${file.filename}`
      );

      return updatedUser;

    } catch (error) {
      // Eliminar el archivo físico si falla la operación.
      if (file?.path) {
        try {
          await fs.unlink(file.path);
        } catch (cleanupError) {
          if (cleanupError.code !== "ENOENT") {
            logger.error(
              `No se pudo eliminar el archivo ${file.path}: ${cleanupError.message}`
            );
          }
        }
      }

      throw error;
    }
  }
}

export default new UsersService();