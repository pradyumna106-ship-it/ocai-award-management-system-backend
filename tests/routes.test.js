import { describe, expect, it } from "vitest";
import app from "../src/app.js";
import { DB_NAME } from "../src/config/constant.js";
import adminRouter from "../src/route/adminRoutes.js";
import authRouter from "../src/route/authRoutes.js";
import awardRouter from "../src/route/awardRoutes.js";
import nominationRouter from "../src/route/nominationRoutes.js";

function getRouteSignatures(router) {
  return router.stack
    .filter((layer) => layer.route)
    .map((layer) => ({
      path: layer.route.path,
      methods: Object.keys(layer.route.methods).sort(),
      handlersCount: layer.route.stack.length,
    }));
}

describe("Backend config and route wiring", () => {
  it("exports expected database name constant", () => {
    expect(DB_NAME).toBe("ocai-awards");
  });

  it("registers auth routes correctly", () => {
    expect(getRouteSignatures(authRouter)).toEqual([
      { path: "/register", methods: ["post"], handlersCount: 1 },
      { path: "/login", methods: ["post"], handlersCount: 1 },
    ]);
  });

  it("registers award routes correctly", () => {
    expect(getRouteSignatures(awardRouter)).toEqual([
      { path: "/", methods: ["get"], handlersCount: 1 },
      { path: "/", methods: ["post"], handlersCount: 1 },
      { path: "/:id", methods: ["patch"], handlersCount: 1 },
      { path: "/:id", methods: ["delete"], handlersCount: 1 },
    ]);
  });

  it("registers protected nomination routes", () => {
    expect(getRouteSignatures(nominationRouter)).toEqual([
      { path: "/", methods: ["post"], handlersCount: 2 },
      { path: "/me", methods: ["get"], handlersCount: 2 },
      { path: "/", methods: ["get"], handlersCount: 2 },
      { path: "/:id", methods: ["get"], handlersCount: 2 },
      { path: "/:id/status", methods: ["patch"], handlersCount: 2 },
    ]);
  });

  it("registers admin routes behind protect and adminOnly router middleware", () => {
    const middlewareLayers = adminRouter.stack.filter((layer) => !layer.route);
    expect(middlewareLayers).toHaveLength(2);
    expect(middlewareLayers.map((layer) => layer.name)).toEqual(["protect", "adminOnly"]);

    expect(getRouteSignatures(adminRouter)).toEqual([
      { path: "/dashboard", methods: ["get"], handlersCount: 1 },
      { path: "/nominations", methods: ["get"], handlersCount: 1 },
      { path: "/nominations/:id/status", methods: ["patch"], handlersCount: 1 },
      { path: "/awards", methods: ["post"], handlersCount: 1 },
      { path: "/awards/:id", methods: ["patch"], handlersCount: 1 },
      { path: "/awards/:id", methods: ["delete"], handlersCount: 1 },
      { path: "/users", methods: ["get"], handlersCount: 1 },
      { path: "/users/:id", methods: ["get"], handlersCount: 1 },
    ]);
  });

  it("mounts healthcheck GET / handler on app", () => {
    const rootLayer = app.router.stack.find((layer) => layer.route?.path === "/");
    expect(rootLayer).toBeDefined();

    let statusCode;
    let body;
    const mockRes = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(data) {
        body = data;
        return this;
      },
    };

    rootLayer.route.stack[0].handle({}, mockRes);
    expect(statusCode).toBe(200);
    expect(body).toEqual({ message: "API Connected Successfully" });
  });
});
