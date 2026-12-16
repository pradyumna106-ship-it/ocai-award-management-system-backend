import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../src/model/User.js";
import { login, register } from "../src/controller/authController.js";
import { createMockReq, createMockRes } from "./helpers/mockHttp.js";

describe("authController", () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    process.env.JWT_SECRET = "test-jwt-secret";
  });

  afterEach(() => {
    process.env.JWT_SECRET = originalSecret;
  });

  describe("register", () => {
    it("returns 400 if user email already exists", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue({ _id: "existing-id", email: "ada@example.com" });
      const createSpy = vi.spyOn(User, "create");

      const req = createMockReq({
        body: { name: "Ada", email: "ada@example.com", password: "password123", role: "user" },
      });
      const res = createMockRes();

      await register(req, res);

      expect(User.findOne).toHaveBeenCalledWith({ email: "ada@example.com" });
      expect(createSpy).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "User already exists" });
    });

    it("creates a user and returns 201 with sanitized user payload", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue(null);
      vi.spyOn(User, "create").mockResolvedValue({
        _id: "user-1",
        name: "Ada Lovelace",
        email: "ada@example.com",
        role: "user",
        password: "hashed-password",
      });

      const req = createMockReq({
        body: {
          name: "Ada Lovelace",
          email: "ada@example.com",
          password: "password123",
          role: "user",
        },
      });
      const res = createMockRes();

      await register(req, res);

      expect(User.create).toHaveBeenCalledWith({
        name: "Ada Lovelace",
        email: "ada@example.com",
        password: "password123",
        role: "user",
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "Registration successful",
        user: {
          id: "user-1",
          name: "Ada Lovelace",
          email: "ada@example.com",
          role: "user",
        },
      });
    });

    it("returns 500 when database throws during registration", async () => {
      vi.spyOn(User, "findOne").mockRejectedValue(new Error("DB failure"));

      const req = createMockReq({
        body: { name: "Ada", email: "ada@example.com", password: "password123" },
      });
      const res = createMockRes();

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "DB failure" });
    });
  });

  describe("login", () => {
    it("returns 404 when user is not found", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue(null);

      const req = createMockReq({
        body: { email: "missing@example.com", password: "password123" },
      });
      const res = createMockRes();

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });

    it("returns 401 when password does not match", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue({
        _id: "user-1",
        email: "ada@example.com",
        password: "hashed-password",
      });
      vi.spyOn(bcrypt, "compare").mockResolvedValue(false);

      const req = createMockReq({
        body: { email: "ada@example.com", password: "wrong-password" },
      });
      const res = createMockRes();

      await login(req, res);

      expect(bcrypt.compare).toHaveBeenCalledWith("wrong-password", "hashed-password");
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid credentials" });
    });

    it("returns 200 with JWT token and user details when credentials are valid", async () => {
      vi.spyOn(User, "findOne").mockResolvedValue({
        _id: "user-1",
        name: "Ada Lovelace",
        email: "ada@example.com",
        role: "admin",
        password: "hashed-password",
      });
      vi.spyOn(bcrypt, "compare").mockResolvedValue(true);
      const signSpy = vi.spyOn(jwt, "sign").mockReturnValue("signed-jwt-token");

      const req = createMockReq({
        body: { email: "ada@example.com", password: "password123" },
      });
      const res = createMockRes();

      await login(req, res);

      expect(signSpy).toHaveBeenCalledWith(
        { id: "user-1", role: "admin" },
        "test-jwt-secret",
        { expiresIn: "1d" }
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Login successful",
        token: "signed-jwt-token",
        user: {
          id: "user-1",
          name: "Ada Lovelace",
          email: "ada@example.com",
          role: "admin",
        },
      });
    });

    it("returns 500 when login throws an unexpected error", async () => {
      vi.spyOn(User, "findOne").mockRejectedValue(new Error("Database offline"));

      const req = createMockReq({
        body: { email: "ada@example.com", password: "password123" },
      });
      const res = createMockRes();

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Database offline" });
    });
  });
});
