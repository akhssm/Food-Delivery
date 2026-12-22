import express from "express";
import authMiddleware from "../middleware/auth.js";
import { getUserTickets, submitContact } from "../controllers/contactController.js";

const contactRouter = express.Router();

contactRouter.post("/submit", submitContact);
contactRouter.get("/my-tickets", authMiddleware, getUserTickets);

export default contactRouter;
