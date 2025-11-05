"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const userService_1 = require("../services/userService");
const AppError_1 = require("../utils/AppError");
const asyncHandler_1 = require("../utils/asyncHandler");
const logger_1 = require("../utils/logger");
class UserController {
    constructor() {
        // ==========================================
        // AUTH ENDPOINTS (Public)
        // ==========================================
        // Đăng ký user mới
        this.register = (0, asyncHandler_1.asyncHandler)(async (req, res, next) => {
            const { name, email, password, registrationKey } = req.body;
            // Validate input
            if (!name || !email || !password || !registrationKey) {
                throw new AppError_1.AppError('Vui lòng cung cấp đầy đủ thông tin (name, email, password, registrationKey)', 400);
            }
            logger_1.logger.info('User registration attempt', { email, hasKey: !!registrationKey });
            const result = await this.userService.register({ name, email, password, registrationKey });
            logger_1.logger.info('User registered successfully', {
                userId: result.user.id,
                email: result.user.email,
                role: result.user.role
            });
            res.status(201).json({
                success: true,
                message: 'Đăng ký thành công',
                data: result,
            });
        });
        // Đăng nhập
        this.login = (0, asyncHandler_1.asyncHandler)(async (req, res, next) => {
            const { email, password } = req.body;
            // Validate input
            if (!email || !password) {
                throw new AppError_1.AppError('Vui lòng nhập email và mật khẩu', 400);
            }
            logger_1.logger.info('User login attempt', { email });
            const result = await this.userService.login({ email, password });
            logger_1.logger.info('User logged in successfully', { userId: result.user.id, email: result.user.email });
            res.status(200).json({
                success: true,
                message: 'Đăng nhập thành công',
                data: result,
            });
        });
        // Lấy profile (protected)
        this.getProfile = (0, asyncHandler_1.asyncHandler)(async (req, res, next) => {
            // req.user được set bởi auth middleware
            const userId = req.user?.userId;
            if (!userId) {
                throw new AppError_1.AppError('Không tìm thấy thông tin user', 401);
            }
            logger_1.logger.debug('Get profile request', { userId });
            const user = await this.userService.getUserById(userId);
            res.status(200).json({
                success: true,
                data: user,
            });
        });
        // ==========================================
        // USER MANAGEMENT ENDPOINTS (Admin)
        // ==========================================
        /**
         * Lấy danh sách users
         * GET /api/users?role=ADMIN&isActive=true&search=nguyen
         */
        this.getAllUsers = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const { role, isActive, search } = req.query;
            const filters = {};
            if (role)
                filters.role = role;
            if (isActive !== undefined)
                filters.isActive = isActive === 'true';
            if (search)
                filters.search = search;
            logger_1.logger.info('Get all users request', { filters });
            const result = await this.userService.getAllUsers(filters);
            res.json({
                success: true,
                data: result.users,
                total: result.total,
            });
        });
        /**
         * Lấy thông tin user theo ID
         * GET /api/users/:id
         */
        this.getUserById = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const userId = req.params.id;
            logger_1.logger.info('Get user by ID request', { userId });
            const user = await this.userService.getUserById(userId);
            res.json({
                success: true,
                data: user,
            });
        });
        /**
         * Cập nhật thông tin user
         * PUT /api/users/:id
         */
        this.updateUser = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const userId = req.params.id;
            const { name, email, role } = req.body;
            logger_1.logger.info('Update user request', { userId, name, email, role });
            const updatedUser = await this.userService.updateUser(userId, {
                name,
                email,
                role,
            });
            res.json({
                success: true,
                message: 'Cập nhật user thành công',
                data: updatedUser,
            });
        });
        /**
         * Xóa user (soft delete)
         * DELETE /api/users/:id
         */
        this.deleteUser = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const userId = req.params.id;
            logger_1.logger.info('Delete user request', { userId });
            await this.userService.deleteUser(userId);
            res.json({
                success: true,
                message: 'Xóa user thành công',
            });
        });
        /**
         * Xóa vĩnh viễn user
         * DELETE /api/users/:id/permanent
         */
        this.permanentDeleteUser = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const userId = req.params.id;
            logger_1.logger.warn('Permanent delete user request', { userId });
            await this.userService.permanentDeleteUser(userId);
            res.json({
                success: true,
                message: 'Xóa vĩnh viễn user thành công',
            });
        });
        /**
         * Kích hoạt user
         * PATCH /api/users/:id/activate
         */
        this.activateUser = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const userId = req.params.id;
            logger_1.logger.info('Activate user request', { userId });
            const result = await this.userService.activateUser(userId);
            res.json({
                success: true,
                message: result.message,
            });
        });
        /**
         * Vô hiệu hóa user
         * PATCH /api/users/:id/deactivate
         */
        this.deactivateUser = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const userId = req.params.id;
            logger_1.logger.info('Deactivate user request', { userId });
            const result = await this.userService.deactivateUser(userId);
            res.json({
                success: true,
                message: result.message,
            });
        });
        /**
         * Đổi password
         * POST /api/users/change-password
         */
        this.changePassword = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const userId = req.user?.userId;
            const { oldPassword, newPassword } = req.body;
            if (!oldPassword || !newPassword) {
                throw new AppError_1.AppError('Vui lòng cung cấp mật khẩu cũ và mật khẩu mới', 400);
            }
            logger_1.logger.info('Change password request', { userId });
            const result = await this.userService.changePassword(userId, oldPassword, newPassword);
            res.json({
                success: true,
                message: result.message,
            });
        });
        this.userService = new userService_1.UserService();
    }
}
exports.UserController = UserController;
