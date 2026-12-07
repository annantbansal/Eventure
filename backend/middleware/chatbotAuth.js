
import jwt from 'jsonwebtoken';
import clubModel from '../models/clubModel.js';
import studentModel from '../models/studentModel.js';
const protectChatbot = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please log in to use Eventure Assistant."
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded.id || !["student", "club"].includes(decoded.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        let accountExists = false;

        if (decoded.role === "student") {
            accountExists = Boolean(
                await studentModel.exists({ _id: decoded.id })
            );
        } else if (decoded.role === "club") {
            accountExists = Boolean(
                await clubModel.exists({ _id: decoded.id })
            );
        }

        if (!accountExists) {
            return res.status(401).json({
                success: false,
                message: "Account not found. Please log in again."
            });
        }

        req.user = {
            id: decoded.id,
            role: decoded.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Your session is invalid or expired. Please log in again."
        });
    }
};

export default protectChatbot;
