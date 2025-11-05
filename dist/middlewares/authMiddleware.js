"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const AppError_1 = require("../utils/AppError");
const jwt_1 = require("../utils/jwt");
const database_1 = __importDefault(require("../config/database"));
const constants_1 = require("../utils/constants");
const authMiddleware = async (req, res, next) => {
    try {
        // Lấy token từ header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError_1.AppError('Vui lòng đăng nhập', 401);
        }
        const token = authHeader.substring(7); // Bỏ "Bearer "
        // Verify token
        const decoded = (0, jwt_1.verifyToken)(token);
        // Lấy thông tin user từ database để có role mới nhất
        const user = await database_1.default.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                isActive: true,
            }
        });
        if (!user) {
            throw new AppError_1.AppError('User không tồn tại', 401);
        }
        if (!user.isActive) {
            throw new AppError_1.AppError('Tài khoản đã bị vô hiệu hóa', 403);
        }
        // Gắn user + permissions vào request
        ;
        req.user = {
            ...user,
            permissions: (0, constants_1.getPermissionsByRole)(user.role),
        };
        next();
    }
    catch (error) {
        if (error instanceof AppError_1.AppError) {
            next(error);
        }
        else {
            next(new AppError_1.AppError('Token không hợp lệ', 401));
        }
    }
};
exports.authMiddleware = authMiddleware;
