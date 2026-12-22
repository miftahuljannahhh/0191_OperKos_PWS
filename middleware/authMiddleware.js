const jwt = require("jsonwebtoken");

// Memeriksa access token JWT pada header Authorization: Bearer <token>
const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                message: "Authorization token tidak ditemukan."
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Format token tidak valid."
            });
        }

        // Isi token: { id, role } (dibuat saat login)
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Token tidak valid atau telah kedaluwarsa."
        });
    }
};

module.exports = authMiddleware;