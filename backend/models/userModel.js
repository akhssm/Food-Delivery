import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  displayName: { type: String, default: "" },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  profileImage: { type: String, default: "" },
  phone: { type: String, default: "" },
  dietaryPreference: { type: String, enum: ["All", "Pure Veg", "Non-Veg"], default: "All" },
  address: {
    street: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    zipcode: { type: String, default: "" },
    country: { type: String, default: "" }
  },
  deliveryNote: { type: String, default: "" },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  authProvider: { type: String, enum: ["local", "google"], default: "local" },
  resetOtpHash: { type: String, default: null },
  resetOtpExpires: { type: Date, default: null },
  cartData: { type: Object, default: {} }
}, { minimize: false });

const userModel = mongoose.models.user || mongoose.model("user", userSchema);
export default userModel;
