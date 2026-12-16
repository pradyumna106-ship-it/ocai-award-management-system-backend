import mongoose from "mongoose";

const nominationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    award: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "awards",
        required: true
    },
    nomineeName: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    }
}, { timestamps: true });

const Nomination = mongoose.model("nominations", nominationSchema);
export default Nomination;