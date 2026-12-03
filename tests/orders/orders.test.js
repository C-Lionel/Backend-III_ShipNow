
import { expect } from "chai";
import request from "supertest";
import mongoose from "mongoose";

import app from "../../src/app.js";
import User from "../../src/models/user.model.js";
import Order from "../../src/models/order.model.js";
import Delivery from "../../src/models/delivery.model.js";

import {
  USER_ROLES,
  ORDER_STATUS,
  DELIVERY_STATUS,
  DELIVERY_PRIORITY,
  DOCUMENT_TYPES
} from "../../src/constants/index.js";

describe("Orders API", () => {

  let customer;
  let createdOrders = [];

  // Creamos un cliente antes de cada test.
  beforeEach(async () => {
    customer = await User.create({
      firstName: "Cliente",
      lastName: "Testing",
      email: `orders.${new mongoose.Types.ObjectId()}@ejemplo.com`,
      password: "PasswordDePrueba",
      role: USER_ROLES.CUSTOMER
    });

    createdOrders = [];
  });

  // Eliminamos los datos de prueba después de cada test.
  afterEach(async () => {
    await Order.deleteMany({
      _id: { $in: createdOrders }
    });

    if (customer?._id) {
      await User.findByIdAndDelete(customer._id);
    }
  });

  // Datos válidos para crear pedidos.
  const buildOrder = (customerId) => ({
    customer: customerId,
    items: [
      {
        name: "Paquete mediano",
        quantity: 2,
        price: 100
      },
      {
        name: "Paquete pequeño",
        quantity: 1,
        price: 50
      }
    ],
    deliveryAddress: "San Martín 123, Venado Tuerto"
  });

  // Helper para crear pedidos y registrar sus IDs.
  const createOrder = async (data) => {
    const response = await request(app)
      .post("/api/orders")
      .send(data ?? buildOrder(customer._id));

    if (response.status === 201 && response.body.payload?._id) {
      createdOrders.push(response.body.payload._id);
    }

    return response;
  };

  // TEST 1
  it("debería obtener la lista de pedidos", async () => {
    const response = await request(app).get("/api/orders");

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload).to.be.an("array");
  });

  // TEST 2
  it("debería devolver 404 si el pedido no existe", async () => {
    const orderId = new mongoose.Types.ObjectId().toString();

    const response = await request(app)
      .get(`/api/orders/${orderId}`);

    expect(response.status).to.equal(404);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("ORDER_NOT_FOUND");
    expect(response.body.message).to.equal("Pedido no encontrado");
  });

  // TEST 3
  it("debería crear un pedido correctamente", async () => {
    const response = await createOrder();

    expect(response.status).to.equal(201);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload).to.be.an("object");
    expect(response.body.payload).to.have.property("_id");

    const savedOrder = await Order.findById(
      response.body.payload._id
    );

    expect(savedOrder).to.not.be.null;
    expect(savedOrder.items).to.have.lengthOf(2);
    expect(savedOrder.deliveryAddress).to.equal(
      "San Martín 123, Venado Tuerto"
    );
  });

  // TEST 4
  it("debería calcular correctamente el total del pedido", async () => {
    const response = await createOrder();

    expect(response.status).to.equal(201);

    // (2 * 100) + (1 * 50) = 250
    // Envío = 10
    // Total = 260
    expect(response.body.payload.declaredValue).to.equal(250);
    expect(response.body.payload.shippingCost).to.equal(10);
    expect(response.body.payload.total).to.equal(260);
  });

  // TEST 5
  it("debería asignar el estado y la prioridad por defecto", async () => {
    const response = await createOrder();

    expect(response.status).to.equal(201);
    expect(response.body.payload.status).to.equal(
      ORDER_STATUS.CREATED
    );
    expect(response.body.payload.priority).to.equal(
      DELIVERY_PRIORITY.NORMAL
    );
    expect(response.body.payload.delivery).to.be.null;
  });

  // TEST 6
  it("debería obtener un pedido existente por ID", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    const response = await request(app)
      .get(`/api/orders/${orderId}`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload._id).to.equal(orderId);

    // El repositorio utiliza populate("customer").
    expect(response.body.payload.customer).to.be.an("object");
    expect(response.body.payload.customer.email).to.equal(
      customer.email
    );
  });

  // TEST 7
  it("debería actualizar el estado de un pedido", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    const response = await request(app)
      .put(`/api/orders/${orderId}`)
      .send({
        status: ORDER_STATUS.ASSIGNED
      });

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload.status).to.equal(
      ORDER_STATUS.ASSIGNED
    );

    const updatedOrder = await Order.findById(orderId);

    expect(updatedOrder.status).to.equal(
      ORDER_STATUS.ASSIGNED
    );
  });

  // TEST 8
  it("debería eliminar un pedido correctamente", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    const response = await request(app)
      .delete(`/api/orders/${orderId}`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload._id).to.equal(orderId);

    const deletedOrder = await Order.findById(orderId);

    expect(deletedOrder).to.be.null;
  });

  // TEST 9
  it("debería rechazar un pedido sin items", async () => {
    const orderData = buildOrder(customer._id);
    orderData.items = [];

    const response = await createOrder(orderData);

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("ORDER_ITEMS_REQUIRED");
    expect(response.body.message).to.equal(
      "El pedido debe tener al menos un item"
    );
  });

  // TEST 10
  it("debería rechazar un pedido con cliente inexistente", async () => {
    const fakeCustomerId = new mongoose.Types.ObjectId();

    const response = await createOrder(
      buildOrder(fakeCustomerId)
    );

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal(
      "ORDER_CUSTOMER_NOT_FOUND"
    );
    expect(response.body.message).to.equal(
      "El cliente especificado no existe"
    );
  });

  // TEST 11
  it("debería rechazar un pedido con un usuario que no sea customer", async () => {
    const originalRole = customer.role;

    try {
      customer.role = USER_ROLES.DRIVER;
      await customer.save();

      const response = await createOrder();

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal(
        "INVALID_CUSTOMER_ROLE"
      );

    } finally {
      customer.role = originalRole;
      await customer.save();
    }
  });

  // TEST 12
  it("debería impedir modificar campos protegidos del pedido", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    const response = await request(app)
      .put(`/api/orders/${orderId}`)
      .send({
        total: 9999
      });

    expect(response.status).to.equal(403);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal(
      "ORDER_PROTECTED_FIELDS"
    );

    const savedOrder = await Order.findById(orderId);

    expect(savedOrder.total).to.equal(260);
  });

  // TEST 13
  it("debería devolver 404 al actualizar un pedido inexistente", async () => {
    const orderId = new mongoose.Types.ObjectId().toString();

    const response = await request(app)
      .put(`/api/orders/${orderId}`)
      .send({
        status: ORDER_STATUS.ASSIGNED
      });

    expect(response.status).to.equal(404);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("ORDER_NOT_FOUND");
  });

  // TEST 14
  it("debería devolver 404 al eliminar un pedido inexistente", async () => {
    const orderId = new mongoose.Types.ObjectId().toString();

    const response = await request(app)
      .delete(`/api/orders/${orderId}`);

    expect(response.status).to.equal(404);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("ORDER_NOT_FOUND");
  });

  // TEST 15
  it("debería utilizar los valores predeterminados de paginación", async () => {
    const response = await request(app)
      .get("/api/orders");

    const total = await Order.countDocuments();

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload).to.be.an("array");
    expect(response.body.payload.length).to.be.at.most(10);

    expect(response.body.pagination).to.deep.equal({
      total,
      page: 1,
      limit: 10,
      totalPages: Math.ceil(total / 10)
    });
  });

  // TEST 16
  it("debería paginar pedidos correctamente", async () => {
    // Creamos cinco pedidos utilizando el helper existente.
    for (let index = 0; index < 5; index++) {
      const response = await createOrder();

      expect(response.status).to.equal(201);
    }

    const total = await Order.countDocuments();

    const firstPage = await request(app)
      .get("/api/orders?page=1&limit=2");

    const secondPage = await request(app)
      .get("/api/orders?page=2&limit=2");

    expect(firstPage.status).to.equal(200);
    expect(secondPage.status).to.equal(200);

    expect(firstPage.body.payload).to.have.lengthOf(2);
    expect(secondPage.body.payload).to.have.lengthOf(2);

    expect(firstPage.body.pagination).to.deep.equal({
      total,
      page: 1,
      limit: 2,
      totalPages: Math.ceil(total / 2)
    });

    expect(secondPage.body.pagination).to.deep.equal({
      total,
      page: 2,
      limit: 2,
      totalPages: Math.ceil(total / 2)
    });

    // Verificamos que no se repitan pedidos entre páginas.
    const firstPageIds = firstPage.body.payload.map(
      order => order._id
    );

    const secondPageIds = secondPage.body.payload.map(
      order => order._id
    );

    secondPageIds.forEach(id => {
      expect(firstPageIds).to.not.include(id);
    });

    // Verificamos que se conserve la relación con el cliente.
    secondPage.body.payload.forEach(order => {
      expect(order.customer).to.be.an("object");
      expect(order.customer).to.have.property("email");
      expect(order.customer).to.not.have.property("password");
    });
  });

  // TEST 17
  it("debería aceptar el límite máximo de 100 pedidos", async () => {
    const response = await request(app)
      .get("/api/orders?limit=100");

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.pagination.limit).to.equal(100);
    expect(response.body.payload.length).to.be.at.most(100);
  });

  // TEST 18
  it("debería rechazar un límite superior al máximo permitido", async () => {
    const response = await request(app)
      .get("/api/orders?limit=101");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");
  });

  // TEST 19
  it("debería rechazar números de página inválidos", async () => {
    const invalidPages = ["0", "-1", "1.5", "hola"];

    for (const page of invalidPages) {
      const response = await request(app)
        .get(`/api/orders?page=${page}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 20
  it("debería rechazar límites inválidos", async () => {
    const invalidLimits = ["0", "-5", "2.5", "hola"];

    for (const limit of invalidLimits) {
      const response = await request(app)
        .get(`/api/orders?limit=${limit}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 21
  it("debería devolver un array vacío si la página no tiene resultados", async () => {
    const total = await Order.countDocuments();
    const limit = 10;
    const totalPages = Math.ceil(total / limit);
    const page = totalPages + 1;

    const response = await request(app)
      .get(`/api/orders?page=${page}&limit=${limit}`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload).to.be.an("array").that.is.empty;

    expect(response.body.pagination).to.deep.equal({
      total,
      page,
      limit,
      totalPages
    });
  });

  // TEST 22
  it("debería rechazar parámetros de paginación repetidos", async () => {
    const response = await request(app)
      .get("/api/orders?page=1&page=2");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");
  });

    // Tests de filtrado de pedidos

  // TEST 23
  it("debería filtrar pedidos por estado correctamente", async () => {
    const firstOrder = await createOrder();
    const secondOrder = await createOrder();

    expect(firstOrder.status).to.equal(201);
    expect(secondOrder.status).to.equal(201);

    const updateResponse = await request(app)
      .put(`/api/orders/${secondOrder.body.payload._id}`)
      .send({
        status: ORDER_STATUS.ASSIGNED
      });

    expect(updateResponse.status).to.equal(200);

    const status = ORDER_STATUS.CREATED;

    const total = await Order.countDocuments({ status });

    const response = await request(app)
      .get(`/api/orders?status=${status}`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    expect(response.body.payload).to.have.lengthOf(
      Math.min(total, 10)
    );

    response.body.payload.forEach(order => {
      expect(order.status).to.equal(status);
    });

    expect(response.body.pagination).to.deep.equal({
      total,
      page: 1,
      limit: 10,
      totalPages: Math.ceil(total / 10)
    });
  });

  // TEST 24
  it("debería filtrar pedidos por prioridad correctamente", async () => {
    const priorities = [
      DELIVERY_PRIORITY.HIGH,
      DELIVERY_PRIORITY.HIGH,
      DELIVERY_PRIORITY.NORMAL,
      DELIVERY_PRIORITY.LOW
    ];

    for (const priority of priorities) {
      const response = await createOrder({
        ...buildOrder(customer._id),
        priority
      });

      expect(response.status).to.equal(201);
    }

    const priority = DELIVERY_PRIORITY.HIGH;

    const total = await Order.countDocuments({ priority });

    const response = await request(app)
      .get(`/api/orders?priority=${priority}`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    expect(response.body.payload).to.have.lengthOf(
      Math.min(total, 10)
    );

    response.body.payload.forEach(order => {
      expect(order.priority).to.equal(priority);
    });

    expect(response.body.pagination).to.deep.equal({
      total,
      page: 1,
      limit: 10,
      totalPages: Math.ceil(total / 10)
    });
  });

  // TEST 25
  it("debería filtrar pedidos por cliente correctamente", async () => {
    const secondCustomer = await User.create({
      firstName: "Segundo",
      lastName: "Cliente",
      email: `filter.${new mongoose.Types.ObjectId()}@ejemplo.com`,
      password: "PasswordDePrueba",
      role: USER_ROLES.CUSTOMER
    });

    try {
      const firstOrder = await createOrder();
      const secondOrder = await createOrder();

      const thirdOrder = await createOrder(
        buildOrder(secondCustomer._id)
      );

      expect(firstOrder.status).to.equal(201);
      expect(secondOrder.status).to.equal(201);
      expect(thirdOrder.status).to.equal(201);

      const response = await request(app)
        .get(`/api/orders?customer=${customer._id}`);

      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload).to.have.lengthOf(2);

      response.body.payload.forEach(order => {
        expect(order.customer._id).to.equal(
          customer._id.toString()
        );

        expect(order.customer).to.not.have.property("password");
      });

      expect(response.body.pagination).to.deep.equal({
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1
      });

    } finally {
      await Order.deleteMany({
        customer: secondCustomer._id
      });

      await User.findByIdAndDelete(secondCustomer._id);
    }
  });

  // TEST 26
  it("debería combinar los filtros de pedidos con la paginación", async () => {
    const status = ORDER_STATUS.CREATED;
    const priority = DELIVERY_PRIORITY.HIGH;

    // Creamos cinco pedidos que coinciden con los filtros.
    for (let index = 0; index < 5; index++) {
      const response = await createOrder({
        ...buildOrder(customer._id),
        priority
      });

      expect(response.status).to.equal(201);
    }

    // Creamos un pedido con una prioridad diferente.
    const normalOrder = await createOrder({
      ...buildOrder(customer._id),
      priority: DELIVERY_PRIORITY.NORMAL
    });

    expect(normalOrder.status).to.equal(201);

    // Creamos un pedido con un estado diferente.
    const assignedOrder = await createOrder({
      ...buildOrder(customer._id),
      priority
    });

    expect(assignedOrder.status).to.equal(201);

    const updateResponse = await request(app)
      .put(`/api/orders/${assignedOrder.body.payload._id}`)
      .send({
        status: ORDER_STATUS.ASSIGNED
      });

    expect(updateResponse.status).to.equal(200);

    // Creamos otro cliente con un pedido que coincide
    // en estado y prioridad, pero no en cliente.
    const secondCustomer = await User.create({
      firstName: "Otro",
      lastName: "Cliente",
      email: `combined.${new mongoose.Types.ObjectId()}@ejemplo.com`,
      password: "PasswordDePrueba",
      role: USER_ROLES.CUSTOMER
    });

    try {
      const otherOrder = await createOrder({
        ...buildOrder(secondCustomer._id),
        priority
      });

      expect(otherOrder.status).to.equal(201);

      const query =
        `status=${status}&priority=${priority}&customer=${customer._id}`;

      const firstPage = await request(app)
        .get(`/api/orders?${query}&page=1&limit=2`);

      const secondPage = await request(app)
        .get(`/api/orders?${query}&page=2&limit=2`);

      expect(firstPage.status).to.equal(200);
      expect(secondPage.status).to.equal(200);

      expect(firstPage.body.payload).to.have.lengthOf(2);
      expect(secondPage.body.payload).to.have.lengthOf(2);

      const firstPageIds = firstPage.body.payload.map(
        order => order._id
      );

      firstPage.body.payload.forEach(order => {
        expect(order.status).to.equal(status);
        expect(order.priority).to.equal(priority);
        expect(order.customer._id).to.equal(
          customer._id.toString()
        );
        expect(order.customer).to.not.have.property("password");
      });

      secondPage.body.payload.forEach(order => {
        expect(order.status).to.equal(status);
        expect(order.priority).to.equal(priority);
        expect(order.customer._id).to.equal(
          customer._id.toString()
        );
        expect(order.customer).to.not.have.property("password");
        expect(firstPageIds).to.not.include(order._id);
      });

      expect(firstPage.body.pagination).to.deep.equal({
        total: 5,
        page: 1,
        limit: 2,
        totalPages: 3
      });

      expect(secondPage.body.pagination).to.deep.equal({
        total: 5,
        page: 2,
        limit: 2,
        totalPages: 3
      });

    } finally {
      await Order.deleteMany({
        customer: secondCustomer._id
      });

      await User.findByIdAndDelete(secondCustomer._id);
    }
  });

  // TEST 27
  it("debería rechazar estados de pedidos inválidos", async () => {
    const invalidStatuses = [
      "hola",
      "123",
      "CREATED",
      ""
    ];

    for (const status of invalidStatuses) {
      const response = await request(app)
        .get(`/api/orders?status=${status}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 28
  it("debería rechazar prioridades inválidas", async () => {
    const invalidPriorities = [
      "urgente",
      "123",
      "HIGH",
      ""
    ];

    for (const priority of invalidPriorities) {
      const response = await request(app)
        .get(`/api/orders?priority=${priority}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 29
  it("debería rechazar IDs de clientes inválidos", async () => {
    const invalidCustomers = [
      "123",
      "hola",
      "abcdefghijkl",
      "zzzzzzzzzzzzzzzzzzzzzzzz",
      ""
    ];

    for (const customerId of invalidCustomers) {
      const response = await request(app)
        .get(`/api/orders?customer=${customerId}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 30
  it("debería rechazar filtros de pedidos repetidos", async () => {
    const invalidQueries = [
      `status=${ORDER_STATUS.CREATED}&status=${ORDER_STATUS.ASSIGNED}`,
      `priority=${DELIVERY_PRIORITY.HIGH}&priority=${DELIVERY_PRIORITY.LOW}`,
      `customer=${customer._id}&customer=${new mongoose.Types.ObjectId()}`
    ];

    for (const query of invalidQueries) {
      const response = await request(app)
        .get(`/api/orders?${query}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 31
  it("debería rechazar operadores NoSQL en los filtros de pedidos", async () => {
    const invalidQueries = [
      "status%5B%24ne%5D=created",
      "priority%5B%24ne%5D=high",
      `customer%5B%24ne%5D=${customer._id}`
    ];

    for (const query of invalidQueries) {
      const response = await request(app)
        .get(`/api/orders?${query}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 32
  it("debería devolver un array vacío si el filtro no tiene resultados", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const fakeCustomerId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .get(`/api/orders?customer=${fakeCustomerId}`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload).to.be.an("array").that.is.empty;

    expect(response.body.pagination).to.deep.equal({
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0
    });
  });

    // Tests de optimización de consultas

  // TEST 33
  it("debería excluir campos innecesarios del listado de pedidos", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    try {
      customer.documents.push({
        originalName: "documento.png",
        fileName: "documento-prueba.png",
        mimeType: "image/png",
        documentType: DOCUMENT_TYPES.USER_DOCUMENT,
        size: 100,
        path: "user-documents/documento-prueba.png"
      });

      await customer.save();

      const delivery = await Delivery.create({
        order: orderId,
        status: DELIVERY_STATUS.PENDING,
        proofs: [
          {
            originalName: "comprobante.png",
            fileName: "comprobante-prueba.png",
            mimeType: "image/png",
            documentType: DOCUMENT_TYPES.DELIVERY_PROOF,
            size: 100,
            path: "delivery-proofs/comprobante-prueba.png"
          }
        ]
      });

      await Order.findByIdAndUpdate(orderId, {
        delivery: delivery._id
      });

      // Comprobamos que los campos existan en MongoDB.
      const savedOrder = await Order.findById(orderId);
      const savedDelivery = await Delivery.findById(delivery._id);
      const savedCustomer = await User.findById(customer._id);

      expect(savedOrder.__v).to.be.a("number");
      expect(savedDelivery.__v).to.be.a("number");
      expect(savedDelivery.proofs).to.have.lengthOf(1);
      expect(savedCustomer.documents).to.have.lengthOf(1);
      expect(savedCustomer.password).to.be.a("string");

      const response = await request(app)
        .get(`/api/orders?customer=${customer._id}`);

      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload).to.have.lengthOf(1);

      const listedOrder = response.body.payload[0];

      expect(listedOrder._id).to.equal(orderId);
      expect(listedOrder).to.not.have.property("__v");

      // Verificamos la información del cliente.
      expect(listedOrder.customer).to.be.an("object");
      expect(listedOrder.customer.email).to.equal(customer.email);

      expect(listedOrder.customer).to.not.have.property("password");
      expect(listedOrder.customer).to.not.have.property("documents");
      expect(listedOrder.customer).to.not.have.property("__v");

      // Verificamos la información de la entrega.
      expect(listedOrder.delivery).to.be.an("object");

      expect(listedOrder.delivery._id).to.equal(
        delivery._id.toString()
      );

      expect(listedOrder.delivery).to.not.have.property("proofs");
      expect(listedOrder.delivery).to.not.have.property("__v");

      // Verificamos que se conserve la información del pedido.
      expect(listedOrder.items).to.have.lengthOf(2);
      expect(listedOrder.total).to.equal(260);
      expect(listedOrder.status).to.equal(ORDER_STATUS.CREATED);

    } finally {
      await Delivery.deleteMany({
        order: orderId
      });
    }
  });


  // TEST 34
  it("debería conservar los comprobantes en la consulta individual de un pedido", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    try {
      const delivery = await Delivery.create({
        order: orderId,
        status: DELIVERY_STATUS.PENDING,
        proofs: [
          {
            originalName: "comprobante.png",
            fileName: "comprobante-detalle.png",
            mimeType: "image/png",
            documentType: DOCUMENT_TYPES.DELIVERY_PROOF,
            size: 100,
            path: "delivery-proofs/comprobante-detalle.png"
          }
        ]
      });

      await Order.findByIdAndUpdate(orderId, {
        delivery: delivery._id
      });

      const response = await request(app)
        .get(`/api/orders/${orderId}`);

      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");

      const returnedOrder = response.body.payload;

      expect(returnedOrder._id).to.equal(orderId);

      expect(returnedOrder.customer).to.be.an("object");
      expect(returnedOrder.customer).to.not.have.property("password");

      expect(returnedOrder.delivery).to.be.an("object");

      expect(returnedOrder.delivery._id).to.equal(
        delivery._id.toString()
      );

      // Verificamos que el detalle conserve los comprobantes.
      expect(returnedOrder.delivery.proofs).to.be.an("array");
      expect(returnedOrder.delivery.proofs).to.have.lengthOf(1);

      const proof = returnedOrder.delivery.proofs[0];

      expect(proof.originalName).to.equal("comprobante.png");
      expect(proof.fileName).to.equal("comprobante-detalle.png");
      expect(proof.mimeType).to.equal("image/png");
      expect(proof.size).to.equal(100);

      expect(proof.documentType).to.equal(
        DOCUMENT_TYPES.DELIVERY_PROOF
      );

      expect(proof.path).to.equal(
        "delivery-proofs/comprobante-detalle.png"
      );

    } finally {
      await Delivery.deleteMany({
        order: orderId
      });
    }
  });


  // TEST 35
  it("debería ordenar los pedidos ascendentemente por ID", async () => {
    // Creamos cinco pedidos correspondientes al cliente de prueba.
    for (let index = 0; index < 5; index++) {
      const response = await createOrder();

      expect(response.status).to.equal(201);
    }

    // Obtenemos el orden esperado directamente desde MongoDB.
    const expectedOrders = await Order.find({
      customer: customer._id
    })
      .sort({ _id: 1 })
      .select("_id")
      .lean();

    const response = await request(app)
      .get(`/api/orders?customer=${customer._id}&page=1&limit=5`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload).to.have.lengthOf(5);

    const returnedIds = response.body.payload.map(
      order => order._id
    );

    const expectedIds = expectedOrders.map(
      order => order._id.toString()
    );

    expect(returnedIds).to.deep.equal(expectedIds);

    // Comprobamos el orden ascendente de los IDs.
    expect(returnedIds).to.deep.equal(
      [...returnedIds].sort()
    );
  });

    // Tests de regresión de seguridad.

  // TEST 36
  it("debería rechazar campos desconocidos al crear un pedido", async () => {
    const response = await createOrder({
      ...buildOrder(customer._id),
      unexpectedField: "valor no permitido"
    });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const total = await Order.countDocuments({
      customer: customer._id
    });

    expect(total).to.equal(0);
  });

  // TEST 37
  it("debería impedir manipular importes calculados al crear un pedido", async () => {
    const invalidFields = [
      { total: 1 },
      { shippingCost: 0 }
    ];

    for (const fields of invalidFields) {
      const response = await createOrder({
        ...buildOrder(customer._id),
        ...fields
      });

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }

    const total = await Order.countDocuments({
      customer: customer._id
    });

    expect(total).to.equal(0);
  });

  // TEST 38
  it("debería impedir establecer campos internos al crear un pedido", async () => {
    const invalidFields = [
      { status: ORDER_STATUS.ASSIGNED },
      { delivery: new mongoose.Types.ObjectId().toString() }
    ];

    for (const fields of invalidFields) {
      const response = await createOrder({
        ...buildOrder(customer._id),
        ...fields
      });

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }

    const total = await Order.countDocuments({
      customer: customer._id
    });

    expect(total).to.equal(0);
  });

  // TEST 39
  it("debería rechazar identificadores de clientes inválidos al crear un pedido", async () => {
    const invalidCustomers = [
      "123",
      "hola",
      null,
      123,
      { $ne: null },
      [customer._id.toString()]
    ];

    for (const customerId of invalidCustomers) {
      const response = await createOrder(
        buildOrder(customerId)
      );

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("INVALID_ID");
    }

    const total = await Order.countDocuments({
      customer: customer._id
    });

    expect(total).to.equal(0);
  });

  // TEST 40
  it("debería rechazar items inválidos antes de calcular el total", async () => {
    const invalidItems = [
      null,
      [],
      {},
      { name: "", quantity: 1, price: 100 },
      { name: "Paquete", quantity: 0, price: 100 },
      { name: "Paquete", quantity: -1, price: 100 },
      { name: "Paquete", quantity: "2", price: 100 },
      { name: "Paquete", quantity: 1, price: -100 },
      { name: "Paquete", quantity: 1, price: "100" },
      { name: "Paquete", quantity: true, price: 100 }
    ];

    for (const item of invalidItems) {
      const response = await createOrder({
        ...buildOrder(customer._id),
        items: [item]
      });

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }

    const total = await Order.countDocuments({
      customer: customer._id
    });

    expect(total).to.equal(0);
  });

  // TEST 41
  it("debería impedir modificar campos protegidos mediante el operador $set", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    const response = await request(app)
      .put(`/api/orders/${orderId}`)
      .send({
        $set: {
          total: 1,
          shippingCost: 0,
          declaredValue: 1
        }
      });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const savedOrder = await Order.findById(orderId);

    expect(savedOrder.total).to.equal(260);
    expect(savedOrder.shippingCost).to.equal(10);
    expect(savedOrder.declaredValue).to.equal(250);
  });

  // TEST 42
  it("debería impedir agregar items mediante el operador $push", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    const response = await request(app)
      .put(`/api/orders/${orderId}`)
      .send({
        $push: {
          items: {
            name: "Paquete no autorizado",
            quantity: 1,
            price: 100
          }
        }
      });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const savedOrder = await Order.findById(orderId);

    expect(savedOrder.items).to.have.lengthOf(2);
    expect(savedOrder.total).to.equal(260);
  });

  // TEST 43
  it("debería impedir modificar el total mediante el operador $inc", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    const response = await request(app)
      .put(`/api/orders/${orderId}`)
      .send({
        $inc: {
          total: -250
        }
      });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const savedOrder = await Order.findById(orderId);

    expect(savedOrder.total).to.equal(260);
  });

  // TEST 44
  it("debería rechazar campos desconocidos al actualizar un pedido", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    const response = await request(app)
      .put(`/api/orders/${orderId}`)
      .send({
        status: ORDER_STATUS.ASSIGNED,
        unexpectedField: "valor no permitido"
      });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const savedOrder = await Order.findById(orderId);

    expect(savedOrder.status).to.equal(ORDER_STATUS.CREATED);
  });

  // TEST 45
  it("debería permitir actualizar la prioridad de un pedido", async () => {
    const createResponse = await createOrder();

    expect(createResponse.status).to.equal(201);

    const orderId = createResponse.body.payload._id;

    const response = await request(app)
      .put(`/api/orders/${orderId}`)
      .send({
        priority: DELIVERY_PRIORITY.HIGH
      });

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload.priority).to.equal(
      DELIVERY_PRIORITY.HIGH
    );

    const savedOrder = await Order.findById(orderId);

    expect(savedOrder.priority).to.equal(
      DELIVERY_PRIORITY.HIGH
    );

    // Verificamos que los demás campos permanezcan intactos.
    expect(savedOrder.status).to.equal(ORDER_STATUS.CREATED);
    expect(savedOrder.total).to.equal(260);
    expect(savedOrder.shippingCost).to.equal(10);
    expect(savedOrder.declaredValue).to.equal(250);
    expect(savedOrder.items).to.have.lengthOf(2);
  });

});
