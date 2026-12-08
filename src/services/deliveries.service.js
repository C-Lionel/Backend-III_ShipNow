import mongoose from "mongoose";
import fs from "node:fs/promises";

import deliveriesRepository from "../repositories/deliveries.repository.js";
import ordersRepository from "../repositories/orders.repository.js";
import usersRepository from "../repositories/users.repository.js";

import AppError from "../utils/errors.js";
import { ErrorDictionary } from "../utils/errorDictionary.js";
import logger from "../utils/logger.js";
import { validatePagination } from "../utils/pagination.js";

import {
  getRelativeUploadPath
} from "../middlewares/upload.middleware.js";

import {
  USER_ROLES,
  DELIVERY_STATUS,
  DELIVERY_PRIORITY,
  DOCUMENT_TYPES
} from "../constants/index.js";

const ALLOWED_CREATE_FIELDS = Object.freeze([
  "order",
  "driver",
  "priority"
]);

const ALLOWED_UPDATE_FIELDS = Object.freeze([
  "driver",
  "status",
  "priority"
]);

class DeliveriesService {
  async findAll(query = {}) {
    const { page, limit } = validatePagination(query);

    const filter = {};

    // Validar filtro por estado.
    if (query.status !== undefined) {
      if (
        typeof query.status !== "string" ||
        !Object.values(DELIVERY_STATUS).includes(query.status)
      ) {
        throw new AppError(ErrorDictionary.VALIDATION_ERROR);
      }

      filter.status = query.status;
    }

    // Validar filtro por prioridad.
    if (query.priority !== undefined) {
      if (
        typeof query.priority !== "string" ||
        !Object.values(DELIVERY_PRIORITY).includes(query.priority)
      ) {
        throw new AppError(ErrorDictionary.VALIDATION_ERROR);
      }

      filter.priority = query.priority;
    }

    // Validar filtro por repartidor.
    if (query.driver !== undefined) {
      if (
        typeof query.driver !== "string" ||
        !mongoose.isObjectIdOrHexString(query.driver)
      ) {
        throw new AppError(ErrorDictionary.VALIDATION_ERROR);
      }

      filter.driver = query.driver;
    }

    return deliveriesRepository.findAll({
      page,
      limit,
      filter
    });
  }

  async findById(id) {
    if (!mongoose.isObjectIdOrHexString(id)) {
      throw new AppError(ErrorDictionary.INVALID_DELIVERY_ID);
    }

    const delivery = await deliveriesRepository.findById(id);

    if (!delivery) {
      throw new AppError(ErrorDictionary.DELIVERY_NOT_FOUND);
    }

    return delivery;
  }

  // Consultar el seguimiento de una entrega.
  async getTracking(id) {
    const delivery = await this.findById(id);

    return {
      deliveryId: delivery._id,
      orderId: delivery.order?._id ?? null,
      status: delivery.status,
      priority: delivery.priority,
      driver: delivery.driver
        ? {
            _id: delivery.driver._id,
            firstName: delivery.driver.firstName,
            lastName: delivery.driver.lastName
          }
        : null,
      assignedAt: delivery.assignedAt ?? null,
      deliveredAt: delivery.deliveredAt ?? null,
      createdAt: delivery.createdAt,
      updatedAt: delivery.updatedAt
    };
  }

