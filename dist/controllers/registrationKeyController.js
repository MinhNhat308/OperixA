"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegistrationKeyController = void 0;
const registrationKeyService_1 = require("../services/registrationKeyService");
const AppError_1 = require("../utils/AppError");
const asyncHandler_1 = require("../utils/asyncHandler");
const logger_1 = require("../utils/logger");
class RegistrationKeyController {
    constructor() {
        /**
         * Tạo registration key mới
         * POST /api/admin/registration-keys
         */
        this.create = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const adminId = req.user?.userId;
            const { role, expiresInDays } = req.body;
            if (!role) {
                throw new AppError_1.AppError('Vui lòng chọn role', 400);
            }
            logger_1.logger.info('Create registration key request', { adminId, role });
            const result = await this.service.createKey(adminId, { role, expiresInDays });
            res.status(201).json({
                success: true,
                message: 'Tạo mã đăng ký thành công',
                data: result,
            });
        });
        /**
         * Lấy danh sách registration keys
         * GET /api/admin/registration-keys
         */
        this.getAll = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const { isActive, role } = req.query;
            const filters = {};
            if (isActive !== undefined)
                filters.isActive = isActive === 'true';
            if (role)
                filters.role = role;
            const keys = await this.service.getAllKeys(Object.keys(filters).length > 0 ? filters : undefined);
            res.json({
                success: true,
                data: keys,
                total: keys.length,
            });
        });
        /**
         * Xóa registration key
         * DELETE /api/admin/registration-keys/:id
         */
        this.delete = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
            const keyId = req.params.id;
            await this.service.deleteKey(keyId);
            res.json({
                success: true,
                message: 'Xóa mã đăng ký thành công',
            });
        });
        this.service = new registrationKeyService_1.RegistrationKeyService();
    }
}
exports.RegistrationKeyController = RegistrationKeyController;
