import { expect } from "chai";
import request from "supertest";
import app from "../../src/app.js";
import User from "../../src/models/user.model.js";

describe("Users API", () => {

  // TEST 1
  it("debería obtener la lista de usuarios", async () => {
    const response = await request(app).get("/api/users");

    expect(response.status).to.equal(200);
    expect(response.body).to.have.property("status");
    expect(response.body.status).to.equal("success");
    expect(response.body.payload).to.be.an("array");
  });

  // Tests de paginación.

  // TEST 2
  it("debería utilizar los valores predeterminados de paginación", async () => {
    const response = await request(app)
      .get("/api/users");

    const total = await User.countDocuments();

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

  // TEST 3
  it("debería paginar usuarios correctamente", async () => {
    const prefix = `pagination.${Date.now()}.${Math.random().toString(36).slice(2)}`;

    const users = Array.from({ length: 5 }, (_, index) => ({
      firstName: "Usuario",
      lastName: "Paginacion",
      email: `${prefix}.${index}@ejemplo.com`,
      password: "Test123456",
      role: "customer"
    }));

    const emails = users.map(user => user.email);

    try {
      await User.insertMany(users);

      const total = await User.countDocuments();

      const firstPage = await request(app)
        .get("/api/users?page=1&limit=2");

      const secondPage = await request(app)
        .get("/api/users?page=2&limit=2");

      expect(firstPage.status).to.equal(200);
      expect(secondPage.status).to.equal(200);

      expect(firstPage.body.payload).to.have.lengthOf(2);
      expect(secondPage.body.payload).to.have.lengthOf(2);

      expect(secondPage.body.pagination).to.deep.equal({
        total,
        page: 2,
        limit: 2,
        totalPages: Math.ceil(total / 2)
      });

      // Verificamos que no se repitan usuarios entre páginas.
      const firstPageIds = firstPage.body.payload.map(user => user._id);
      const secondPageIds = secondPage.body.payload.map(user => user._id);

      secondPageIds.forEach(id => {
        expect(firstPageIds).to.not.include(id);
      });

      // Verificamos que no se expongan contraseñas.
      secondPage.body.payload.forEach(user => {
        expect(user).to.not.have.property("password");
      });

    } finally {
      await User.deleteMany({
        email: { $in: emails }
      });
    }
  });

  // TEST 4
  it("debería aceptar el límite máximo de 100 usuarios", async () => {
    const response = await request(app)
      .get("/api/users?limit=100");

    expect(response.status).to.equal(200);
    expect(response.body.pagination.limit).to.equal(100);
    expect(response.body.payload.length).to.be.at.most(100);
  });

  // TEST 5
  it("debería rechazar un límite superior al máximo permitido", async () => {
    const response = await request(app)
      .get("/api/users?limit=101");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");
  });

  // TEST 6
  it("debería rechazar números de página inválidos", async () => {
    const invalidPages = ["0", "-1", "1.5", "hola"];

    for (const page of invalidPages) {
      const response = await request(app)
        .get(`/api/users?page=${page}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 7
  it("debería rechazar límites inválidos", async () => {
    const invalidLimits = ["0", "-5", "2.5", "hola"];

    for (const limit of invalidLimits) {
      const response = await request(app)
        .get(`/api/users?limit=${limit}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 8
  it("debería devolver un array vacío si la página no tiene resultados", async () => {
    const total = await User.countDocuments();
    const limit = 10;
    const totalPages = Math.ceil(total / limit);
    const page = totalPages + 1;

    const response = await request(app)
      .get(`/api/users?page=${page}&limit=${limit}`);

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

  // TEST 9
  it("debería rechazar parámetros de paginación repetidos", async () => {
    const response = await request(app)
      .get("/api/users?page=1&page=2");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");
  });

  // Tests de CRUD y validaciones de usuarios.

  // TEST 10
  it("debería devolver 404 si el usuario no existe", async () => {
    const userId = "507f1f77bcf86cd799439011";

    const response = await request(app).get(`/api/users/${userId}`);

    expect(response.status).to.equal(404);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("USER_NOT_FOUND");
    expect(response.body.message).to.equal("Usuario no encontrado");
  });

  // TEST 11
  it("debería crear un usuario correctamente", async () => {
    const email = `testing.${Date.now()}.${Math.random().toString(36).slice(2)}@ejemplo.com`;

    const newUser = {
      firstName: "Usuario",
      lastName: "Testing",
      email,
      password: "Test123456"
    };

    let createdUserId;

    try {
      const response = await request(app)
        .post("/api/users")
        .send(newUser);

      expect(response.status).to.equal(201);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload).to.be.an("object");

      const createdUser = response.body.payload;
      createdUserId = createdUser._id;

      expect(createdUser.firstName).to.equal("Usuario");
      expect(createdUser.lastName).to.equal("Testing");
      expect(createdUser.email).to.equal(email);
      expect(createdUser).to.not.have.property("password");

      const savedUser = await User.findOne({ email });

      expect(savedUser).to.not.be.null;
      expect(savedUser.password).to.not.equal("Test123456");
      expect(savedUser.password).to.be.a("string");

    } finally {
      if (createdUserId) {
        await User.findByIdAndDelete(createdUserId);
      } else {
        await User.deleteOne({ email });
      }
    }
  });

  // TEST 12
  it("debería devolver 409 si el email ya está registrado", async () => {
    const email = `duplicado.${Date.now()}.${Math.random().toString(36).slice(2)}@ejemplo.com`;

    const newUser = {
      firstName: "Usuario",
      lastName: "Duplicado",
      email,
      password: "Test123456"
    };

    try {
      // Primero creamos un usuario.
      const firstResponse = await request(app)
        .post("/api/users")
        .send(newUser);

      expect(firstResponse.status).to.equal(201);

      // Intentamos registrar otro con el mismo email.
      const response = await request(app)
        .post("/api/users")
        .send(newUser);

      // Comprobamos el error esperado.
      expect(response.status).to.equal(409);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("EMAIL_ALREADY_EXISTS");
      expect(response.body.message).to.equal(
        "Este email ya se encuentra registrado"
      );

      // Comprobamos que no se creó un segundo usuario.
      const users = await User.find({ email });
      expect(users).to.have.lengthOf(1);

    } finally {
      // Eliminamos los datos creados durante el test.
      await User.deleteMany({ email });
    }
  });

  // TEST 13
  it("debería obtener un usuario existente por ID", async () => {
    const email = `buscar.${Date.now()}.${Math.random().toString(36).slice(2)}@ejemplo.com`;

    const newUser = {
      firstName: "Usuario",
      lastName: "Busqueda",
      email,
      password: "Test123456"
    };

    try {
      // Creamos un usuario para realizar la prueba.
      const createResponse = await request(app)
        .post("/api/users")
        .send(newUser);

      expect(createResponse.status).to.equal(201);

      const userId = createResponse.body.payload._id;

      // Buscamos el usuario utilizando su ID.
      const response = await request(app)
        .get(`/api/users/${userId}`);

      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload).to.be.an("object");

      expect(response.body.payload._id).to.equal(userId);
      expect(response.body.payload.firstName).to.equal("Usuario");
      expect(response.body.payload.lastName).to.equal("Busqueda");
      expect(response.body.payload.email).to.equal(email);
      expect(response.body.payload).to.not.have.property("password");

    } finally {
      // Eliminamos el usuario de prueba.
      await User.deleteMany({ email });
    }
  });

  // TEST 14
  it("debería actualizar un usuario correctamente", async () => {
    const email = `actualizar.${Date.now()}.${Math.random().toString(36).slice(2)}@ejemplo.com`;

    const newUser = {
      firstName: "Usuario",
      lastName: "Original",
      email,
      password: "Test123456"
    };

    try {
      // Creamos un usuario de prueba.
      const createResponse = await request(app)
        .post("/api/users")
        .send(newUser);

      expect(createResponse.status).to.equal(201);

      const userId = createResponse.body.payload._id;

      // Actualizamos el apellido del usuario.
      const response = await request(app)
        .put(`/api/users/${userId}`)
        .send({
          lastName: "Actualizado"
        });

      // Verificamos la respuesta de la API.
      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload.lastName).to.equal("Actualizado");
      expect(response.body.payload).to.not.have.property("password");

      // Comprobamos que el cambio se guardó en MongoDB.
      const updatedUser = await User.findById(userId);

      expect(updatedUser).to.not.be.null;
      expect(updatedUser.lastName).to.equal("Actualizado");

    } finally {
      // Eliminamos los datos de prueba.
      await User.deleteMany({ email });
    }
  });

  // TEST 15
  it("debería eliminar un usuario correctamente", async () => {
    const email = `eliminar.${Date.now()}.${Math.random().toString(36).slice(2)}@ejemplo.com`;

    const newUser = {
      firstName: "Usuario",
      lastName: "Eliminar",
      email,
      password: "Test123456"
    };

    try {
      // Creamos un usuario de prueba.
      const createResponse = await request(app)
        .post("/api/users")
        .send(newUser);

      expect(createResponse.status).to.equal(201);

      const userId = createResponse.body.payload._id;

      // Eliminamos el usuario mediante la API.
      const response = await request(app)
        .delete(`/api/users/${userId}`);

      // Verificamos la respuesta.
      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload._id).to.equal(userId);

      // Comprobamos que ya no existe en MongoDB.
      const deletedUser = await User.findById(userId);

      expect(deletedUser).to.be.null;

    } finally {
      // Limpieza por si el test falla antes de eliminarlo.
      await User.deleteMany({ email });
    }
  });

  // TEST 16
  it("debería impedir modificar el rol de un usuario", async () => {
    const email = `rol.${Date.now()}.${Math.random().toString(36).slice(2)}@ejemplo.com`;

    const newUser = {
      firstName: "Usuario",
      lastName: "Rol",
      email,
      password: "Test123456"
    };

    try {
      // Creamos un usuario de prueba.
      const createResponse = await request(app)
        .post("/api/users")
        .send(newUser);

      expect(createResponse.status).to.equal(201);

      const userId = createResponse.body.payload._id;

      // Intentamos modificar su rol.
      const response = await request(app)
        .put(`/api/users/${userId}`)
        .send({
          role: "ADMIN"
        });

      // Verificamos que la API rechace la operación.
      expect(response.status).to.equal(403);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("USER_ROLE_UPDATE_FORBIDDEN");
      expect(response.body.message).to.equal(
        "No está permitido modificar el rol de un usuario"
      );

      // Verificamos que el rol original no haya cambiado.
      const savedUser = await User.findById(userId);

      expect(savedUser).to.not.be.null;
      expect(savedUser.role).to.equal("customer");

    } finally {
      // Eliminamos los datos de prueba.
      await User.deleteMany({ email });
    }
  });

  // TEST 17
  it("debería rechazar la creación de un usuario con contraseña vacía", async () => {
    const email = `password.${Date.now()}.${Math.random().toString(36).slice(2)}@ejemplo.com`;

    const newUser = {
      firstName: "Usuario",
      lastName: "SinPassword",
      email,
      password: ""
    };

    try {
      const response = await request(app)
        .post("/api/users")
        .send(newUser);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("INVALID_PASSWORD");
      expect(response.body.message).to.equal(
        "La contraseña no puede estar vacía"
      );

      // Verificamos que no se haya creado el usuario.
      const savedUser = await User.findOne({ email });

      expect(savedUser).to.be.null;

    } finally {
      await User.deleteMany({ email });
    }
  });

  // TEST 18
  it("debería impedir registrar un usuario con rol de administrador", async () => {
    const email = `admin.${Date.now()}.${Math.random().toString(36).slice(2)}@ejemplo.com`;

    const newUser = {
      firstName: "Usuario",
      lastName: "Administrador",
      email,
      password: "Test123456",
      role: "admin"
    };

    try {
      // Intentamos crear un usuario con rol de administrador.
      const response = await request(app)
        .post("/api/users")
        .send(newUser);

      // Verificamos que la API rechace la operación.
      expect(response.status).to.equal(403);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("USER_ROLE_FORBIDDEN");
      expect(response.body.message).to.equal(
        "Solo se permite registrar usuarios con rol customer"
      );

      // Comprobamos que el usuario no se haya guardado.
      const savedUser = await User.findOne({ email });

      expect(savedUser).to.be.null;

    } finally {
      // Limpiamos cualquier dato de prueba.
      await User.deleteMany({ email });
    }
  });

  // Tests de filtrado por rol.

  // TEST 19
  it("debería filtrar usuarios por rol correctamente", async () => {
    const prefix = `filter.${Date.now()}.${Math.random().toString(36).slice(2)}`;

    const users = ["driver", "driver", "customer", "admin", "store"]
      .map((role, index) => ({
        firstName: "Usuario",
        lastName: "Filtro",
        email: `${prefix}.${index}@ejemplo.com`,
        password: "Test123456",
        role
      }));

    const emails = users.map(user => user.email);

    try {
      await User.insertMany(users);

      const total = await User.countDocuments({
        role: "driver"
      });

      const response = await request(app)
        .get("/api/users?role=driver");

      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");

      expect(response.body.payload).to.have.lengthOf(
        Math.min(total, 10)
      );

      response.body.payload.forEach(user => {
        expect(user.role).to.equal("driver");
        expect(user).to.not.have.property("password");
      });

      expect(response.body.pagination).to.deep.equal({
        total,
        page: 1,
        limit: 10,
        totalPages: Math.ceil(total / 10)
      });

    } finally {
      await User.deleteMany({
        email: { $in: emails }
      });
    }
  });

  // TEST 20
  it("debería combinar el filtro por rol con la paginación", async () => {
    const prefix = `filter.pagination.${Date.now()}.${Math.random().toString(36).slice(2)}`;

    const users = [
      "driver",
      "driver",
      "driver",
      "driver",
      "driver",
      "customer",
      "admin"
    ].map((role, index) => ({
      firstName: "Usuario",
      lastName: "FiltroPaginacion",
      email: `${prefix}.${index}@ejemplo.com`,
      password: "Test123456",
      role
    }));

    const emails = users.map(user => user.email);

    try {
      await User.insertMany(users);

      const total = await User.countDocuments({
        role: "driver"
      });

      const firstPage = await request(app)
        .get("/api/users?role=driver&page=1&limit=2");

      const secondPage = await request(app)
        .get("/api/users?role=driver&page=2&limit=2");

      expect(firstPage.status).to.equal(200);
      expect(secondPage.status).to.equal(200);

      expect(firstPage.body.payload).to.have.lengthOf(2);
      expect(secondPage.body.payload).to.have.lengthOf(2);

      const firstPageIds = firstPage.body.payload.map(
        user => user._id
      );

      firstPage.body.payload.forEach(user => {
        expect(user.role).to.equal("driver");
        expect(user).to.not.have.property("password");
      });

      secondPage.body.payload.forEach(user => {
        expect(user.role).to.equal("driver");
        expect(user).to.not.have.property("password");
        expect(firstPageIds).to.not.include(user._id);
      });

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

    } finally {
      await User.deleteMany({
        email: { $in: emails }
      });
    }
  });

  // TEST 21
  it("debería aceptar todos los roles válidos", async () => {
    const validRoles = [
      "admin",
      "customer",
      "driver",
      "store"
    ];

    for (const role of validRoles) {
      const response = await request(app)
        .get(`/api/users?role=${role}`);

      const total = await User.countDocuments({ role });

      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload).to.be.an("array");

      expect(response.body.pagination.total).to.equal(total);

      expect(response.body.payload).to.have.lengthOf(
        Math.min(total, 10)
      );

      response.body.payload.forEach(user => {
        expect(user.role).to.equal(role);
      });
    }
  });

  // TEST 22
  it("debería rechazar roles inválidos", async () => {
    const invalidRoles = [
      "hola",
      "superadmin",
      "DRIVER",
      "123"
    ];

    for (const role of invalidRoles) {
      const response = await request(app)
        .get(`/api/users?role=${role}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 23
  it("debería rechazar un rol vacío", async () => {
    const response = await request(app)
      .get("/api/users?role=");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");
  });

  // TEST 24
  it("debería rechazar filtros de rol repetidos", async () => {
    const response = await request(app)
      .get("/api/users?role=driver&role=admin");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");
  });

  // TEST 25
  it("debería rechazar operadores NoSQL en el filtro de rol", async () => {
    const invalidQueries = [
      "role%5B%24ne%5D=admin",
      "role%5B%24gt%5D=",
      "role%5B%24regex%5D=.*"
    ];

    for (const query of invalidQueries) {
      const response = await request(app)
        .get(`/api/users?${query}`);

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");
    }
  });

  // TEST 26
  it("debería devolver un array vacío si la página filtrada no tiene resultados", async () => {
    const role = "driver";
    const limit = 10;

    const total = await User.countDocuments({ role });
    const totalPages = Math.ceil(total / limit);
    const page = totalPages + 1;

    const response = await request(app)
      .get(`/api/users?role=${role}&page=${page}&limit=${limit}`);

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

  // Tests de optimización de consultas.

  // TEST 27
  it("debería excluir campos innecesarios del listado de usuarios", async () => {
    const email = `projection.${Date.now()}.${Math.random().toString(36).slice(2)}@ejemplo.com`;

    try {
      const user = await User.create({
        firstName: "Usuario",
        lastName: "Proyeccion",
        email,
        password: "Test123456",
        role: "customer",
        documents: [
          {
            originalName: "documento.png",
            fileName: "documento-prueba.png",
            mimeType: "image/png",
            documentType: "user_document",
            size: 100,
            path: "user-documents/documento-prueba.png"
          }
        ]
      });

      // Comprobamos que los campos existan en MongoDB.
      const savedUser = await User.findById(user._id);

      expect(savedUser.password).to.be.a("string");
      expect(savedUser.documents).to.have.lengthOf(1);
      expect(savedUser.__v).to.be.a("number");

      const total = await User.countDocuments({
        role: "customer"
      });

      let listedUser;

      // Buscamos al usuario recorriendo las páginas necesarias.
      for (let page = 1; page <= Math.ceil(total / 100); page++) {
        const response = await request(app)
          .get(`/api/users?role=customer&page=${page}&limit=100`);

        expect(response.status).to.equal(200);
        expect(response.body.status).to.equal("success");
        expect(response.body.payload).to.be.an("array");

        response.body.payload.forEach(user => {
          expect(user).to.not.have.property("password");
          expect(user).to.not.have.property("documents");
          expect(user).to.not.have.property("__v");
        });

        listedUser = response.body.payload.find(
          item => item._id === user._id.toString()
        );

        if (listedUser) {
          break;
        }
      }

      // Verificamos que el usuario creado aparezca en el listado.
      expect(listedUser).to.exist;
      expect(listedUser.email).to.equal(email);
      expect(listedUser.firstName).to.equal("Usuario");
      expect(listedUser.role).to.equal("customer");

    } finally {
      await User.deleteMany({ email });
    }
  });

  // TEST 28
  it("debería conservar los documentos en la consulta individual de un usuario", async () => {
    const email = `detail.${Date.now()}.${Math.random().toString(36).slice(2)}@ejemplo.com`;

    try {
      const user = await User.create({
        firstName: "Usuario",
        lastName: "Detalle",
        email,
        password: "Test123456",
        role: "customer",
        documents: [
          {
            originalName: "documento.png",
            fileName: "documento-detalle.png",
            mimeType: "image/png",
            documentType: "user_document",
            size: 100,
            path: "user-documents/documento-detalle.png"
          }
        ]
      });

      const response = await request(app)
        .get(`/api/users/${user._id}`);

      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");

      const returnedUser = response.body.payload;

      expect(returnedUser._id).to.equal(
        user._id.toString()
      );

      expect(returnedUser.email).to.equal(email);
      expect(returnedUser).to.not.have.property("password");

      // Verificamos que el detalle conserve los documentos.
      expect(returnedUser.documents).to.be.an("array");
      expect(returnedUser.documents).to.have.lengthOf(1);

      const document = returnedUser.documents[0];

      expect(document.originalName).to.equal("documento.png");
      expect(document.fileName).to.equal("documento-detalle.png");
      expect(document.documentType).to.equal("user_document");
      expect(document.mimeType).to.equal("image/png");
      expect(document.size).to.equal(100);

      expect(document.path).to.equal(
        "user-documents/documento-detalle.png"
      );

    } finally {
      await User.deleteMany({ email });
    }
  });

  // TEST 29
  it("debería ordenar los usuarios ascendentemente por ID", async () => {
    const prefix = `sorting.${Date.now()}.${Math.random().toString(36).slice(2)}`;

    const users = Array.from({ length: 5 }, (_, index) => ({
      firstName: "Usuario",
      lastName: "Ordenamiento",
      email: `${prefix}.${index}@ejemplo.com`,
      password: "Test123456",
      role: "customer"
    }));

    const emails = users.map(user => user.email);

    try {
      await User.insertMany(users);

      // Obtenemos el orden esperado directamente desde MongoDB.
      const expectedUsers = await User.find({
        role: "customer"
      })
        .sort({ _id: 1 })
        .limit(5)
        .select("_id")
        .lean();

      const response = await request(app)
        .get("/api/users?role=customer&page=1&limit=5");

      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload).to.have.lengthOf(5);

      const returnedIds = response.body.payload.map(
        user => user._id
      );

      const expectedIds = expectedUsers.map(
        user => user._id.toString()
      );

      expect(returnedIds).to.deep.equal(expectedIds);

      // Comprobamos también el orden ascendente de los IDs.
      expect(returnedIds).to.deep.equal(
        [...returnedIds].sort()
      );

    } finally {
      await User.deleteMany({
        email: { $in: emails }
      });
    }
  });

  // Tests de regresión de seguridad.

  // TEST 30
  it("debería impedir registrar usuarios con documentos enviados directamente", async () => {
    const email = `documents.security.${Date.now()}@ejemplo.com`;

    try {
      const response = await request(app)
        .post("/api/users")
        .send({
          firstName: "Usuario",
          lastName: "Seguridad",
          email,
          password: "Test123456",
          documents: []
        });

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");

      const savedUser = await User.findOne({ email });

      expect(savedUser).to.be.null;

    } finally {
      await User.deleteMany({ email });
    }
  });

  // TEST 31
  it("debería rechazar campos desconocidos al crear un usuario", async () => {
    const email = `unknown.create.${Date.now()}@ejemplo.com`;

    try {
      const response = await request(app)
        .post("/api/users")
        .send({
          firstName: "Usuario",
          lastName: "Seguridad",
          email,
          password: "Test123456",
          unexpectedField: "valor no permitido"
        });

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");

      const savedUser = await User.findOne({ email });

      expect(savedUser).to.be.null;

    } finally {
      await User.deleteMany({ email });
    }
  });

  // TEST 32
  it("debería impedir modificar el rol mediante operadores de MongoDB", async () => {
    const email = `operator.role.${Date.now()}@ejemplo.com`;

    try {
      const user = await User.create({
        firstName: "Usuario",
        lastName: "Seguridad",
        email,
        password: "Test123456",
        role: "customer"
      });

      const response = await request(app)
        .put(`/api/users/${user._id}`)
        .send({
          $set: {
            role: "admin"
          }
        });

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");

      const savedUser = await User.findById(user._id);

      expect(savedUser.role).to.equal("customer");

    } finally {
      await User.deleteMany({ email });
    }
  });

  // TEST 33
  it("debería impedir agregar documentos mediante operadores de MongoDB", async () => {
    const email = `operator.documents.${Date.now()}@ejemplo.com`;

    try {
      const user = await User.create({
        firstName: "Usuario",
        lastName: "Seguridad",
        email,
        password: "Test123456",
        role: "customer"
      });

      const response = await request(app)
        .put(`/api/users/${user._id}`)
        .send({
          $push: {
            documents: {
              originalName: "documento.png",
              fileName: "documento-prueba.png",
              mimeType: "image/png",
              documentType: "user_document",
              size: 100,
              path: "user-documents/documento-prueba.png"
            }
          }
        });

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");

      const savedUser = await User.findById(user._id);

      expect(savedUser.documents).to.be.an("array").that.is.empty;

    } finally {
      await User.deleteMany({ email });
    }
  });

  // TEST 34
  it("debería rechazar campos desconocidos al actualizar un usuario", async () => {
    const email = `unknown.update.${Date.now()}@ejemplo.com`;

    try {
      const user = await User.create({
        firstName: "Usuario",
        lastName: "Original",
        email,
        password: "Test123456",
        role: "customer"
      });

      const response = await request(app)
        .put(`/api/users/${user._id}`)
        .send({
          lastName: "Modificado",
          unexpectedField: "valor no permitido"
        });

      expect(response.status).to.equal(400);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("VALIDATION_ERROR");

      const savedUser = await User.findById(user._id);

      expect(savedUser.lastName).to.equal("Original");

    } finally {
      await User.deleteMany({ email });
    }
  });

  // TEST 35
  it("debería impedir actualizar un usuario con un email ya registrado", async () => {
    const prefix = `duplicate.update.${Date.now()}`;

    const emails = [
      `${prefix}.first@ejemplo.com`,
      `${prefix}.second@ejemplo.com`
    ];

    try {
      const users = await User.insertMany(
        emails.map((email) => ({
          firstName: "Usuario",
          lastName: "Duplicado",
          email,
          password: "Test123456",
          role: "customer"
        }))
      );

      const response = await request(app)
        .put(`/api/users/${users[0]._id}`)
        .send({
          email: emails[1]
        });

      expect(response.status).to.equal(409);
      expect(response.body.status).to.equal("error");
      expect(response.body.code).to.equal("EMAIL_ALREADY_EXISTS");

      const savedUser = await User.findById(users[0]._id);

      expect(savedUser.email).to.equal(emails[0]);

    } finally {
      await User.deleteMany({
        email: { $in: emails }
      });
    }
  });

  // TEST 36
  it("debería normalizar el email al crear un usuario", async () => {
    const email = `normalize.create.${Date.now()}@ejemplo.com`;

    try {
      const response = await request(app)
        .post("/api/users")
        .send({
          firstName: "Usuario",
          lastName: "Normalizacion",
          email: `  ${email.toUpperCase()}  `,
          password: "Test123456"
        });

      expect(response.status).to.equal(201);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload.email).to.equal(email);
      expect(response.body.payload).to.not.have.property("password");

      const savedUser = await User.findOne({ email });

      expect(savedUser).to.not.be.null;
      expect(savedUser.email).to.equal(email);

    } finally {
      await User.deleteMany({ email });
    }
  });

  // TEST 37
  it("debería normalizar el email al actualizar un usuario", async () => {
    const prefix = `normalize.update.${Date.now()}`;

    const originalEmail = `${prefix}.original@ejemplo.com`;
    const updatedEmail = `${prefix}.updated@ejemplo.com`;

    try {
      const user = await User.create({
        firstName: "Usuario",
        lastName: "Normalizacion",
        email: originalEmail,
        password: "Test123456",
        role: "customer"
      });

      const response = await request(app)
        .put(`/api/users/${user._id}`)
        .send({
          email: `  ${updatedEmail.toUpperCase()}  `
        });

      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("success");
      expect(response.body.payload.email).to.equal(updatedEmail);
      expect(response.body.payload).to.not.have.property("password");

      const savedUser = await User.findById(user._id);

      expect(savedUser.email).to.equal(updatedEmail);

    } finally {
      await User.deleteMany({
        email: {
          $in: [originalEmail, updatedEmail]
        }
      });
    }
  });

  // TEST 38
  it("debería impedir registrar emails duplicados en solicitudes concurrentes", async () => {
    const email = `concurrent.email.${Date.now()}@ejemplo.com`;

    const newUser = {
      firstName: "Usuario",
      lastName: "Concurrencia",
      email,
      password: "Test123456"
    };

    try {
      // Garantizar que los índices del modelo estén disponibles.
      await User.init();

      const responses = await Promise.all([
        request(app)
          .post("/api/users")
          .send(newUser),

        request(app)
          .post("/api/users")
          .send(newUser)
      ]);

      const statuses = responses
        .map((response) => response.status)
        .sort((a, b) => a - b);

      expect(statuses).to.deep.equal([201, 409]);

      const successResponse = responses.find(
        (response) => response.status === 201
      );

      const errorResponse = responses.find(
        (response) => response.status === 409
      );

      expect(successResponse.body.status).to.equal("success");
      expect(successResponse.body.payload).to.not.have.property("password");

      expect(errorResponse.body.status).to.equal("error");
      expect(errorResponse.body.code).to.equal("EMAIL_ALREADY_EXISTS");

      const total = await User.countDocuments({ email });

      expect(total).to.equal(1);

    } finally {
      await User.deleteMany({ email });
    }
  });

});