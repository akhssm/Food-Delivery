import jwt from "jsonwebtoken";
import contactModel from "../models/contactModel.js";

const submitContact = async (req, res) => {
  try {
    const {
      userId = "",
      name,
      email,
      topic = "Order Issue",
      orderId = "",
      details = {},
      message
    } = req.body;

    if (!name || !name.trim() || !email || !email.trim() || !message || !message.trim()) {
      return res.json({ success: false, message: "Name, email, and message are required." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.json({ success: false, message: "Please enter a valid email address." });
    }

    let resolvedUserId = userId || "";
    const token = req.headers?.token;
    if (!resolvedUserId && token && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded?.id) resolvedUserId = decoded.id;
      } catch {
        // Ignore invalid optional token on submit
      }
    }

    const created = await contactModel.create({
      userId: resolvedUserId,
      name: name.trim(),
      email: email.trim(),
      topic: (topic || "Order Issue").trim(),
      orderId: (orderId || "").trim(),
      details: details && typeof details === "object" ? details : {},
      message: message.trim()
    });

    const ticketId = `TMT-${String(created._id).slice(-6).toUpperCase()}`;
    return res.json({
      success: true,
      ticketId,
      ticket: {
        _id: created._id,
        ticketId,
        topic: created.topic,
        orderId: created.orderId,
        details: created.details,
        message: created.message,
        status: created.status,
        createdAt: created.createdAt
      },
      message: "Thanks for reaching out! Our support team received your request."
    });
  } catch (error) {
    console.log(error);
    return res.json({ success: false, message: "Unable to send message right now. Please try again." });
  }
};

const getUserTickets = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.json({ success: false, message: "Not authorized" });
    }
    const rows = await contactModel.find({ userId }).sort({ createdAt: -1 }).limit(15);
    const tickets = rows.map((row) => ({
      _id: row._id,
      ticketId: `TMT-${String(row._id).slice(-6).toUpperCase()}`,
      topic: row.topic,
      orderId: row.orderId,
      details: row.details || {},
      message: row.message,
      status: row.status || "Open",
      createdAt: row.createdAt
    }));
    return res.json({ success: true, data: tickets });
  } catch (error) {
    console.log(error);
    return res.json({ success: false, message: "Unable to load support tickets." });
  }
};

export { submitContact, getUserTickets };
