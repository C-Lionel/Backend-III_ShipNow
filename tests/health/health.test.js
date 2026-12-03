import { expect } from "chai";
import request from "supertest";

import app from "../../src/app.js";

describe("Health API", () => {

  it("debería devolver el estado y la información de la aplicación", async () => {
    const response = await request(app)
      .get("/api/health");

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("ok");
    expect(response.body.environment).to.equal("test");

    expect(response.body.uptime).to.be.a("number");
    expect(response.body.uptime).to.be.at.least(0);

    expect(response.body.timestamp).to.be.a("string");
    expect(
      Number.isNaN(Date.parse(response.body.timestamp))
    ).to.equal(false);
  });

});