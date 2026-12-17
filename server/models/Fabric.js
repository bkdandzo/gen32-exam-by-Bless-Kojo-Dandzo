import mongoose from "mongoose";

const fabricSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        minlength: 3,
        maxlength: 60,
    },
    price: { type: Number, min: [0, "Price cannot be negative"], default: 0 },
    status: { type: String, enum: ["local", "imported"], default: "local" },
    inStock: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model("Fabric", fabricSchema);
