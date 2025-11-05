"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegistrationKeyService = void 0;
const registrationKeyRepository_1 = require("../repositories/registrationKeyRepository");
const AppError_1 = require("../utils/AppError");
const constants_1 = require("../utils/constants");
const logger_1 = require("../utils/logger");
class RegistrationKeyService {
    constructor() {
        this.repo = new registrationKeyRepository_1.RegistrationKeyRepository();
    }
    /**
     * Tạo registration key mới (chỉ SUPER_ADMIN)
     */
    async createKey(adminId, data) {
        // Validate role
        if (!(0, constants_1.isValidRole)(data.role)) {
            throw new AppError_1.AppError(`Role không hợp lệ. Chỉ chấp nhận: ${Object.values(constants_1.ROLES).join(', ')}`, 400);
        }
        // Không cho tạo key SUPER_ADMIN
        if (data.role === constants_1.ROLES.SUPER_ADMIN) {
            throw new AppError_1.AppError('Không thể tạo mã đăng ký cho SUPER_ADMIN', 403);
        }
        const key = await this.repo.create({
            role: data.role,
            expiresInDays: data.expiresInDays || 7, // Default 7 ngày
            createdBy: adminId,
            maxUses: data.maxUses || 1, // Default 1 lần
        });
        logger_1.logger.info('Registration key created', {
            adminId,
            keyId: key.id,
            role: key.role,
            expiresAt: key.expiresAt,
        });
        return {
            id: key.id,
            key: key.key,
            role: key.role,
            expiresAt: key.expiresAt,
            createdAt: key.createdAt,
        };
    }
    /**
     * Kiểm tra key có hợp lệ không
     */
    async validateKey(key) {
        const result = await this.repo.isKeyValid(key);
        if (!result.valid) {
            throw new AppError_1.AppError(result.reason || 'Mã đăng ký không hợp lệ', 400);
        }
        logger_1.logger.info('Registration key validated', { key });
        return result;
    }
    /**
     * Đánh dấu key đã sử dụng
     */
    async useKey(key, usedBy) {
        await this.repo.incrementUsedCount(key);
        logger_1.logger.info('Registration key used', { key, usedBy });
    }
    /**
     * Lấy danh sách keys (admin only)
     */
    async getAllKeys(filters) {
        const keys = await this.repo.findAll(filters);
        return keys.map((key) => ({
            id: key.id,
            key: key.key,
            role: key.role,
            isActive: key.isActive,
            usedCount: key.usedCount,
            maxUses: key.maxUses,
            expiresAt: key.expiresAt,
            createdAt: key.createdAt,
        }));
    }
    /**
     * Xóa key (admin only)
     */
    async deleteKey(keyId) {
        await this.repo.deleteById(keyId);
        logger_1.logger.info('Registration key deleted', { keyId });
    }
}
exports.RegistrationKeyService = RegistrationKeyService;
