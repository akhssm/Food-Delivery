import express from "express";
import authMiddleware from "../middleware/auth.js";
import { getUserTickets, listAllTickets, submitContact, updateTicketStatus } from "../controllers/contactController.js";

const contactRouter = express.Router();

contactRouter.post("/submit", submitContact);
contactRouter.get("/my-tickets", authMiddleware, getUserTickets);
contactRouter.get("/list", listAllTickets);
contactRouter.post("/status", updateTicketStatus);

export default contactRouter;
