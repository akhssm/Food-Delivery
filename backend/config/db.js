import mongoose from "mongoose";

export const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/food-delivery";
    try {
        await mongoose.connect(mongoUri);
        console.log("DB connected");
    } catch (error) {
        console.error("DB connection error:", error.message);
        throw error;
    }
}