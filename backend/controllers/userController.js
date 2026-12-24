import userModel from "../models/userModel.js";
import fs from "fs";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";
import crypto from "crypto";

const createToken = (id, role = "user", email = "") => {
    return jwt.sign({ id, role, email }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// login user
const loginUser = async (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    const { password } = req.body;
    try {
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "User doesn't exist" });
        }

        if (!user.password) {
            return res.json({ success: false, message: "This account uses Google Sign-In. Continue with Google or reset your password." });
        }

        const isMatch = await bcrypt.compare(password || "", user.password);

        if (!isMatch) {
            return res.json({ success: false, message: "Invalid credentials" });
        }

        const token = createToken(user._id);
        res.json({
            success: true,
            token,
            user: { name: user.name, email: user.email, authProvider: user.authProvider || "local" }
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error logging in" });
    }
};

// register user
const registerUser = async (req, res) => {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const { password } = req.body;
    try {
        if (!name) {
            return res.json({ success: false, message: "Please enter your name" });
        }

        const exist = await userModel.findOne({ email });
        if (exist) {
            return res.json({ success: false, message: "User already exists" });
        }

        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }

        if (!password || password.length < 8) {
            return res.json({ success: false, message: "Password must be at least 8 characters" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            name,
            email,
            password: hashedPassword,
            authProvider: "local"
        });

        const user = await newUser.save();
        const token = createToken(user._id);
        res.json({
            success: true,
            token,
            user: { name: user.name, email: user.email, authProvider: user.authProvider || "local" }
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error creating account" });
    }
};

// Google Sign-In (verifies Google ID token server-side)
const googleLogin = async (req, res) => {
    const { credential } = req.body;
    try {
        if (!credential) {
            return res.json({ success: false, message: "Missing Google credential" });
        }

        const googleRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
        if (!googleRes.ok) {
            return res.json({ success: false, message: "Invalid Google token" });
        }

        const payload = await googleRes.json();
        const expectedClientId = process.env.GOOGLE_CLIENT_ID;
        if (expectedClientId && payload.aud !== expectedClientId) {
            return res.json({ success: false, message: "Google token audience mismatch" });
        }

        if (String(payload.email_verified) !== "true" || !payload.email) {
            return res.json({ success: false, message: "Google email is not verified" });
        }

        if (payload.exp && Number(payload.exp) * 1000 < Date.now()) {
            return res.json({ success: false, message: "Google token has expired" });
        }

        const email = payload.email.trim().toLowerCase();
        const givenName = (payload.given_name || "").trim();
        let user = await userModel.findOne({ email });
        if (!user) {
            user = await userModel.create({
                name: payload.name || givenName || email.split("@")[0],
                displayName: givenName,
                email,
                authProvider: "google"
            });
        } else if (givenName && !user.displayName) {
            user.displayName = givenName;
            await user.save();
        }

        const token = createToken(user._id);
        res.json({
            success: true,
            token,
            user: {
                name: user.name,
                displayName: user.displayName || "",
                email: user.email,
                authProvider: user.authProvider || "google"
            }
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Google authentication failed" });
    }
};

// Forgot password: issue 6-digit OTP (10 min expiry)
const forgotPassword = async (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    try {
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: "No account found with that email" });
        }

        const otp = String(crypto.randomInt(100000, 1000000));
        const salt = await bcrypt.genSalt(10);
        user.resetOtpHash = await bcrypt.hash(otp, salt);
        user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
        await user.save();

        console.log(`[Password Reset OTP] ${email}: ${otp}`);

        if (process.env.RESEND_API_KEY) {
            const emailRes = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    from: process.env.EMAIL_FROM || "Tomato <onboarding@resend.dev>",
                    to: [email],
                    subject: "Your Tomato Password Reset Code",
                    text: `Your password reset verification code is ${otp}. It expires in 10 minutes.`
                })
            });
            if (!emailRes.ok) {
                console.log("Resend email delivery failed:", await emailRes.text());
            }
        }

        const payload = {
            success: true,
            message: "Verification code sent. Valid for 10 minutes."
        };
        if (process.env.NODE_ENV !== "production") {
            payload.devOtp = otp;
        }
        res.json(payload);
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error generating reset code" });
    }
};

// Reset password with 6-digit OTP
const resetPassword = async (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    const { otp, newPassword } = req.body;
    try {
        if (!newPassword || newPassword.length < 8) {
            return res.json({ success: false, message: "New password must be at least 8 characters" });
        }

        const user = await userModel.findOne({ email });
        if (!user || !user.resetOtpHash || !user.resetOtpExpires) {
            return res.json({ success: false, message: "No active reset request for this email" });
        }

        if (user.resetOtpExpires.getTime() < Date.now()) {
            return res.json({ success: false, message: "Verification code has expired. Request a new one." });
        }

        const isValidOtp = await bcrypt.compare(String(otp || "").trim(), user.resetOtpHash);
        if (!isValidOtp) {
            return res.json({ success: false, message: "Invalid verification code" });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        user.resetOtpHash = null;
        user.resetOtpExpires = null;
        await user.save();

        res.json({ success: true, message: "Password updated successfully. You can now sign in." });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error resetting password" });
    }
};

const PROFILE_FIELDS = "name displayName email profileImage phone dietaryPreference address deliveryNote authProvider";

// Get authenticated user profile
const getUserProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId).select(PROFILE_FIELDS);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }
        res.json({ success: true, user });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error loading profile" });
    }
};

