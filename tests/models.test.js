import { describe, expect, it, vi } from "vitest";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import Award from "../src/model/Award.js";
import Nomination from "../src/model/Nomination.js";
import User from "../src/model/User.js";

describe("Mongoose Models", () => {
  describe("User model", () => {
    it("defaults role to 'user' and validates required fields", async () => {
      const user = new User({
        name: "Ada Lovelace",
        email: "ada@example.com",
        password: "plain-password",
      });

      expect(user.role).toBe("user");
      await expect(user.validate()).resolves.toBeUndefined();
    });

    it("rejects invalid roles and missing required fields", async () => {
      const invalidUser = new User({ role: "superadmin" });
      let error;
      try {
        await invalidUser.validate();
      } catch (err) {
        error = err;
      }

      expect(error).toBeDefined();
      expect(error.errors.name).toBeDefined();
      expect(error.errors.email).toBeDefined();
      expect(error.errors.password).toBeDefined();
      expect(error.errors.role).toBeDefined();
    });

    it("compares candidate password against stored hash", async () => {
      const compareSpy = vi.spyOn(bcrypt, "compare").mockResolvedValue(true);
      const user = new User({
        name: "Ada",
        email: "ada@example.com",
        password: "hashed-password",
      });

      const matches = await user.comparePassword("plain-password");

      expect(compareSpy).toHaveBeenCalledWith("plain-password", "hashed-password");
      expect(matches).toBe(true);
    });

    it("hashes password in pre-save hook only when password is modified", async () => {
      const hashSpy = vi.spyOn(bcrypt, "hash").mockResolvedValue("hashed-secret");
      const preSaveHooks = User.schema.s.hooks._pres.get("save");
      const passwordHook = preSaveHooks.find((hook) =>
        hook.fn.toString().includes('isModified("password")')
      )?.fn;

      expect(passwordHook).toBeTypeOf("function");

      const user = new User({
        name: "Ada",
        email: "ada@example.com",
        password: "secret-password",
      });

      await passwordHook.call(user);
      expect(hashSpy).toHaveBeenCalledWith("secret-password", 10);
      expect(user.password).toBe("hashed-secret");

      hashSpy.mockClear();
      vi.spyOn(user, "isModified").mockReturnValue(false);
      await passwordHook.call(user);
      expect(hashSpy).not.toHaveBeenCalled();
    });
  });

  describe("Award model", () => {
    it("defaults isActive to true and trims string fields", async () => {
      const award = new Award({
        title: "  Young Innovator  ",
        category: "  Technology  ",
        description: "  For bold ideas  ",
        eligibilityCriteria: "  Under 30  ",
      });

      expect(award.isActive).toBe(true);
      expect(award.title).toBe("Young Innovator");
      expect(award.category).toBe("Technology");
      expect(award.description).toBe("For bold ideas");
      expect(award.eligibilityCriteria).toBe("Under 30");
      await expect(award.validate()).resolves.toBeUndefined();
    });

    it("requires title, category, description, and eligibilityCriteria", async () => {
      let error;
      try {
        await new Award({}).validate();
      } catch (err) {
        error = err;
      }

      expect(error).toBeDefined();
      expect(error.errors.title).toBeDefined();
      expect(error.errors.category).toBeDefined();
      expect(error.errors.description).toBeDefined();
      expect(error.errors.eligibilityCriteria).toBeDefined();
    });
  });

  describe("Nomination model", () => {
    it("defaults status to 'pending' and validates valid nomination", async () => {
      const nomination = new Nomination({
        user: new mongoose.Types.ObjectId(),
        award: new mongoose.Types.ObjectId(),
        nomineeName: "Grace Hopper",
        reason: "Built the first compiler",
      });

      expect(nomination.status).toBe("pending");
      await expect(nomination.validate()).resolves.toBeUndefined();
    });

    it("rejects invalid status values and missing required fields", async () => {
      let error;
      try {
        await new Nomination({ status: "accepted" }).validate();
      } catch (err) {
        error = err;
      }

      expect(error).toBeDefined();
      expect(error.errors.user).toBeDefined();
      expect(error.errors.award).toBeDefined();
      expect(error.errors.nomineeName).toBeDefined();
      expect(error.errors.reason).toBeDefined();
      expect(error.errors.status).toBeDefined();
    });
  });
});
