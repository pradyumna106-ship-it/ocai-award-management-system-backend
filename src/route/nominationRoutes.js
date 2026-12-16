import { Router } from "express";
import {
    createNomination,
    getMyNominations,
    getNominationById,
    getNominations,
    updateNominationStatus
} from "../controller/nominationController.js";

import { protect } from "../middleware/authMiddleware.js";
const router = Router();
router.post("/", protect, createNomination);
router.get("/me", protect, getMyNominations);
router.get("/", protect, getNominations);
router.get("/:id", protect, getNominationById);
router.patch("/:id/status", protect, updateNominationStatus);

export default router;