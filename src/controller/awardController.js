import Award from "../model/Award.js";

// GET /api/awards
export const getAwards = async (req, res) => {
    try {
        const awards = await Award.find();

        res.status(200).json(awards);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /api/admin/awards
export const createAward = async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      eligibilityCriteria,
      isActive,
    } = req.body;

    const award = await Award.create({
      title,
      category,
      description,
      eligibilityCriteria,
      isActive,
    });

    res.status(201).json({
      success: true,
      message: "Award created successfully",
      data: award,
    });

  } catch (error) {
    console.error("Create Award Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// PATCH /api/admin/awards/:id
export const updateAward = async (req, res) => {
    try {
        const award = await Award.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!award) {
            return res.status(404).json({
                message: "Award not found"
            });
        }

        res.status(200).json({
            message: "Award updated successfully",
            award
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE /api/admin/awards/:id
export const deleteAward = async (req, res) => {
    try {
        const award = await Award.findByIdAndDelete(req.params.id);
        if (!award) {
            return res.status(404).json({
                message: "Award not found"
            });
        }
        return res.status(200).json({
            message: "Award deleted successfully",
            award
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};