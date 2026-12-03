import mongoose from "mongoose";

import ordersRepository from "../repositories/orders.repository.js";
import usersRepository from "../repositories/users.repository.js";
import AppError from "../utils/errors.js";
import { ErrorDictionary } from "../utils/errorDictionary.js";
import logger from "../utils/logger.js";
import { validatePagination } from "../utils/pagination.js";

import {
  USER_ROLES,
  ORDER_STATUS,
  DELIVERY_PRIORITY
} from "../constants/index.js";

const ALLOWED_CREATE_FIELDS = Object.freeze([
  "customer",
  "items",
  "deliveryAddress",
  "declaredValue",
  "priority"
]);

const ALLOWED_UPDATE_FIELDS = Object.freeze([
  "status",
  "priority"
]);

const PROTECTED_FIELDS = Object.freeze([
  "customer",
  "items",
  "total",
  "shippingCost",
  "declaredValue",
  "delivery"
]);

class OrdersService {
  async findAll(query = {}) {
    const { page, limit } = validatePagination(query);

    const filter = {};

    // Validar filtro por estado.
    if (query.status !== undefined) {
      if (
        typeof query.status !== "string" ||
        !Object.values(ORDER_STATUS).includes(query.status)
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

    // Validar filtro por cliente.
    if (query.customer !== undefined) {
      if (
        typeof query.customer !== "string" ||
        !mongoose.isObjectIdOrHexString(query.customer)
      ) {
        throw new AppError(ErrorDictionary.VALIDATION_ERROR);
      }

      filter.customer = query.customer;
    }

    return ordersRepository.findAll(filter, {
      page,
      limit
    });
  }

  async findById(id) {
    const order = await ordersRepository.findById(id);

    if (!order) {
      throw new AppError(ErrorDictionary.ORDER_NOT_FOUND);
    }

    return order;
  }

  async create(orderData) {
    if (
      !orderData ||
      typeof orderData !== "object" ||
      Array.isArray(orderData)
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    // Rechazar campos no permitidos durante la creación.
    if (
      Object.keys(orderData).some(
        (field) => !ALLOWED_CREATE_FIELDS.includes(field)
      )
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    // Validar los items antes de consultar MongoDB.
    if (
      !Array.isArray(orderData.items) ||
      orderData.items.length === 0
    ) {
      throw new AppError(ErrorDictionary.ORDER_ITEMS_REQUIRED);
    }

    // Validar el identificador del cliente.
    if (
      typeof orderData.customer !== "string" ||
      !mongoose.isObjectIdOrHexString(orderData.customer)
    ) {
      throw new AppError(ErrorDictionary.INVALID_ID);
    }

    const customer = await usersRepository.findById(
      orderData.customer
    );

    if (!customer) {
      throw new AppError(ErrorDictionary.ORDER_CUSTOMER_NOT_FOUND);
    }

    if (customer.role !== USER_ROLES.CUSTOMER) {
      throw new AppError(ErrorDictionary.INVALID_CUSTOMER_ROLE);
    }

    // Validar los items antes de calcular el total.
    for (const item of orderData.items) {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item) ||
        typeof item.name !== "string" ||
        !item.name.trim() ||
        typeof item.quantity !== "number" ||
        !Number.isFinite(item.quantity) ||
        item.quantity < 1 ||
        typeof item.price !== "number" ||
        !Number.isFinite(item.price) ||
        item.price < 0
      ) {
        throw new AppError(ErrorDictionary.VALIDATION_ERROR);
      }
    }

    // Seleccionar únicamente los campos permitidos de cada item.
    const items = orderData.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price
    }));

    const itemsTotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const declaredValue = orderData.declaredValue ?? itemsTotal;

    const shippingCost = 10;

    if (!Number.isFinite(itemsTotal + shippingCost)) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    // Construir explícitamente los datos del pedido.
    const newOrder = await ordersRepository.create({
      customer: orderData.customer,
      items,
      deliveryAddress: orderData.deliveryAddress,
      declaredValue,
      shippingCost,
      total: itemsTotal + shippingCost,
      status: ORDER_STATUS.CREATED,
      priority: orderData.priority ?? DELIVERY_PRIORITY.NORMAL,
      delivery: null
    });

    logger.info(`Pedido creado correctamente con ID: ${newOrder._id}`);

    return newOrder;
  }

  async update(id, orderData) {
    if (
      !orderData ||
      typeof orderData !== "object" ||
      Array.isArray(orderData)
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    // Conservar el código de error específico para campos protegidos.
    const hasProtectedFields = PROTECTED_FIELDS.some(
      (field) => Object.hasOwn(orderData, field)
    );

    if (hasProtectedFields) {
      throw new AppError(ErrorDictionary.ORDER_PROTECTED_FIELDS);
    }

    // Rechazar operadores de MongoDB y campos no autorizados.
    if (
      Object.keys(orderData).some(
        (field) => !ALLOWED_UPDATE_FIELDS.includes(field)
      )
    ) {
      throw new AppError(ErrorDictionary.VALIDATION_ERROR);
    }

    const dataToUpdate = {};

    // Incorporar únicamente los campos autorizados.
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (Object.hasOwn(orderData, field)) {
        dataToUpdate[field] = orderData[field];
      }
    }

    const updatedOrder = await ordersRepository.update(
      id,
      dataToUpdate
    );

    if (!updatedOrder) {
      throw new AppError(ErrorDictionary.ORDER_NOT_FOUND);
    }

    return updatedOrder;
  }

  async delete(id) {
    const order = await ordersRepository.findById(id);

    if (!order) {
      throw new AppError(ErrorDictionary.ORDER_NOT_FOUND);
    }

    if (order.delivery) {
      throw new AppError(ErrorDictionary.ORDER_HAS_DELIVERY);
    }

    return ordersRepository.delete(id);
  }
}

export default new OrdersService();