// Update authenticated user profile details
const updateUserProfile = async (req, res) => {
    const name = (req.body.name || "").trim();
    const displayName = (req.body.displayName ?? "").trim();
    const emailInput = (req.body.email || "").trim().toLowerCase();
    const phone = (req.body.phone ?? "").trim();
    const dietaryInput = (req.body.dietaryPreference || "All").trim();
    const allowedDietary = ["All", "Pure Veg", "Non-Veg"];
    const dietaryPreference = allowedDietary.includes(dietaryInput) ? dietaryInput : "All";
    const deliveryNote = (req.body.deliveryNote ?? "").trim();

    let rawAddr = req.body.address;
    if (typeof rawAddr === "string") {
        try {
            rawAddr = JSON.parse(rawAddr);
        } catch {
            rawAddr = {};
        }
    }
    rawAddr = rawAddr && typeof rawAddr === "object" ? rawAddr : {};

    const address = {
        street: (rawAddr.street ?? "").trim(),
        city: (rawAddr.city ?? "").trim(),
        state: (rawAddr.state ?? "").trim(),
        zipcode: (rawAddr.zipcode ?? "").trim(),
        country: (rawAddr.country ?? "").trim()
    };

    try {
        if (!name) {
            return res.json({ success: false, message: "Full name cannot be empty" });
        }

        const currentUser = await userModel.findById(req.userId);
        if (!currentUser) {
            return res.json({ success: false, message: "User not found" });
        }

        const updates = {
            name,
            displayName,
            phone,
            dietaryPreference,
            address,
            deliveryNote
        };

        if (req.file) {
            if (currentUser.profileImage) {
                fs.unlink(`uploads/${currentUser.profileImage}`, () => {});
            }
            updates.profileImage = req.file.filename;
        } else if (req.body.removeProfileImage === "true" || req.body.removeProfileImage === true) {
            if (currentUser.profileImage) {
                fs.unlink(`uploads/${currentUser.profileImage}`, () => {});
            }
            updates.profileImage = "";
        }

        if (emailInput && emailInput !== currentUser.email) {
            if (!validator.isEmail(emailInput)) {
                return res.json({ success: false, message: "Please enter a valid email address" });
            }
            const duplicate = await userModel.findOne({ email: emailInput, _id: { $ne: req.userId } });
            if (duplicate) {
                return res.json({ success: false, message: "Another account already uses this email" });
            }
            updates.email = emailInput;
        }

        const user = await userModel.findByIdAndUpdate(
            req.userId,
            updates,
            { new: true }
        ).select(PROFILE_FIELDS);

        res.json({ success: true, message: "Profile updated successfully", user });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error updating profile" });
    }
};

// Admin authentication (supports env ADMIN_EMAIL/ADMIN_PASSWORD or DB user with role="admin")
const adminLogin = async (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    try {
        if (!validator.isEmail(email) || !password) {
            return res.json({ success: false, message: "Valid email and password are required" });
        }

        const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
        const envPassword = process.env.ADMIN_PASSWORD || "";

        if (envEmail && envPassword && email === envEmail) {
            const aBuf = Buffer.from(password, "utf8");
            const bBuf = Buffer.from(envPassword, "utf8");
            const isMatch = aBuf.length === bBuf.length && crypto.timingSafeEqual(aBuf, bBuf);
            if (!isMatch) {
                return res.json({ success: false, message: "Invalid admin credentials" });
            }
            const token = createToken("env-admin", "admin", envEmail);
            return res.json({
                success: true,
                token,
                admin: {
                    name: process.env.ADMIN_NAME || "Tomato Admin",
                    email: envEmail,
                    role: "admin"
                }
            });
        }

        const adminUser = await userModel.findOne({ email, role: "admin" });
        if (!adminUser || !adminUser.password) {
            if (!envEmail || !envPassword) {
                return res.json({
                    success: false,
                    message: "Admin credentials are not configured on the server"
                });
            }
            return res.json({ success: false, message: "Invalid admin credentials" });
        }

        const isMatch = await bcrypt.compare(password, adminUser.password);
        if (!isMatch) {
            return res.json({ success: false, message: "Invalid admin credentials" });
        }

        const token = createToken(adminUser._id, "admin", adminUser.email);
        return res.json({
            success: true,
            token,
            admin: {
                name: adminUser.name || "Tomato Admin",
                email: adminUser.email,
                role: "admin"
            }
        });
    } catch (error) {
        console.log(error);
        return res.json({ success: false, message: "Error signing in to admin console" });
    }
};

export { loginUser, registerUser, googleLogin, forgotPassword, resetPassword, getUserProfile, updateUserProfile, adminLogin };
