import express from "express";
import { addFood, listFood, removeFood, updateFood } from "../controllers/foodController.js";
import adminAuthMiddleware from "../middleware/adminAuth.js";
import multer from "multer";

const foodRouter = express.Router();

const storage = multer.diskStorage({
  destination: "uploads",
  filename: (req, file, cb) => {
    return cb(null, `${Date.now()}${file.originalname}`);
  }
});

const upload = multer({ storage });

foodRouter.post("/add", adminAuthMiddleware, upload.single("image"), addFood);
foodRouter.get("/list", listFood);
foodRouter.post("/update", adminAuthMiddleware, upload.single("image"), updateFood);
foodRouter.post("/remove", adminAuthMiddleware, removeFood);

export default foodRouter;
