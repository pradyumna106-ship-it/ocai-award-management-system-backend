import { Router } from "express";
import { createAward, deleteAward, getAwards, updateAward } from "../controller/awardController.js";
const router = Router();
router.get("/", getAwards);
router.post("/", createAward);
router.patch("/:id", updateAward);
router.delete("/:id", deleteAward);

export default router;