  async create(deliveryData) {
    if (
      !deliveryData ||
      typeof deliveryData !== "object" ||
      Array.isArray(deliveryData)
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    // Rechazar campos no permitidos durante la creación.
    if (
      Object.keys(deliveryData).some(
        (field) => !ALLOWED_CREATE_FIELDS.includes(field)
      )
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    const { order: orderId, driver: driverId } = deliveryData;

    // Validar los identificadores antes de consultar MongoDB.
    if (!mongoose.isObjectIdOrHexString(orderId)) {
      throw new AppError(ErrorDictionary.INVALID_ORDER_ID);
    }

    if (
      driverId != null &&
      !mongoose.isObjectIdOrHexString(driverId)
    ) {
      throw new AppError(ErrorDictionary.INVALID_DRIVER_ID);
    }

    const order = await ordersRepository.findById(orderId);

    if (!order) {
      throw new AppError(ErrorDictionary.ORDER_NOT_FOUND);
    }

    const existingDelivery = await deliveriesRepository.findByOrder(
      orderId
    );

    if (existingDelivery) {
      throw new AppError(ErrorDictionary.DELIVERY_ALREADY_EXISTS);
    }

    if (driverId != null) {
      const driver = await usersRepository.findById(driverId);

      if (!driver || driver.role !== USER_ROLES.DRIVER) {
        throw new AppError(ErrorDictionary.INVALID_DRIVER);
      }
    }

    const delivery = await deliveriesRepository.create({
      order: orderId,
      driver: driverId ?? null,
      status: driverId
        ? DELIVERY_STATUS.ASSIGNED
        : DELIVERY_STATUS.PENDING,
      priority: deliveryData.priority ?? DELIVERY_PRIORITY.NORMAL,
      assignedAt: driverId ? new Date() : null,
      deliveredAt: null
    });

    await ordersRepository.update(orderId, {
      delivery: delivery._id
    });

    return delivery;
  }

  async update(id, deliveryData) {
    if (!mongoose.isObjectIdOrHexString(id)) {
      throw new AppError(ErrorDictionary.INVALID_DELIVERY_ID);
    }

    if (
      !deliveryData ||
      typeof deliveryData !== "object" ||
      Array.isArray(deliveryData)
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    // Impedir la modificación del pedido asociado.
    if (Object.hasOwn(deliveryData, "order")) {
      throw new AppError(
        ErrorDictionary.DELIVERY_ORDER_CHANGE_FORBIDDEN
      );
    }

    // Rechazar campos protegidos y operadores de MongoDB.
    // Los comprobantes solo pueden agregarse mediante Multer.
    if (
      Object.keys(deliveryData).some(
        (field) => !ALLOWED_UPDATE_FIELDS.includes(field)
      )
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    const dataToUpdate = {};

    // Incorporar únicamente los campos autorizados.
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (Object.hasOwn(deliveryData, field)) {
        dataToUpdate[field] = deliveryData[field];
      }
    }

    // Validar el identificador del repartidor.
    if (
      dataToUpdate.driver !== undefined &&
      dataToUpdate.driver !== null &&
      !mongoose.isObjectIdOrHexString(dataToUpdate.driver)
    ) {
      throw new AppError(ErrorDictionary.INVALID_DRIVER_ID);
    }

    const delivery = await deliveriesRepository.findById(id);

    if (!delivery) {
      throw new AppError(ErrorDictionary.DELIVERY_NOT_FOUND);
    }

    // Validar el repartidor si se intenta modificar.
    if (
      dataToUpdate.driver !== undefined &&
      dataToUpdate.driver !== null
    ) {
      const driver = await usersRepository.findById(
        dataToUpdate.driver
      );

      if (!driver || driver.role !== USER_ROLES.DRIVER) {
        throw new AppError(ErrorDictionary.INVALID_DRIVER);
      }

      // Registrar la primera asignación de un repartidor.
      if (!delivery.assignedAt) {
        dataToUpdate.assignedAt = new Date();
      }
    }

    // Registrar automáticamente la fecha de entrega.
    if (
      dataToUpdate.status === DELIVERY_STATUS.DELIVERED &&
      !delivery.deliveredAt
    ) {
      dataToUpdate.deliveredAt = new Date();
    }

    const updatedDelivery = await deliveriesRepository.update(
      id,
      dataToUpdate
    );

    if (!updatedDelivery) {
      throw new AppError(ErrorDictionary.DELIVERY_NOT_FOUND);
    }

    return updatedDelivery;
  }

  async delete(id) {
    if (!mongoose.isObjectIdOrHexString(id)) {
      throw new AppError(ErrorDictionary.INVALID_DELIVERY_ID);
    }

    const delivery = await deliveriesRepository.findById(id);

    if (!delivery) {
      throw new AppError(ErrorDictionary.DELIVERY_NOT_FOUND);
    }

    await ordersRepository.update(delivery.order._id, {
      delivery: null
    });

    return deliveriesRepository.delete(id);
  }

  // Asociar un comprobante a una entrega.
  async addProof(id, file) {
    try {
      if (!file) {
        throw new AppError(ErrorDictionary.FILE_REQUIRED);
      }

      if (!mongoose.isObjectIdOrHexString(id)) {
        throw new AppError(ErrorDictionary.INVALID_DELIVERY_ID);
      }

      // Guardar la ruta relativa a uploads para garantizar portabilidad.
      const proof = {
        originalName: file.originalname,
        fileName: file.filename,
        path: getRelativeUploadPath(file.path),
        mimeType: file.mimetype,
        size: file.size,
        documentType: DOCUMENT_TYPES.DELIVERY_PROOF,
        uploadedAt: new Date()
      };

      // Agregar el comprobante mediante una actualización atómica.
      const updatedDelivery = await deliveriesRepository.addProof(
        id,
        proof
      );

      if (!updatedDelivery) {
        throw new AppError(ErrorDictionary.DELIVERY_NOT_FOUND);
      }

      logger.info(
        `Comprobante cargado correctamente - Entrega: ${id} - Archivo: ${file.filename}`
      );

      return updatedDelivery;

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

export default new DeliveriesService();