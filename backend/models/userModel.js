import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  displayName: { type: String, default: "" },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  authProvider: { type: String, enum: ["local", "google"], default: "local" },
  resetOtpHash: { type: String, default: null },
  resetOtpExpires: { type: Date, default: null },
  cartData: { type: Object, default: {} }
}, { minimize: false })

const userModel = mongoose.models.user || mongoose.model("user", userSchema);
export default userModel;
