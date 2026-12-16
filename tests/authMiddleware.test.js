import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import { adminOnly, protect } from "../src/middleware/authMiddleware.js";
import { createMockNext, createMockReq, createMockRes } from "./helpers/mockHttp.js";

describe("authMiddleware", () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    process.env.JWT_SECRET = "test-jwt-secret";
  });

  afterEach(() => {
    process.env.JWT_SECRET = originalSecret;
  });

  describe("protect", () => {
    it("returns 401 when authorization header is missing", () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = createMockNext();

      protect(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Authentication required" });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 401 when bearer token is empty", () => {
      const req = createMockReq({ headers: { authorization: "Bearer" } });
      const res = createMockRes();
      const next = createMockNext();

      protect(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Authentication required" });
      expect(next).not.toHaveBeenCalled();
    });

    it("attaches decoded payload to req.user and calls next for a valid token", () => {
      const decoded = { id: "user-123", role: "user" };
      const verifySpy = vi.spyOn(jwt, "verify").mockReturnValue(decoded);
      const req = createMockReq({ headers: { authorization: "Bearer valid-token" } });
      const res = createMockRes();
      const next = createMockNext();

      protect(req, res, next);

      expect(verifySpy).toHaveBeenCalledWith("valid-token", "test-jwt-secret");
      expect(req.user).toEqual(decoded);
      expect(next).toHaveBeenCalledTimes(1);
      expect(res.status).not.toHaveBeenCalled();
    });

    it("returns 401 when token verification fails", () => {
      vi.spyOn(jwt, "verify").mockImplementation(() => {
        throw new Error("jwt expired");
      });
      const req = createMockReq({ headers: { authorization: "Bearer expired-token" } });
      const res = createMockRes();
      const next = createMockNext();

      protect(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid or expired token" });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("adminOnly", () => {
    it("returns 403 when req.user is missing", () => {
      const req = createMockReq();
      const res = createMockRes();
      const next = createMockNext();

      adminOnly(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: "Admin access only" });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 403 when user role is not admin", () => {
      const req = createMockReq({ user: { id: "u1", role: "user" } });
      const res = createMockRes();
      const next = createMockNext();

      adminOnly(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: "Admin access only" });
      expect(next).not.toHaveBeenCalled();
    });

    it("calls next when user role is admin", () => {
      const req = createMockReq({ user: { id: "a1", role: "admin" } });
      const res = createMockRes();
      const next = createMockNext();

      adminOnly(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(res.status).not.toHaveBeenCalled();
    });
  });
});
