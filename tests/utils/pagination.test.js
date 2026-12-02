import { expect } from "chai";

import { validatePagination } from "../../src/utils/pagination.js";
import AppError from "../../src/utils/errors.js";

describe("Pagination Utils", () => {

  // TEST 1
  it("debería utilizar los valores predeterminados", () => {
    const result = validatePagination();

    expect(result).to.deep.equal({
      page: 1,
      limit: 10
    });
  });

  // TEST 2
  it("debería aceptar parámetros numéricos válidos", () => {
    const result = validatePagination({
      page: 2,
      limit: 20
    });

    expect(result).to.deep.equal({
      page: 2,
      limit: 20
    });
  });

  // TEST 3
  it("debería convertir strings numéricos en números", () => {
    const result = validatePagination({
      page: "3",
      limit: "25"
    });

    expect(result).to.deep.equal({
      page: 3,
      limit: 25
    });
  });

  // TEST 4
  it("debería aceptar parámetros parciales", () => {
    expect(
      validatePagination({ page: "2" })
    ).to.deep.equal({
      page: 2,
      limit: 10
    });

    expect(
      validatePagination({ limit: "50" })
    ).to.deep.equal({
      page: 1,
      limit: 50
    });
  });

  // TEST 5
  it("debería aceptar el límite máximo permitido", () => {
    const result = validatePagination({
      limit: 100
    });

    expect(result.limit).to.equal(100);
  });

  // TEST 6
  it("debería rechazar límites fuera del rango permitido", () => {
    const invalidLimits = [0, -1, 101, 1000, 2.5];

    for (const limit of invalidLimits) {
      expect(() => {
        validatePagination({ limit });
      }).to.throw(AppError);
    }
  });

  // TEST 7
  it("debería rechazar números de página inválidos", () => {
    const invalidPages = [0, -1, 1.5, NaN, Infinity];

    for (const page of invalidPages) {
      expect(() => {
        validatePagination({ page });
      }).to.throw(AppError);
    }
  });

  // TEST 8
  it("debería rechazar formatos numéricos no permitidos", () => {
    const invalidValues = [
      "1e2",
      "0x10",
      "2.0",
      "hola",
      "",
      " ",
      " 2 ",
      "+2"
    ];

    for (const value of invalidValues) {
      expect(() => {
        validatePagination({ page: value });
      }).to.throw(AppError);

      expect(() => {
        validatePagination({ limit: value });
      }).to.throw(AppError);
    }
  });

  // TEST 9
  it("debería rechazar arrays, objetos y valores booleanos", () => {
    const invalidValues = [
      ["1", "2"],
      ["1"],
      [],
      {},
      { value: 1 },
      { toString: "1" },
      true,
      false
    ];

    for (const value of invalidValues) {
      expect(() => {
        validatePagination({ page: value });
      }).to.throw(AppError);

      expect(() => {
        validatePagination({ limit: value });
      }).to.throw(AppError);
    }
  });

  // TEST 10
  it("debería rechazar números superiores al entero seguro", () => {
    expect(() => {
      validatePagination({
        page: Number.MAX_SAFE_INTEGER + 1
      });
    }).to.throw(AppError);
  });

  // TEST 11
  it("debería rechazar desplazamientos superiores al entero seguro", () => {
    expect(() => {
      validatePagination({
        page: Number.MAX_SAFE_INTEGER,
        limit: 100
      });
    }).to.throw(AppError);
  });

});