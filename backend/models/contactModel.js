import mongoose from "mongoose";

const contactSchema = new mongoose.Schema({
  userId: { type: String, default: "" },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true },
  topic: { type: String, default: "Order Issue", trim: true },
  orderId: { type: String, default: "", trim: true },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  message: { type: String, required: true, trim: true },
  status: { type: String, default: "Open" },
  createdAt: { type: Date, default: Date.now }
});

const contactModel = mongoose.models.contact || mongoose.model("contact", contactSchema);
export default contactModel;
