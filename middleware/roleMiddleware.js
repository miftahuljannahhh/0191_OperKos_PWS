// Membatasi akses berdasarkan peran pengguna (SRS 3.2: Admin dan Client)
// Contoh pemakaian: roleMiddleware("ADMIN") atau roleMiddleware("CLIENT")
// Dipasang setelah authMiddleware, karena membutuhkan req.user
const roleMiddleware = (...peranDiizinkan) => {
    return (req, res, next) => {
        if (!req.user || !peranDiizinkan.includes(req.user.role)) {
            return res.status(403).json({
                message: "Anda tidak memiliki akses ke fitur ini."
            });
        }

        next();
    };
};

module.exports = roleMiddleware;