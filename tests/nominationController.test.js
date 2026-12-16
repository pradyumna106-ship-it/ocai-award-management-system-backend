import { describe, expect, it, vi } from "vitest";
import Nomination from "../src/model/Nomination.js";
import {
  createNomination,
  getMyNominations,
  getNominationById,
  getNominations,
  updateNominationStatus,
} from "../src/controller/nominationController.js";
import { createMockReq, createMockRes } from "./helpers/mockHttp.js";

describe("nominationController", () => {
  describe("createNomination", () => {
    it("creates a nomination for the authenticated user and returns 201", async () => {
      const created = {
        _id: "n1",
        user: "user-1",
        award: "award-1",
        nomineeName: "Grace Hopper",
        reason: "Pioneered compilers",
      };
      vi.spyOn(Nomination, "create").mockResolvedValue(created);

      const req = createMockReq({
        user: { id: "user-1" },
        body: {
          award: "award-1",
          nomineeName: "Grace Hopper",
          reason: "Pioneered compilers",
        },
      });
      const res = createMockRes();

      await createNomination(req, res);

      expect(Nomination.create).toHaveBeenCalledWith({
        user: "user-1",
        award: "award-1",
        nomineeName: "Grace Hopper",
        reason: "Pioneered compilers",
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "Nomination submitted successfully",
        nomination: created,
      });
    });

    it("returns 500 when creating nomination fails", async () => {
      vi.spyOn(Nomination, "create").mockRejectedValue(new Error("Missing field"));

      const req = createMockReq({
        user: { id: "user-1" },
        body: { award: "award-1" },
      });
      const res = createMockRes();

      await createNomination(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Missing field" });
    });
  });

  describe("getNominations", () => {
    it("populates user and award fields and returns 200", async () => {
      vi.spyOn(console, "log").mockImplementation(() => {});
      const nominations = [{ _id: "n1", nomineeName: "Grace Hopper" }];
      const secondPopulate = vi.fn().mockResolvedValue(nominations);
      const firstPopulate = vi.fn().mockReturnValue({ populate: secondPopulate });
      vi.spyOn(Nomination, "find").mockReturnValue({ populate: firstPopulate });

      const req = createMockReq();
      const res = createMockRes();

      await getNominations(req, res);

      expect(Nomination.find).toHaveBeenCalledWith();
      expect(firstPopulate).toHaveBeenCalledWith({ path: "user", select: "name email" });
      expect(secondPopulate).toHaveBeenCalledWith({ path: "award", select: "title" });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(nominations);
    });

    it("returns 500 when query fails", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.spyOn(Nomination, "find").mockImplementation(() => {
        throw new Error("Find failed");
      });

      const req = createMockReq();
      const res = createMockRes();

      await getNominations(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Find failed" });
    });
  });

  describe("getNominationById", () => {
    it("returns 200 with populated nomination", async () => {
      const nomination = { _id: "n1", nomineeName: "Alan Turing" };
      const populate = vi.fn().mockResolvedValue(nomination);
      vi.spyOn(Nomination, "findById").mockReturnValue({ populate });

      const req = createMockReq({ params: { id: "n1" } });
      const res = createMockRes();

      await getNominationById(req, res);

      expect(Nomination.findById).toHaveBeenCalledWith("n1");
      expect(populate).toHaveBeenCalledWith("award", "title description");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(nomination);
    });

    it("returns 500 when findById throws", async () => {
      vi.spyOn(Nomination, "findById").mockImplementation(() => {
        throw new Error("Invalid ID");
      });

      const req = createMockReq({ params: { id: "bad" } });
      const res = createMockRes();

      await getNominationById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid ID" });
    });
  });

  describe("updateNominationStatus", () => {
    it("returns 400 for an invalid status", async () => {
      const updateSpy = vi.spyOn(Nomination, "findByIdAndUpdate");
      const req = createMockReq({
        params: { id: "n1" },
        body: { status: "accepted" },
      });
      const res = createMockRes();

      await updateNominationStatus(req, res);

      expect(updateSpy).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid nomination status" });
    });

    it("returns 404 when nomination does not exist", async () => {
      const populate = vi.fn().mockResolvedValue(null);
      vi.spyOn(Nomination, "findByIdAndUpdate").mockReturnValue({ populate });

      const req = createMockReq({
        params: { id: "missing" },
        body: { status: "approved" },
      });
      const res = createMockRes();

      await updateNominationStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Nomination not found" });
    });

    it("updates status and returns 200 for valid status", async () => {
      const updated = { _id: "n1", status: "rejected" };
      const populate = vi.fn().mockResolvedValue(updated);
      vi.spyOn(Nomination, "findByIdAndUpdate").mockReturnValue({ populate });

      const req = createMockReq({
        params: { id: "n1" },
        body: { status: "rejected" },
      });
      const res = createMockRes();

      await updateNominationStatus(req, res);

      expect(Nomination.findByIdAndUpdate).toHaveBeenCalledWith(
        "n1",
        { status: "rejected" },
        { new: true, runValidators: true }
      );
      expect(populate).toHaveBeenCalledWith("award", "title description");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Nomination status updated successfully",
        nomination: updated,
      });
    });

    it("returns 500 when update throws", async () => {
      vi.spyOn(Nomination, "findByIdAndUpdate").mockImplementation(() => {
        throw new Error("Update failed");
      });

      const req = createMockReq({
        params: { id: "n1" },
        body: { status: "pending" },
      });
      const res = createMockRes();

      await updateNominationStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Update failed" });
    });
  });

  describe("getMyNominations", () => {
    it("returns nominations belonging to req.user.id", async () => {
      const mine = [{ _id: "n1", user: "user-1" }];
      const populate = vi.fn().mockResolvedValue(mine);
      vi.spyOn(Nomination, "find").mockReturnValue({ populate });

      const req = createMockReq({ user: { id: "user-1" } });
      const res = createMockRes();

      await getMyNominations(req, res);

      expect(Nomination.find).toHaveBeenCalledWith({ user: "user-1" });
      expect(populate).toHaveBeenCalledWith("award", "title description");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mine);
    });

    it("returns 500 when fetching user nominations fails", async () => {
      vi.spyOn(Nomination, "find").mockImplementation(() => {
        throw new Error("DB error");
      });

      const req = createMockReq({ user: { id: "user-1" } });
      const res = createMockRes();

      await getMyNominations(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "DB error" });
    });
  });
});
