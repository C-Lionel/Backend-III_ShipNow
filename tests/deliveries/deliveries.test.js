
import { expect } from "chai";
import request from "supertest";
import mongoose from "mongoose";

import app from "../../src/app.js";

import User from "../../src/models/user.model.js";
import Order from "../../src/models/order.model.js";
import Delivery from "../../src/models/delivery.model.js";

import {
  USER_ROLES,
  DELIVERY_STATUS,
  DELIVERY_PRIORITY,
  DOCUMENT_TYPES
} from "../../src/constants/index.js";

describe("Deliveries API", () => {

  let customer;
  let driver;
  let order;

  let createdDeliveries = [];

  // Creamos los datos necesarios antes de cada test.
  beforeEach(async () => {
    const uniqueId = new mongoose.Types.ObjectId().toString();

    customer = await User.create({
      firstName: "Cliente",
      lastName: "Testing",
      email: `delivery.customer.${uniqueId}@ejemplo.com`,
      password: "PasswordDePrueba",
      role: USER_ROLES.CUSTOMER
    });

    driver = await User.create({
      firstName: "Repartidor",
      lastName: "Testing",
      email: `delivery.driver.${uniqueId}@ejemplo.com`,
      password: "PasswordDePrueba",
      role: USER_ROLES.DRIVER
    });

    order = await Order.create({
      customer: customer._id,
      items: [
        {
          name: "Paquete mediano",
          quantity: 2,
          price: 100
        }
      ],
      deliveryAddress: "San Martín 123, Venado Tuerto",
      total: 210,
      shippingCost: 10,
      declaredValue: 200
    });

    createdDeliveries = [];
  });

  // Limpiamos los registros creados por cada test.
  afterEach(async () => {
    await Delivery.deleteMany({
      _id: { $in: createdDeliveries }
    });

    if (order?._id) {
      await Order.findByIdAndDelete(order._id);
    }

    await User.deleteMany({
      _id: {
        $in: [customer?._id, driver?._id].filter(Boolean)
      }
    });
  });

  // Helper para crear entregas mediante la API.
  const createDelivery = async (data) => {
    const response = await request(app)
      .post("/api/deliveries")
      .send(data ?? { order: order._id });

    if (
      response.status === 201 &&
      response.body.payload?._id
    ) {
      createdDeliveries.push(response.body.payload._id);
    }

    return response;
  };

  // TEST 1
  it("debería obtener la lista de entregas", async () => {
    const response = await request(app)
      .get("/api/deliveries");

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload).to.be.an("array");
  });

  // TEST 2
  it("debería crear una entrega sin repartidor", async () => {
    const response = await createDelivery();

    expect(response.status).to.equal(201);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload).to.have.property("_id");

    expect(response.body.payload.driver).to.be.null;
    expect(response.body.payload.status).to.equal(
      DELIVERY_STATUS.PENDING
    );

    const savedDelivery = await Delivery.findById(
      response.body.payload._id
    );

    expect(savedDelivery).to.not.be.null;
  });

  // TEST 3
  it("debería crear una entrega con repartidor", async () => {
    const response = await createDelivery({
      order: order._id,
      driver: driver._id
    });

    expect(response.status).to.equal(201);
    expect(response.body.payload.status).to.equal(
      DELIVERY_STATUS.ASSIGNED
    );

    expect(response.body.payload.driver).to.equal(
      driver._id.toString()
    );

    expect(response.body.payload.assignedAt).to.not.be.null;
  });

  // TEST 4
  it("debería asignar prioridad normal por defecto", async () => {
    const response = await createDelivery();

    expect(response.status).to.equal(201);
    expect(response.body.payload.priority).to.equal(
      DELIVERY_PRIORITY.NORMAL
    );

    expect(response.body.payload.deliveredAt).to.be.null;
    expect(response.body.payload.assignedAt).to.be.null;
  });

  // TEST 5
  it("debería permitir indicar una prioridad alta", async () => {
    const response = await createDelivery({
      order: order._id,
      priority: DELIVERY_PRIORITY.HIGH
    });

    expect(response.status).to.equal(201);
    expect(response.body.payload.priority).to.equal(
      DELIVERY_PRIORITY.HIGH
    );
  });

  // TEST 6
  it("debería relacionar la entrega con el pedido", async () => {
    const response = await createDelivery();

    expect(response.status).to.equal(201);

    const savedOrder = await Order.findById(order._id);

    expect(savedOrder.delivery.toString()).to.equal(
      response.body.payload._id
    );
  });

  // TEST 7
  it("debería obtener una entrega existente por ID", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .get(`/api/deliveries/${deliveryId}`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload._id).to.equal(deliveryId);

    // El repositorio utiliza populate("order").
    expect(response.body.payload.order).to.be.an("object");
    expect(response.body.payload.order._id).to.equal(
      order._id.toString()
    );
  });

  // TEST 8
  it("debería actualizar el estado de una entrega", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .put(`/api/deliveries/${deliveryId}`)
      .send({
        status: DELIVERY_STATUS.IN_TRANSIT
      });

    expect(response.status).to.equal(200);
    expect(response.body.payload.status).to.equal(
      DELIVERY_STATUS.IN_TRANSIT
    );

    const updatedDelivery = await Delivery.findById(deliveryId);

    expect(updatedDelivery.status).to.equal(
      DELIVERY_STATUS.IN_TRANSIT
    );
  });

  // TEST 9
  it("debería asignar un repartidor a una entrega existente", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .put(`/api/deliveries/${deliveryId}`)
      .send({
        driver: driver._id
      });

    expect(response.status).to.equal(200);
    expect(response.body.payload.driver.toString()).to.equal(
      driver._id.toString()
    );

    const updatedDelivery = await Delivery.findById(deliveryId);

    expect(updatedDelivery.driver.toString()).to.equal(
      driver._id.toString()
    );
  });

  // TEST 10
  it("debería eliminar una entrega y desvincular el pedido", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .delete(`/api/deliveries/${deliveryId}`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    const deletedDelivery = await Delivery.findById(deliveryId);

    expect(deletedDelivery).to.be.null;

    const updatedOrder = await Order.findById(order._id);

    expect(updatedOrder.delivery).to.be.null;
  });

  // TEST 11
  it("debería rechazar una entrega con ID de pedido inválido", async () => {
    const response = await createDelivery({
      order: "id-invalido"
    });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("INVALID_ORDER_ID");
  });

  // TEST 12
  it("debería rechazar una entrega con pedido inexistente", async () => {
    const fakeOrderId = new mongoose.Types.ObjectId();

    const response = await createDelivery({
      order: fakeOrderId
    });

    expect(response.status).to.equal(404);
    expect(response.body.code).to.equal("ORDER_NOT_FOUND");
  });

  // TEST 13
  it("debería impedir crear dos entregas para el mismo pedido", async () => {
    const firstResponse = await createDelivery();

    expect(firstResponse.status).to.equal(201);

    const secondResponse = await createDelivery();

    expect(secondResponse.status).to.equal(409);
    expect(secondResponse.body.code).to.equal(
      "DELIVERY_ALREADY_EXISTS"
    );
  });

  // TEST 14
  it("debería rechazar un usuario que no sea repartidor", async () => {
    const response = await createDelivery({
      order: order._id,
      driver: customer._id
    });

    expect(response.status).to.equal(400);
    expect(response.body.code).to.equal("INVALID_DRIVER");
  });

  // TEST 15
  it("debería impedir cambiar el pedido asociado a una entrega", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .put(`/api/deliveries/${deliveryId}`)
      .send({
        order: new mongoose.Types.ObjectId()
      });

    expect(response.status).to.equal(400);
    expect(response.body.code).to.equal(
      "DELIVERY_ORDER_CHANGE_FORBIDDEN"
    );

    const savedDelivery = await Delivery.findById(deliveryId);

    expect(savedDelivery.order.toString()).to.equal(
      order._id.toString()
    );
  });

  // TEST 16
  it("debería devolver 404 para una entrega inexistente", async () => {
    const fakeDeliveryId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .get(`/api/deliveries/${fakeDeliveryId}`);

    expect(response.status).to.equal(404);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal(
      "DELIVERY_NOT_FOUND"
    );
  });

  // TEST 17
  it("debería utilizar los valores predeterminados de paginación", async () => {
    const response = await request(app)
      .get("/api/deliveries");

    const total = await Delivery.countDocuments();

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

  // TEST 18
  it("debería paginar entregas correctamente", async () => {
    const extraOrderIds = [];

    try {
      // Creamos cinco pedidos diferentes con sus respectivas entregas.
      for (let index = 0; index < 5; index++) {
        const extraOrder = await Order.create({
          customer: customer._id,
          items: [
            {
              name: "Paquete de prueba",
              quantity: 2,
              price: 100
            }
          ],
          deliveryAddress: `Dirección de prueba ${index + 1}`,
          total: 210,
          shippingCost: 10,
          declaredValue: 200
        });

        extraOrderIds.push(extraOrder._id);

        const response = await createDelivery({
          order: extraOrder._id,
          driver: driver._id
        });

        expect(response.status).to.equal(201);
      }

      const total = await Delivery.countDocuments();

      const firstPage = await request(app)
        .get("/api/deliveries?page=1&limit=2");

      const secondPage = await request(app)
        .get("/api/deliveries?page=2&limit=2");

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

      // Verificamos que no se repitan entregas entre páginas.
      const firstPageIds = firstPage.body.payload.map(
        delivery => delivery._id
      );

      const secondPageIds = secondPage.body.payload.map(
        delivery => delivery._id
      );

      secondPageIds.forEach(id => {
        expect(firstPageIds).to.not.include(id);
      });

      // Verificamos que se conserven las relaciones.
      const paginatedDeliveries = [
        ...firstPage.body.payload,
        ...secondPage.body.payload
      ];

      paginatedDeliveries.forEach(delivery => {
        expect(delivery.order).to.be.an("object");
        expect(delivery.order).to.have.property("_id");

        expect(delivery.driver).to.be.an("object");
        expect(delivery.driver).to.have.property("email");
        expect(delivery.driver.role).to.equal(USER_ROLES.DRIVER);
        expect(delivery.driver).to.not.have.property("password");
      });

    } finally {
      // Eliminamos las entregas y los pedidos adicionales.
      await Delivery.deleteMany({
        order: { $in: extraOrderIds }
      });

      await Order.deleteMany({
        _id: { $in: extraOrderIds }
      });
    }
  });

  // TEST 19
  it("debería aceptar el límite máximo de 100 entregas", async () => {
    const response = await request(app)
      .get("/api/deliveries?limit=100");

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.pagination.limit).to.equal(100);
    expect(response.body.payload.length).to.be.at.most(100);
  });

  // TEST 20
  it("debería rechazar un límite superior al máximo permitido", async () => {
    const response = await request(app)
      .get("/api/deliveries?limit=101");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");
  });

  // TEST 21
  it("debería rechazar números de página inválidos", async () => {
    const invalidPages = ["0", "-1", "1.5", "hola"];

    for (const page of invalidPages) {
      const response = await request(app)
        .get(`/api/deliveries?page=${page}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 22
  it("debería rechazar límites inválidos", async () => {
    const invalidLimits = ["0", "-5", "2.5", "hola"];

    for (const limit of invalidLimits) {
      const response = await request(app)
        .get(`/api/deliveries?limit=${limit}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 23
  it("debería devolver un array vacío si la página no tiene resultados", async () => {
    const total = await Delivery.countDocuments();
    const limit = 10;
    const totalPages = Math.ceil(total / limit);
    const page = totalPages + 1;

    const response = await request(app)
      .get(`/api/deliveries?page=${page}&limit=${limit}`);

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

  // TEST 24
  it("debería rechazar parámetros de paginación repetidos", async () => {
    const response = await request(app)
      .get("/api/deliveries?page=1&page=2");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");
  });

    // Tests de filtrado de entregas

  // Helper para crear entregas con pedidos adicionales
  // y garantizar la limpieza de los registros de prueba.
  const withExtraDeliveries = async (fixtures, callback) => {
    const extraOrderIds = [];

    try {
      for (const fixture of fixtures) {
        const extraOrder = await Order.create({
          customer: customer._id,
          items: [
            {
              name: "Paquete de prueba",
              quantity: 2,
              price: 100
            }
          ],
          deliveryAddress: "Dirección de prueba",
          total: 210,
          shippingCost: 10,
          declaredValue: 200
        });

        extraOrderIds.push(extraOrder._id);

        const response = await createDelivery({
          order: extraOrder._id,
          ...fixture
        });

        expect(response.status).to.equal(201);
      }

      await callback();

    } finally {
      await Delivery.deleteMany({
        order: { $in: extraOrderIds }
      });

      await Order.deleteMany({
        _id: { $in: extraOrderIds }
      });
    }
  };

  // TEST 25
  it("debería filtrar entregas por estado correctamente", async () => {
    await withExtraDeliveries(
      [
        { driver: driver._id },
        { driver: driver._id },
        {}
      ],
      async () => {
        const status = DELIVERY_STATUS.ASSIGNED;

        const total = await Delivery.countDocuments({
          status
        });

        const response = await request(app)
          .get(`/api/deliveries?status=${status}`);

        expect(response.status).to.equal(200);
        expect(response.body.status).to.equal("success");

        expect(response.body.payload).to.have.lengthOf(
          Math.min(total, 10)
        );

        response.body.payload.forEach(delivery => {
          expect(delivery.status).to.equal(status);
        });

        expect(response.body.pagination).to.deep.equal({
          total,
          page: 1,
          limit: 10,
          totalPages: Math.ceil(total / 10)
        });
      }
    );
  });

  // TEST 26
  it("debería filtrar entregas por prioridad correctamente", async () => {
    await withExtraDeliveries(
      [
        { priority: DELIVERY_PRIORITY.HIGH },
        { priority: DELIVERY_PRIORITY.HIGH },
        { priority: DELIVERY_PRIORITY.NORMAL },
        { priority: DELIVERY_PRIORITY.LOW }
      ],
      async () => {
        const priority = DELIVERY_PRIORITY.HIGH;

        const total = await Delivery.countDocuments({
          priority
        });

        const response = await request(app)
          .get(`/api/deliveries?priority=${priority}`);

        expect(response.status).to.equal(200);
        expect(response.body.status).to.equal("success");

        expect(response.body.payload).to.have.lengthOf(
          Math.min(total, 10)
        );

        response.body.payload.forEach(delivery => {
          expect(delivery.priority).to.equal(priority);
        });

        expect(response.body.pagination).to.deep.equal({
          total,
          page: 1,
          limit: 10,
          totalPages: Math.ceil(total / 10)
        });
      }
    );
  });

  // TEST 27
  it("debería filtrar entregas por repartidor correctamente", async () => {
    const secondDriver = await User.create({
      firstName: "Segundo",
      lastName: "Repartidor",
      email: `filter.driver.${new mongoose.Types.ObjectId()}@ejemplo.com`,
      password: "PasswordDePrueba",
      role: USER_ROLES.DRIVER
    });

    try {
      await withExtraDeliveries(
        [
          { driver: driver._id },
          { driver: driver._id },
          { driver: secondDriver._id },
          {}
        ],
        async () => {
          const response = await request(app)
            .get(`/api/deliveries?driver=${driver._id}`);

          expect(response.status).to.equal(200);
          expect(response.body.status).to.equal("success");
          expect(response.body.payload).to.have.lengthOf(2);

          response.body.payload.forEach(delivery => {
            expect(delivery.driver._id).to.equal(
              driver._id.toString()
            );

            expect(delivery.driver.role).to.equal(
              USER_ROLES.DRIVER
            );

            expect(delivery.driver).to.not.have.property(
              "password"
            );
          });

          expect(response.body.pagination).to.deep.equal({
            total: 2,
            page: 1,
            limit: 10,
            totalPages: 1
          });
        }
      );

    } finally {
      await User.findByIdAndDelete(secondDriver._id);
    }
  });

  // TEST 28
  it("debería combinar los filtros de entregas con la paginación", async () => {
    const status = DELIVERY_STATUS.ASSIGNED;
    const priority = DELIVERY_PRIORITY.HIGH;

    const secondDriver = await User.create({
      firstName: "Otro",
      lastName: "Repartidor",
      email: `combined.driver.${new mongoose.Types.ObjectId()}@ejemplo.com`,
      password: "PasswordDePrueba",
      role: USER_ROLES.DRIVER
    });

    try {
      // Creamos cinco entregas que coinciden con los filtros.
      const fixtures = Array.from(
        { length: 5 },
        () => ({
          driver: driver._id,
          priority
        })
      );

      // Entrega con prioridad diferente.
      fixtures.push({
        driver: driver._id,
        priority: DELIVERY_PRIORITY.NORMAL
      });

      // Entrega con estado pendiente y sin repartidor.
      fixtures.push({
        priority
      });

      // Entrega con un repartidor diferente.
      fixtures.push({
        driver: secondDriver._id,
        priority
      });

      await withExtraDeliveries(fixtures, async () => {
        // Cambiamos temporalmente el estado de una entrega
        // adicional para comprobar el filtro status de forma aislada.
        const additionalOrder = await Order.create({
          customer: customer._id,
          items: [
            {
              name: "Paquete adicional",
              quantity: 2,
              price: 100
            }
          ],
          deliveryAddress: "Dirección adicional",
          total: 210,
          shippingCost: 10,
          declaredValue: 200
        });

        try {
          const additionalDelivery = await createDelivery({
            order: additionalOrder._id,
            driver: driver._id,
            priority
          });

          expect(additionalDelivery.status).to.equal(201);

          const updateResponse = await request(app)
            .put(`/api/deliveries/${additionalDelivery.body.payload._id}`)
            .send({
              status: DELIVERY_STATUS.IN_TRANSIT
            });

          expect(updateResponse.status).to.equal(200);

          const query =
            `status=${status}&priority=${priority}&driver=${driver._id}`;

          const firstPage = await request(app)
            .get(`/api/deliveries?${query}&page=1&limit=2`);

          const secondPage = await request(app)
            .get(`/api/deliveries?${query}&page=2&limit=2`);

          const thirdPage = await request(app)
            .get(`/api/deliveries?${query}&page=3&limit=2`);

          expect(firstPage.status).to.equal(200);
          expect(secondPage.status).to.equal(200);
          expect(thirdPage.status).to.equal(200);

          expect(firstPage.body.payload).to.have.lengthOf(2);
          expect(secondPage.body.payload).to.have.lengthOf(2);
          expect(thirdPage.body.payload).to.have.lengthOf(1);

          const allDeliveries = [
            ...firstPage.body.payload,
            ...secondPage.body.payload,
            ...thirdPage.body.payload
          ];

          const deliveryIds = allDeliveries.map(
            delivery => delivery._id
          );

          // Verificamos que no se repitan entregas.
          expect(new Set(deliveryIds).size).to.equal(5);

          allDeliveries.forEach(delivery => {
            expect(delivery.status).to.equal(status);
            expect(delivery.priority).to.equal(priority);

            expect(delivery.driver._id).to.equal(
              driver._id.toString()
            );

            expect(delivery.driver).to.not.have.property(
              "password"
            );

            expect(delivery.order).to.be.an("object");
            expect(delivery.order).to.have.property("_id");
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

          expect(thirdPage.body.pagination).to.deep.equal({
            total: 5,
            page: 3,
            limit: 2,
            totalPages: 3
          });

        } finally {
          await Delivery.deleteMany({
            order: additionalOrder._id
          });

          await Order.findByIdAndDelete(additionalOrder._id);
        }
      });

    } finally {
      await User.findByIdAndDelete(secondDriver._id);
    }
  });

  // TEST 29
  it("debería rechazar estados de entregas inválidos", async () => {
    const invalidStatuses = [
      "hola",
      "123",
      "ASSIGNED",
      ""
    ];

    for (const status of invalidStatuses) {
      const response = await request(app)
        .get(`/api/deliveries?status=${status}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 30
  it("debería rechazar prioridades inválidas", async () => {
    const invalidPriorities = [
      "urgente",
      "123",
      "HIGH",
      ""
    ];

    for (const priority of invalidPriorities) {
      const response = await request(app)
        .get(`/api/deliveries?priority=${priority}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 31
  it("debería rechazar IDs de repartidores inválidos", async () => {
    const invalidDrivers = [
      "123",
      "hola",
      "abcdefghijkl",
      "zzzzzzzzzzzzzzzzzzzzzzzz",
      ""
    ];

    for (const driverId of invalidDrivers) {
      const response = await request(app)
        .get(`/api/deliveries?driver=${driverId}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 32
  it("debería rechazar filtros de entregas repetidos", async () => {
    const invalidQueries = [
      `status=${DELIVERY_STATUS.PENDING}&status=${DELIVERY_STATUS.ASSIGNED}`,
      `priority=${DELIVERY_PRIORITY.HIGH}&priority=${DELIVERY_PRIORITY.LOW}`,
      `driver=${driver._id}&driver=${new mongoose.Types.ObjectId()}`
    ];

    for (const query of invalidQueries) {
      const response = await request(app)
        .get(`/api/deliveries?${query}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 33
  it("debería rechazar operadores NoSQL en los filtros de entregas", async () => {
    const invalidQueries = [
      "status%5B%24ne%5D=assigned",
      "priority%5B%24ne%5D=high",
      `driver%5B%24ne%5D=${driver._id}`
    ];

    for (const query of invalidQueries) {
      const response = await request(app)
        .get(`/api/deliveries?${query}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 34
  it("debería devolver un array vacío si el filtro no tiene resultados", async () => {
    const createResponse = await createDelivery({
      order: order._id,
      driver: driver._id
    });

    expect(createResponse.status).to.equal(201);

    const fakeDriverId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .get(`/api/deliveries?driver=${fakeDriverId}`);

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

  // TEST 35
  it("debería excluir campos innecesarios del listado de entregas", async () => {
    driver.documents.push({
      originalName: "licencia.png",
      fileName: "licencia-prueba.png",
      mimeType: "image/png",
      documentType: "driver_license",
      size: 100,
      path: "driver-licenses/licencia-prueba.png"
    });

    await driver.save();

    const createResponse = await createDelivery({
      order: order._id,
      driver: driver._id
    });

    expect(createResponse.status).to.equal(201);

    const deliveryId = createResponse.body.payload._id;

    const delivery = await Delivery.findById(deliveryId);

    delivery.proofs.push({
      originalName: "comprobante.png",
      fileName: "comprobante-prueba.png",
      mimeType: "image/png",
      documentType: DOCUMENT_TYPES.DELIVERY_PROOF,
      size: 100,
      path: "delivery-proofs/comprobante-prueba.png"
    });

    await delivery.save();

    // Comprobamos que los campos existan en MongoDB.
    const savedDelivery = await Delivery.findById(deliveryId);
    const savedOrder = await Order.findById(order._id);
    const savedDriver = await User.findById(driver._id);

    expect(savedDelivery.proofs).to.have.lengthOf(1);
    expect(savedDelivery.__v).to.be.a("number");
    expect(savedOrder.__v).to.be.a("number");
    expect(savedDriver.documents).to.have.lengthOf(1);
    expect(savedDriver.password).to.be.a("string");

    const response = await request(app)
      .get(`/api/deliveries?driver=${driver._id}`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload).to.have.lengthOf(1);

    const listedDelivery = response.body.payload[0];

    expect(listedDelivery._id).to.equal(deliveryId);
    expect(listedDelivery).to.not.have.property("proofs");
    expect(listedDelivery).to.not.have.property("__v");

    // Verificamos la información del pedido.
    expect(listedDelivery.order).to.be.an("object");

    expect(listedDelivery.order._id).to.equal(
      order._id.toString()
    );

    expect(listedDelivery.order).to.not.have.property("__v");

    // Verificamos la información del repartidor.
    expect(listedDelivery.driver).to.be.an("object");

    expect(listedDelivery.driver._id).to.equal(
      driver._id.toString()
    );

    expect(listedDelivery.driver.email).to.equal(driver.email);

    expect(listedDelivery.driver).to.not.have.property("password");
    expect(listedDelivery.driver).to.not.have.property("documents");
    expect(listedDelivery.driver).to.not.have.property("__v");

    // Verificamos que se conserve la información de la entrega.
    expect(listedDelivery.status).to.equal(
      DELIVERY_STATUS.ASSIGNED
    );

    expect(listedDelivery.priority).to.equal(
      DELIVERY_PRIORITY.NORMAL
    );
  });


  // TEST 36
  it("debería conservar los comprobantes en la consulta individual de una entrega", async () => {
    const createResponse = await createDelivery({
      order: order._id,
      driver: driver._id
    });

    expect(createResponse.status).to.equal(201);

    const deliveryId = createResponse.body.payload._id;

    const delivery = await Delivery.findById(deliveryId);

    delivery.proofs.push({
      originalName: "comprobante.png",
      fileName: "comprobante-detalle.png",
      mimeType: "image/png",
      documentType: DOCUMENT_TYPES.DELIVERY_PROOF,
      size: 100,
      path: "delivery-proofs/comprobante-detalle.png"
    });

    await delivery.save();

    const response = await request(app)
      .get(`/api/deliveries/${deliveryId}`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    const returnedDelivery = response.body.payload;

    expect(returnedDelivery._id).to.equal(deliveryId);

    expect(returnedDelivery.order).to.be.an("object");

    expect(returnedDelivery.order._id).to.equal(
      order._id.toString()
    );

    expect(returnedDelivery.driver).to.be.an("object");

    expect(returnedDelivery.driver._id).to.equal(
      driver._id.toString()
    );

    expect(returnedDelivery.driver).to.not.have.property("password");

    // Verificamos que el detalle conserve los comprobantes.
    expect(returnedDelivery.proofs).to.be.an("array");
    expect(returnedDelivery.proofs).to.have.lengthOf(1);

    const proof = returnedDelivery.proofs[0];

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
  });


  // TEST 37
  it("debería ordenar las entregas ascendentemente por ID", async () => {
    const fixtures = Array.from(
      { length: 5 },
      () => ({
        driver: driver._id
      })
    );

    await withExtraDeliveries(fixtures, async () => {
      // Obtenemos el orden esperado directamente desde MongoDB.
      const expectedDeliveries = await Delivery.find({
        driver: driver._id
      })
        .sort({ _id: 1 })
        .select("_id")
        .lean();

      const response = await request(app)
        .get(`/api/deliveries?driver=${driver._id}&page=1&limit=5`);

      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload).to.have.lengthOf(5);

      const returnedIds = response.body.payload.map(
        delivery => delivery._id
      );

      const expectedIds = expectedDeliveries.map(
        delivery => delivery._id.toString()
      );

      expect(returnedIds).to.deep.equal(expectedIds);

      // Comprobamos el orden ascendente de los IDs.
      expect(returnedIds).to.deep.equal(
        [...returnedIds].sort()
      );
    });
  });


  // TEST 38
  it("debería impedir entregas duplicadas mediante el índice único de MongoDB", async () => {
    // Garantizamos que los índices del modelo estén creados.
    await Delivery.init();

    const createResponse = await createDelivery();

    expect(createResponse.status).to.equal(201);

    let duplicateError;

    try {
      // Intentamos crear una segunda entrega directamente
      // en MongoDB, sin pasar por las validaciones del service.
      try {
        await Delivery.create({
          order: order._id,
          status: DELIVERY_STATUS.PENDING
        });

      } catch (error) {
        duplicateError = error;
      }

      // MongoDB debe rechazar la clave duplicada.
      expect(duplicateError).to.exist;
      expect(duplicateError.code).to.equal(11000);

      expect(duplicateError.keyPattern).to.deep.equal({
        order: 1
      });

      // Comprobamos que exista una única entrega para el pedido.
      const deliveries = await Delivery.find({
        order: order._id
      });

      expect(deliveries).to.have.lengthOf(1);

      expect(deliveries[0]._id.toString()).to.equal(
        createResponse.body.payload._id
      );

    } finally {
      await Delivery.deleteMany({
        order: order._id
      });
    }
  });

    // Tests de regresión de seguridad.

  // TEST 39
  it("debería rechazar campos desconocidos al crear una entrega", async () => {
    const response = await createDelivery({
      order: order._id,
      unexpectedField: "valor no permitido"
    });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const total = await Delivery.countDocuments({
      order: order._id
    });

    expect(total).to.equal(0);

    const savedOrder = await Order.findById(order._id);

    expect(savedOrder.delivery).to.be.null;
  });

  // TEST 40
  it("debería impedir establecer campos internos al crear una entrega", async () => {
    const invalidFields = [
      { status: DELIVERY_STATUS.ASSIGNED },
      { assignedAt: new Date().toISOString() },
      { deliveredAt: new Date().toISOString() }
    ];

    for (const fields of invalidFields) {
      const response = await createDelivery({
        order: order._id,
        ...fields
      });

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }

    const total = await Delivery.countDocuments({
      order: order._id
    });

    expect(total).to.equal(0);

    const savedOrder = await Order.findById(order._id);

    expect(savedOrder.delivery).to.be.null;
  });

  // TEST 41
  it("debería impedir crear entregas con comprobantes enviados directamente", async () => {
    const response = await createDelivery({
      order: order._id,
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

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const total = await Delivery.countDocuments({
      order: order._id
    });

    expect(total).to.equal(0);

    const savedOrder = await Order.findById(order._id);

    expect(savedOrder.delivery).to.be.null;
  });

  // TEST 42
  it("debería rechazar identificadores de repartidores inválidos al crear una entrega", async () => {
    const invalidDrivers = [
      "123",
      "hola",
      "abcdefghijkl",
      123,
      true,
      { $ne: null },
      [driver._id.toString()]
    ];

    for (const driverId of invalidDrivers) {
      const response = await createDelivery({
        order: order._id,
        driver: driverId
      });

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("INVALID_DRIVER_ID");
    }

    const total = await Delivery.countDocuments({
      order: order._id
    });

    expect(total).to.equal(0);
  });

  // TEST 43
  it("debería impedir modificar el pedido asociado mediante el operador $set", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .put(`/api/deliveries/${deliveryId}`)
      .send({
        $set: {
          order: new mongoose.Types.ObjectId().toString()
        }
      });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const savedDelivery = await Delivery.findById(deliveryId);

    expect(savedDelivery.order.toString()).to.equal(
      order._id.toString()
    );

    const savedOrder = await Order.findById(order._id);

    expect(savedOrder.delivery.toString()).to.equal(deliveryId);
  });

  // TEST 44
  it("debería impedir agregar comprobantes mediante el operador $push", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .put(`/api/deliveries/${deliveryId}`)
      .send({
        $push: {
          proofs: {
            originalName: "comprobante.png",
            fileName: "comprobante-prueba.png",
            mimeType: "image/png",
            documentType: DOCUMENT_TYPES.DELIVERY_PROOF,
            size: 100,
            path: "delivery-proofs/comprobante-prueba.png"
          }
        }
      });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const savedDelivery = await Delivery.findById(deliveryId);

    expect(savedDelivery.proofs).to.be.an("array").that.is.empty;
  });

  // TEST 45
  it("debería impedir modificar comprobantes directamente mediante PUT", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    // Agregamos un comprobante de prueba directamente en MongoDB.
    const delivery = await Delivery.findById(deliveryId);

    delivery.proofs.push({
      originalName: "comprobante.png",
      fileName: "comprobante-original.png",
      mimeType: "image/png",
      documentType: DOCUMENT_TYPES.DELIVERY_PROOF,
      size: 100,
      path: "delivery-proofs/comprobante-original.png"
    });

    await delivery.save();

    // Intentamos eliminar los comprobantes mediante PUT.
    const response = await request(app)
      .put(`/api/deliveries/${deliveryId}`)
      .send({
        proofs: []
      });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const savedDelivery = await Delivery.findById(deliveryId);

    expect(savedDelivery.proofs).to.have.lengthOf(1);

    expect(savedDelivery.proofs[0].fileName).to.equal(
      "comprobante-original.png"
    );
  });

  // TEST 46
  it("debería impedir modificar las fechas internas de una entrega", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const invalidFields = [
      { assignedAt: new Date().toISOString() },
      { deliveredAt: new Date().toISOString() }
    ];

    for (const fields of invalidFields) {
      const response = await request(app)
        .put(`/api/deliveries/${deliveryId}`)
        .send(fields);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }

    const savedDelivery = await Delivery.findById(deliveryId);

    expect(savedDelivery.assignedAt).to.be.null;
    expect(savedDelivery.deliveredAt).to.be.null;
  });

  // TEST 47
  it("debería rechazar campos desconocidos al actualizar una entrega", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .put(`/api/deliveries/${deliveryId}`)
      .send({
        priority: DELIVERY_PRIORITY.HIGH,
        unexpectedField: "valor no permitido"
      });

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");

    const savedDelivery = await Delivery.findById(deliveryId);

    expect(savedDelivery.priority).to.equal(
      DELIVERY_PRIORITY.NORMAL
    );
  });

  // TEST 48
  it("debería permitir actualizar la prioridad de una entrega", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .put(`/api/deliveries/${deliveryId}`)
      .send({
        priority: DELIVERY_PRIORITY.HIGH
      });

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    expect(response.body.payload.priority).to.equal(
      DELIVERY_PRIORITY.HIGH
    );

    const savedDelivery = await Delivery.findById(deliveryId);

    expect(savedDelivery.priority).to.equal(
      DELIVERY_PRIORITY.HIGH
    );

    // Verificamos que los demás campos permanezcan intactos.
    expect(savedDelivery.status).to.equal(
      DELIVERY_STATUS.PENDING
    );

    expect(savedDelivery.order.toString()).to.equal(
      order._id.toString()
    );

    expect(savedDelivery.driver).to.be.null;
    expect(savedDelivery.assignedAt).to.be.null;
    expect(savedDelivery.deliveredAt).to.be.null;
    expect(savedDelivery.proofs).to.be.an("array").that.is.empty;
  });

    // Tests de seguimiento de entregas.

  // TEST 49
  it("debería obtener el tracking de una entrega con repartidor", async () => {
    const created = await createDelivery({
      order: order._id,
      driver: driver._id,
      priority: DELIVERY_PRIORITY.HIGH
    });

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .get(`/api/deliveries/${deliveryId}/tracking`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    const tracking = response.body.payload;

    expect(tracking).to.deep.equal({
      deliveryId,
      orderId: order._id.toString(),
      status: DELIVERY_STATUS.ASSIGNED,
      priority: DELIVERY_PRIORITY.HIGH,
      driver: {
        _id: driver._id.toString(),
        firstName: driver.firstName,
        lastName: driver.lastName
      },
      assignedAt: created.body.payload.assignedAt,
      deliveredAt: null,
      createdAt: created.body.payload.createdAt,
      updatedAt: created.body.payload.updatedAt
    });

    expect(tracking.assignedAt).to.be.a("string");
    expect(tracking.createdAt).to.be.a("string");
    expect(tracking.updatedAt).to.be.a("string");
  });

  // TEST 50
  it("debería obtener el tracking de una entrega sin repartidor", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;

    const response = await request(app)
      .get(`/api/deliveries/${deliveryId}/tracking`);

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");

    const tracking = response.body.payload;

    expect(tracking.deliveryId).to.equal(deliveryId);
    expect(tracking.orderId).to.equal(order._id.toString());
    expect(tracking.status).to.equal(DELIVERY_STATUS.PENDING);
    expect(tracking.driver).to.be.null;
    expect(tracking.assignedAt).to.be.null;
    expect(tracking.deliveredAt).to.be.null;
  });

  // TEST 51
  it("debería reflejar los cambios de estado y registrar las fechas en el tracking", async () => {
    const created = await createDelivery();

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;
    const deliveryUrl = `/api/deliveries/${deliveryId}`;
    const trackingUrl = `${deliveryUrl}/tracking`;

    const assigned = await request(app)
      .put(deliveryUrl)
      .send({
        driver: driver._id,
        status: DELIVERY_STATUS.ASSIGNED
      });

    expect(assigned.status).to.equal(200);

    const assignedTracking = await request(app).get(trackingUrl);

    expect(assignedTracking.status).to.equal(200);
    expect(assignedTracking.body.payload.status).to.equal(
      DELIVERY_STATUS.ASSIGNED
    );
    expect(assignedTracking.body.payload.driver._id).to.equal(
      driver._id.toString()
    );

    const assignedAt = assignedTracking.body.payload.assignedAt;

    expect(assignedAt).to.be.a("string");
    expect(Number.isFinite(Date.parse(assignedAt))).to.be.true;
    expect(assignedTracking.body.payload.deliveredAt).to.be.null;

    const inTransit = await request(app)
      .put(deliveryUrl)
      .send({ status: DELIVERY_STATUS.IN_TRANSIT });

    expect(inTransit.status).to.equal(200);

    const transitTracking = await request(app).get(trackingUrl);

    expect(transitTracking.status).to.equal(200);
    expect(transitTracking.body.payload.status).to.equal(
      DELIVERY_STATUS.IN_TRANSIT
    );
    expect(transitTracking.body.payload.assignedAt).to.equal(assignedAt);
    expect(transitTracking.body.payload.deliveredAt).to.be.null;

    const delivered = await request(app)
      .put(deliveryUrl)
      .send({ status: DELIVERY_STATUS.DELIVERED });

    expect(delivered.status).to.equal(200);

    const deliveredTracking = await request(app).get(trackingUrl);

    expect(deliveredTracking.status).to.equal(200);
    expect(deliveredTracking.body.payload.status).to.equal(
      DELIVERY_STATUS.DELIVERED
    );
    expect(deliveredTracking.body.payload.assignedAt).to.equal(assignedAt);

    const deliveredAt = deliveredTracking.body.payload.deliveredAt;

    expect(deliveredAt).to.be.a("string");
    expect(Number.isFinite(Date.parse(deliveredAt))).to.be.true;
    expect(Date.parse(deliveredAt)).to.be.at.least(Date.parse(assignedAt));

    const savedDelivery = await Delivery.findById(deliveryId);

    expect(savedDelivery.assignedAt.toISOString()).to.equal(assignedAt);
    expect(savedDelivery.deliveredAt.toISOString()).to.equal(deliveredAt);
  });

  // TEST 52
  it("debería conservar las fechas de asignación y entrega al actualizar nuevamente", async () => {
    const created = await createDelivery({
      order: order._id,
      driver: driver._id
    });

    expect(created.status).to.equal(201);

    const deliveryId = created.body.payload._id;
    const deliveryUrl = `/api/deliveries/${deliveryId}`;
    const trackingUrl = `${deliveryUrl}/tracking`;

    const delivered = await request(app)
      .put(deliveryUrl)
      .send({ status: DELIVERY_STATUS.DELIVERED });

    expect(delivered.status).to.equal(200);

    const before = await request(app).get(trackingUrl);

    expect(before.status).to.equal(200);
    expect(before.body.payload.assignedAt).to.be.a("string");
    expect(before.body.payload.deliveredAt).to.be.a("string");

    const updated = await request(app)
      .put(deliveryUrl)
      .send({
        driver: driver._id,
        status: DELIVERY_STATUS.DELIVERED,
        priority: DELIVERY_PRIORITY.HIGH
      });

    expect(updated.status).to.equal(200);

    const after = await request(app).get(trackingUrl);

    expect(after.status).to.equal(200);
    expect(after.body.payload.priority).to.equal(DELIVERY_PRIORITY.HIGH);
    expect(after.body.payload.assignedAt).to.equal(
      before.body.payload.assignedAt
    );
    expect(after.body.payload.deliveredAt).to.equal(
      before.body.payload.deliveredAt
    );
  });

  // TEST 53
  it("debería rechazar el tracking con un ID de entrega inválido", async () => {
    const response = await request(app)
      .get("/api/deliveries/id-invalido/tracking");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("INVALID_DELIVERY_ID");
  });

  // TEST 54
  it("debería devolver 404 al consultar el tracking de una entrega inexistente", async () => {
    const fakeDeliveryId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .get(`/api/deliveries/${fakeDeliveryId}/tracking`);

    expect(response.status).to.equal(404);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("DELIVERY_NOT_FOUND");
  });
  
});
