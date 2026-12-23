import mongoose from "mongoose";

const foodSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, required: true },
    category: { type: String, required: true },
    veg: { type: Boolean, default: true },
    flavour: { type: String, default: "" },
    rating: { type: Number, default: 4.5 }
});

const foodModel = mongoose.models.food || mongoose.model("food", foodSchema);

export default foodModel;
