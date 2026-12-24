import express from "express";
import authMiddleware from "../middleware/auth.js";
import adminAuthMiddleware from "../middleware/adminAuth.js";
import { getUserTickets, listAllTickets, submitContact, updateTicketStatus } from "../controllers/contactController.js";

const contactRouter = express.Router();

contactRouter.post("/submit", submitContact);
contactRouter.get("/my-tickets", authMiddleware, getUserTickets);
contactRouter.get("/list", adminAuthMiddleware, listAllTickets);
contactRouter.post("/status", adminAuthMiddleware, updateTicketStatus);

export default contactRouter;
