import express from "express"
import multer from "multer"
import authMiddleware from "../middleware/auth.js"
import { loginUser, registerUser, googleLogin, forgotPassword, resetPassword, getUserProfile, updateUserProfile, adminLogin } from "../controllers/userController.js"

const userRouter = express.Router()

const storage = multer.diskStorage({
    destination: "uploads",
    filename: (req, file, cb) => {
        const cleanName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
        cb(null, `profile_${Date.now()}_${cleanName}`);
    }
})

const upload = multer({ storage })

userRouter.post("/register", registerUser)
userRouter.post("/login", loginUser)
userRouter.post("/admin-login", adminLogin)
userRouter.post("/google-login", googleLogin)
userRouter.post("/forgot-password", forgotPassword)
userRouter.post("/reset-password", resetPassword)
userRouter.get("/profile", authMiddleware, getUserProfile)
userRouter.put("/profile", authMiddleware, upload.single("profileImage"), updateUserProfile)

export default userRouter
