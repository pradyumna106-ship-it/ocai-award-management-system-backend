import Nomination from "../model/Nomination.js";
import User from "../model/User.js";
import Award from "../model/Award.js";

// GET /api/admin/dashboard
export const getDashboard = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({
            role: "user"
        });

        const totalAwards = await Award.countDocuments();

        const totalNominations =
            await Nomination.countDocuments();

        const pendingNominations =
            await Nomination.countDocuments({
                status: "pending"
            });
        const approvedNominations =
            await Nomination.countDocuments({
                status: "approved"
            });
        const rejectedNominations =
            await Nomination.countDocuments({
                status: "rejected"
            });

        res.status(200).json({
            totalUsers,
            totalAwards,
            totalNominations,
            pendingNominations,
            approvedNominations,
            rejectedNominations
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/admin/nominations
export const getAllNominations = async (req, res) => {
    try {
        const nominations = await Nomination.find();

        res.status(200).json(nominations);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// PATCH /api/admin/nominations/:id/status
export const updateNominationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["pending", "approved", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid nomination status"
            });
        }

        const nomination = await Nomination.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!nomination) {
            return res.status(404).json({
                message: "Nomination not found"
            });
        }

        res.status(200).json({
            message: "Nomination status updated",
            nomination
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/admin/users
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ role: "user" })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json(users);

    } catch (error) {
        console.error("Get All Users Error:", error);
        res.status(500).json({
            message: error.message
        });
    }
};

// GET /api/admin/users/:id
export const getUserDetail = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({ user });

    } catch (error) {
        console.error("Get User Detail Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};
