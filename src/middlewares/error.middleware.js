import multer from "multer";

import AppError from "../utils/errors.js";
import { ErrorDictionary } from "../utils/errorDictionary.js";
import logger from "../utils/logger.js";

const errorMiddleware = (err, req, res, next) => {

  // Errores específicos de Multer.
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      err = new AppError(ErrorDictionary.FILE_TOO_LARGE);
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
      err = new AppError(ErrorDictionary.INVALID_FILE_FIELD);
    } else {
      err = new AppError(ErrorDictionary.FILE_UPLOAD_ERROR);
    }
  }

  // Errores de MongoDB.
  if (err.name === "CastError") {
    err = new AppError(ErrorDictionary.INVALID_ID);
  }

  // Errores de clave duplicada en MongoDB.
  if (err.code === 11000) {
    if (err.keyPattern?.order === 1) {
      err = new AppError(ErrorDictionary.DELIVERY_ALREADY_EXISTS);
    } else if (err.keyPattern?.email === 1) {
      err = new AppError(ErrorDictionary.EMAIL_ALREADY_EXISTS);
    }
  }

  // JSON inválido.
  if (err.type === "entity.parse.failed") {
    err = new AppError(ErrorDictionary.INVALID_JSON);
  }

  // Cuerpo de la solicitud superior al tamaño máximo permitido.
  if (err.type === "entity.too.large") {
    err = new AppError(ErrorDictionary.PAYLOAD_TOO_LARGE);
  }

  // Errores de validación de Mongoose.
  if (err.name === "ValidationError") {
    err = new AppError(ErrorDictionary.VALIDATION_ERROR);
  }

  const isAppError = err instanceof AppError;

  const statusCode = isAppError
    ? err.statusCode
    : ErrorDictionary.INTERNAL_SERVER_ERROR.statusCode;

  const message = isAppError
    ? err.message
    : ErrorDictionary.INTERNAL_SERVER_ERROR.message;

  const code = isAppError
    ? err.code
    : ErrorDictionary.INTERNAL_SERVER_ERROR.code;

  // Registrar el error según su gravedad.
  if (!isAppError) {
    logger.error(
      `${req.method} ${req.path} - Error inesperado: ${err.stack || err.message}`
    );
  } else if (statusCode >= 500) {
    logger.error(
      `${req.method} ${req.path} - ${code}: ${message}`
    );
  } else {
    logger.warning(
      `${req.method} ${req.path} - ${code}: ${message}`
    );
  }

  res.status(statusCode).json({
    status: "error",
    message,
    code
  });
};

export default errorMiddleware;