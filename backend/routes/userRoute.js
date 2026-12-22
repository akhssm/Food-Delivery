import express from "express"
import authMiddleware from "../middleware/auth.js"
import { loginUser, registerUser, googleLogin, forgotPassword, resetPassword, getUserProfile, updateUserProfile } from "../controllers/userController.js"

const userRouter = express.Router()

userRouter.post("/register", registerUser)
userRouter.post("/login", loginUser)
userRouter.post("/google-login", googleLogin)
userRouter.post("/forgot-password", forgotPassword)
userRouter.post("/reset-password", resetPassword)
userRouter.get("/profile", authMiddleware, getUserProfile)
userRouter.put("/profile", authMiddleware, updateUserProfile)

export default userRouter
