import User from "../model/User.js";
import Nomination from "../model/Nomination.js";
// POST /api/nominations
export const createNomination = async (req, res) => {
    try {
        const { award, nomineeName, reason } = req.body;

        const nomination = await Nomination.create({
            user: req.user.id,
            award,
            nomineeName,
            reason
        });

        res.status(201).json({
            message: "Nomination submitted successfully",
            nomination
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getNominations = async (req, res) => {
    try {
        const nominations = await Nomination.find()
            .populate({
                path: "user",
                select: "name email"
            })
            .populate({
                path: "award",
                select: "title"
            });

        console.log("Populated nominations:", JSON.stringify(nominations, null, 2));

        res.status(200).json(nominations);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

export const getNominationById = async (req, res) => {
    try {
        const nomination = await Nomination.findById(req.params.id).populate("award", "title description");
        res.status(200).json(nomination);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
export const updateNominationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        // Validate status
        const allowedStatuses = ["pending", "approved", "rejected"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid nomination status"
            });
        }

        const nomination = await Nomination.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        ).populate("award", "title description");

        if (!nomination) {
            return res.status(404).json({
                message: "Nomination not found"
            });
        }

        return res.status(200).json({
            message: "Nomination status updated successfully",
            nomination
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
// GET /api/nominations/me
export const getMyNominations = async (req, res) => {
    try {
        const nominations = await Nomination.find({
            user: req.user.id
        }).populate("award", "title description");

        res.status(200).json(nominations);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};