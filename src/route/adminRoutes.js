import { Router } from "express";
import {
    getDashboard,
    getAllNominations,
    updateNominationStatus,
    getAllUsers,
    getUserDetail
} from "../controller/adminController.js";
import { createAward, deleteAward, getAwards, updateAward } from "../controller/awardController.js";
import {
    protect,
    adminOnly
} from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect, adminOnly);

router.get("/dashboard", getDashboard);

router.get("/nominations", getAllNominations);

router.patch(
    "/nominations/:id/status",
    updateNominationStatus
);

router.post("/awards", createAward);

router.patch("/awards/:id", updateAward);

router.delete("/awards/:id", deleteAward);

router.get("/users", getAllUsers);
router.get("/users/:id", getUserDetail);
export default router;