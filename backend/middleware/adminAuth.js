import jwt from "jsonwebtoken";

const adminAuthMiddleware = async (req, res, next) => {
    const bearerHeader = req.headers.authorization || "";
    const bearerToken = bearerHeader.startsWith("Bearer ") ? bearerHeader.slice(7).trim() : "";
    const token = req.headers.token || bearerToken;

    if (!token) {
        return res.status(401).json({ success: false, message: "Admin authorization required" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded?.role !== "admin") {
            return res.status(403).json({ success: false, message: "Admin access denied" });
        }
        req.adminEmail = decoded.email || "";
        req.userId = decoded.id;
        next();
    } catch (error) {
        console.log(error);
        return res.status(401).json({ success: false, message: "Invalid or expired admin session" });
    }
};

export default adminAuthMiddleware;
