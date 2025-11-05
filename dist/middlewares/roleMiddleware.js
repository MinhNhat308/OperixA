"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.permissionMiddleware = exports.roleMiddleware = void 0;
const AppError_1 = require("../utils/AppError");
const constants_1 = require("../utils/constants");
/**
 * Middleware để kiểm tra quyền truy cập dựa trên role
 *
 * @param allowedRoles - Danh sách các role được phép truy cập
 * @returns Express middleware function
 *
 * @example
 * // Chỉ SUPER_ADMIN mới truy cập được
 * router.post('/users', authMiddleware, roleMiddleware(['SUPER_ADMIN']), createUser)
 *
 * // SUPER_ADMIN và ADMIN đều truy cập được
 * router.get('/users', authMiddleware, roleMiddleware(['SUPER_ADMIN', 'ADMIN']), getUsers)
 */
const roleMiddleware = (allowedRoles) => {
    return (req, res, next) => {
        try {
            // Lấy user từ request (được set bởi authMiddleware)
            const user = req.user;
            if (!user) {
                throw new AppError_1.AppError('Unauthorized: Vui lòng đăng nhập', 401);
            }
            const userRole = user.role;
            // Kiểm tra role hợp lệ
            if (!(0, constants_1.isValidRole)(userRole)) {
                throw new AppError_1.AppError('Invalid role', 403);
            }
            // Kiểm tra xem role của user có trong danh sách allowedRoles không
            if (!allowedRoles.includes(userRole)) {
                throw new AppError_1.AppError(`Forbidden: Bạn không có quyền truy cập. Yêu cầu role: ${allowedRoles.join(' hoặc ')}`, 403);
            }
            // User có quyền, tiếp tục
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.roleMiddleware = roleMiddleware;
/**
 * Middleware kiểm tra permission cụ thể (nâng cao hơn roleMiddleware)
 *
 * @param requiredPermissions - Danh sách permissions cần thiết
 * @returns Express middleware function
 *
 * @example
 * router.delete('/users/:id', authMiddleware, permissionMiddleware(['user:delete']), deleteUser)
 */
const permissionMiddleware = (requiredPermissions) => {
    return (req, res, next) => {
        try {
            const user = req.user;
            if (!user) {
                throw new AppError_1.AppError('Unauthorized: Vui lòng đăng nhập', 401);
            }
            const userPermissions = user.permissions || [];
            // Kiểm tra xem user có tất cả permissions yêu cầu không
            const hasAllPermissions = requiredPermissions.every((permission) => userPermissions.includes(permission));
            if (!hasAllPermissions) {
                throw new AppError_1.AppError(`Forbidden: Bạn thiếu quyền: ${requiredPermissions.join(', ')}`, 403);
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.permissionMiddleware = permissionMiddleware;
