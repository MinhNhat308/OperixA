"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userController_1 = require("../controllers/userController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const roleMiddleware_1 = require("../middlewares/roleMiddleware");
const constants_1 = require("../utils/constants");
const router = (0, express_1.Router)();
const userController = new userController_1.UserController();
// ==========================================
// PUBLIC ROUTES - Authentication
// ==========================================
router.post('/register', userController.register);
router.post('/login', userController.login);
// ==========================================
// PROTECTED ROUTES - User Profile
// ==========================================
router.get('/profile', authMiddleware_1.authMiddleware, userController.getProfile);
router.post('/change-password', authMiddleware_1.authMiddleware, userController.changePassword);
// ==========================================
// ADMIN ROUTES - User Management
// ==========================================
/**
 * GET /api/users - Lấy danh sách users
 * Access: SUPER_ADMIN, ADMIN
 */
router.get('/users', authMiddleware_1.authMiddleware, (0, roleMiddleware_1.roleMiddleware)([constants_1.ROLES.SUPER_ADMIN, constants_1.ROLES.ADMIN]), userController.getAllUsers);
/**
 * GET /api/users/:id - Lấy thông tin user theo ID
 * Access: SUPER_ADMIN, ADMIN
 */
router.get('/users/:id', authMiddleware_1.authMiddleware, (0, roleMiddleware_1.roleMiddleware)([constants_1.ROLES.SUPER_ADMIN, constants_1.ROLES.ADMIN]), userController.getUserById);
/**
 * PUT /api/users/:id - Cập nhật user
 * Access: SUPER_ADMIN, ADMIN
 */
router.put('/users/:id', authMiddleware_1.authMiddleware, (0, roleMiddleware_1.roleMiddleware)([constants_1.ROLES.SUPER_ADMIN, constants_1.ROLES.ADMIN]), userController.updateUser);
/**
 * DELETE /api/users/:id - Xóa user (soft delete)
 * Access: SUPER_ADMIN, ADMIN
 */
router.delete('/users/:id', authMiddleware_1.authMiddleware, (0, roleMiddleware_1.roleMiddleware)([constants_1.ROLES.SUPER_ADMIN, constants_1.ROLES.ADMIN]), userController.deleteUser);
/**
 * DELETE /api/users/:id/permanent - Xóa vĩnh viễn user
 * Access: SUPER_ADMIN only
 */
router.delete('/users/:id/permanent', authMiddleware_1.authMiddleware, (0, roleMiddleware_1.roleMiddleware)([constants_1.ROLES.SUPER_ADMIN]), userController.permanentDeleteUser);
/**
 * PATCH /api/users/:id/activate - Kích hoạt user
 * Access: SUPER_ADMIN, ADMIN
 */
router.patch('/users/:id/activate', authMiddleware_1.authMiddleware, (0, roleMiddleware_1.roleMiddleware)([constants_1.ROLES.SUPER_ADMIN, constants_1.ROLES.ADMIN]), userController.activateUser);
/**
 * PATCH /api/users/:id/deactivate - Vô hiệu hóa user
 * Access: SUPER_ADMIN, ADMIN
 */
router.patch('/users/:id/deactivate', authMiddleware_1.authMiddleware, (0, roleMiddleware_1.roleMiddleware)([constants_1.ROLES.SUPER_ADMIN, constants_1.ROLES.ADMIN]), userController.deactivateUser);
exports.default = router;
