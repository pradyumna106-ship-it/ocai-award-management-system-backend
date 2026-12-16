import { describe, expect, it, vi } from "vitest";
import Award from "../src/model/Award.js";
import Nomination from "../src/model/Nomination.js";
import User from "../src/model/User.js";
import {
  getAllNominations,
  getAllUsers,
  getDashboard,
  getUserDetail,
  updateNominationStatus,
} from "../src/controller/adminController.js";
import { createMockReq, createMockRes } from "./helpers/mockHttp.js";

describe("adminController", () => {
  describe("getDashboard", () => {
    it("returns aggregated counts across users, awards, and nominations", async () => {
      vi.spyOn(User, "countDocuments").mockResolvedValue(12);
      vi.spyOn(Award, "countDocuments").mockResolvedValue(5);
      vi.spyOn(Nomination, "countDocuments")
        .mockResolvedValueOnce(20)
        .mockResolvedValueOnce(8)
        .mockResolvedValueOnce(9)
        .mockResolvedValueOnce(3);

      const req = createMockReq();
      const res = createMockRes();

      await getDashboard(req, res);

      expect(User.countDocuments).toHaveBeenCalledWith({ role: "user" });
      expect(Award.countDocuments).toHaveBeenCalledWith();
      expect(Nomination.countDocuments).toHaveBeenNthCalledWith(1);
      expect(Nomination.countDocuments).toHaveBeenNthCalledWith(2, { status: "pending" });
      expect(Nomination.countDocuments).toHaveBeenNthCalledWith(3, { status: "approved" });
      expect(Nomination.countDocuments).toHaveBeenNthCalledWith(4, { status: "rejected" });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        totalUsers: 12,
        totalAwards: 5,
        totalNominations: 20,
        pendingNominations: 8,
        approvedNominations: 9,
        rejectedNominations: 3,
      });
    });

    it("returns 500 when counting documents fails", async () => {
      vi.spyOn(User, "countDocuments").mockRejectedValue(new Error("Count failed"));

      const req = createMockReq();
      const res = createMockRes();

      await getDashboard(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Count failed" });
    });
  });

  describe("getAllNominations", () => {
    it("returns 200 with all nominations", async () => {
      const list = [{ _id: "n1" }, { _id: "n2" }];
      vi.spyOn(Nomination, "find").mockResolvedValue(list);

      const req = createMockReq();
      const res = createMockRes();

      await getAllNominations(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(list);
    });

    it("returns 500 when Nomination.find fails", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.spyOn(Nomination, "find").mockRejectedValue(new Error("Find failed"));

      const req = createMockReq();
      const res = createMockRes();

      await getAllNominations(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Find failed" });
    });
  });

  describe("updateNominationStatus", () => {
    it("returns 400 when status is invalid", async () => {
      const updateSpy = vi.spyOn(Nomination, "findByIdAndUpdate");

      const req = createMockReq({
        params: { id: "n1" },
        body: { status: "unknown" },
      });
      const res = createMockRes();

      await updateNominationStatus(req, res);

      expect(updateSpy).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid nomination status" });
    });

    it("returns 404 when nomination is not found", async () => {
      vi.spyOn(Nomination, "findByIdAndUpdate").mockResolvedValue(null);

      const req = createMockReq({
        params: { id: "missing" },
        body: { status: "approved" },
      });
      const res = createMockRes();

      await updateNominationStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Nomination not found" });
    });

    it("updates status and returns 200", async () => {
      const updated = { _id: "n1", status: "approved" };
      vi.spyOn(Nomination, "findByIdAndUpdate").mockResolvedValue(updated);

      const req = createMockReq({
        params: { id: "n1" },
        body: { status: "approved" },
      });
      const res = createMockRes();

      await updateNominationStatus(req, res);

      expect(Nomination.findByIdAndUpdate).toHaveBeenCalledWith(
        "n1",
        { status: "approved" },
        { new: true, runValidators: true }
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Nomination status updated",
        nomination: updated,
      });
    });

    it("returns 500 on unexpected error", async () => {
      vi.spyOn(Nomination, "findByIdAndUpdate").mockRejectedValue(new Error("DB error"));

      const req = createMockReq({
        params: { id: "n1" },
        body: { status: "rejected" },
      });
      const res = createMockRes();

      await updateNominationStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "DB error" });
    });
  });

  describe("getAllUsers", () => {
    it("queries non-admin users, excludes passwords, sorts newest first", async () => {
      const users = [{ _id: "u1", name: "Ada" }];
      const sort = vi.fn().mockResolvedValue(users);
      const select = vi.fn().mockReturnValue({ sort });
      vi.spyOn(User, "find").mockReturnValue({ select });

      const req = createMockReq();
      const res = createMockRes();

      await getAllUsers(req, res);

      expect(User.find).toHaveBeenCalledWith({ role: "user" });
      expect(select).toHaveBeenCalledWith("-password");
      expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(users);
    });

    it("returns 500 when User.find throws", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.spyOn(User, "find").mockImplementation(() => {
        throw new Error("Users query failed");
      });

      const req = createMockReq();
      const res = createMockRes();

      await getAllUsers(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Users query failed" });
    });
  });

  describe("getUserDetail", () => {
    it("returns 404 when user is not found", async () => {
      const select = vi.fn().mockResolvedValue(null);
      vi.spyOn(User, "findById").mockReturnValue({ select });

      const req = createMockReq({ params: { id: "missing" } });
      const res = createMockRes();

      await getUserDetail(req, res);

      expect(User.findById).toHaveBeenCalledWith("missing");
      expect(select).toHaveBeenCalledWith("-password");
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });

    it("returns 200 with user object when found", async () => {
      const user = { _id: "u1", name: "Ada", email: "ada@example.com" };
      const select = vi.fn().mockResolvedValue(user);
      vi.spyOn(User, "findById").mockReturnValue({ select });

      const req = createMockReq({ params: { id: "u1" } });
      const res = createMockRes();

      await getUserDetail(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ user });
    });

    it("returns 500 when findById throws", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.spyOn(User, "findById").mockImplementation(() => {
        throw new Error("Lookup error");
      });

      const req = createMockReq({ params: { id: "bad" } });
      const res = createMockRes();

      await getUserDetail(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Lookup error" });
    });
  });
});
