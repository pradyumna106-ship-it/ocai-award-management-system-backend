import { describe, expect, it, vi } from "vitest";
import Award from "../src/model/Award.js";
import {
  createAward,
  deleteAward,
  getAwards,
  updateAward,
} from "../src/controller/awardController.js";
import { createMockReq, createMockRes } from "./helpers/mockHttp.js";

describe("awardController", () => {
  describe("getAwards", () => {
    it("returns 200 with all awards", async () => {
      const awards = [{ _id: "a1", title: "Young Innovator" }];
      vi.spyOn(Award, "find").mockResolvedValue(awards);

      const req = createMockReq();
      const res = createMockRes();

      await getAwards(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(awards);
    });

    it("returns 500 when fetching awards fails", async () => {
      vi.spyOn(Award, "find").mockRejectedValue(new Error("Query error"));

      const req = createMockReq();
      const res = createMockRes();

      await getAwards(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Query error" });
    });
  });

  describe("createAward", () => {
    it("creates an award and returns 201 with success payload", async () => {
      const payload = {
        title: "Community Champion",
        category: "Impact",
        description: "Recognizes community leaders",
        eligibilityCriteria: "Open to all residents",
        isActive: true,
      };
      const created = { _id: "a2", ...payload };
      vi.spyOn(Award, "create").mockResolvedValue(created);

      const req = createMockReq({ body: payload });
      const res = createMockRes();

      await createAward(req, res);

      expect(Award.create).toHaveBeenCalledWith(payload);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Award created successfully",
        data: created,
      });
    });

    it("returns 500 with success false when creation fails", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.spyOn(Award, "create").mockRejectedValue(new Error("Validation failed"));

      const req = createMockReq({ body: { title: "" } });
      const res = createMockRes();

      await createAward(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Validation failed",
      });
    });
  });

  describe("updateAward", () => {
    it("returns 404 when award does not exist", async () => {
      vi.spyOn(Award, "findByIdAndUpdate").mockResolvedValue(null);

      const req = createMockReq({
        params: { id: "missing-id" },
        body: { title: "Updated Title" },
      });
      const res = createMockRes();

      await updateAward(req, res);

      expect(Award.findByIdAndUpdate).toHaveBeenCalledWith(
        "missing-id",
        { title: "Updated Title" },
        { new: true, runValidators: true }
      );
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Award not found" });
    });

    it("returns 200 with updated award when found", async () => {
      const updated = { _id: "a1", title: "Updated Title" };
      vi.spyOn(Award, "findByIdAndUpdate").mockResolvedValue(updated);

      const req = createMockReq({
        params: { id: "a1" },
        body: { title: "Updated Title" },
      });
      const res = createMockRes();

      await updateAward(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Award updated successfully",
        award: updated,
      });
    });

    it("returns 500 when update fails", async () => {
      vi.spyOn(Award, "findByIdAndUpdate").mockRejectedValue(new Error("Cast error"));

      const req = createMockReq({ params: { id: "bad-id" }, body: {} });
      const res = createMockRes();

      await updateAward(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Cast error" });
    });
  });

  describe("deleteAward", () => {
    it("returns 404 when award to delete is not found", async () => {
      vi.spyOn(Award, "findByIdAndDelete").mockResolvedValue(null);

      const req = createMockReq({ params: { id: "missing-id" } });
      const res = createMockRes();

      await deleteAward(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Award not found" });
    });

    it("returns 200 with deleted award when found", async () => {
      const deleted = { _id: "a1", title: "Legacy Award" };
      vi.spyOn(Award, "findByIdAndDelete").mockResolvedValue(deleted);

      const req = createMockReq({ params: { id: "a1" } });
      const res = createMockRes();

      await deleteAward(req, res);

      expect(Award.findByIdAndDelete).toHaveBeenCalledWith("a1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Award deleted successfully",
        award: deleted,
      });
    });

    it("returns 500 when deletion throws", async () => {
      vi.spyOn(Award, "findByIdAndDelete").mockRejectedValue(new Error("Delete failed"));

      const req = createMockReq({ params: { id: "a1" } });
      const res = createMockRes();

      await deleteAward(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Delete failed" });
    });
  });
});
