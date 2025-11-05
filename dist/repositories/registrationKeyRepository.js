"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegistrationKeyRepository = void 0;
const database_1 = __importDefault(require("../config/database"));
const crypto_1 = __importDefault(require("crypto"));
class RegistrationKeyRepository {
    /**
     * Tạo registration key mới
     */
    async create(data) {
        // Generate random key format: REG-XXXX-XXXX-XXXX
        const randomPart1 = crypto_1.default.randomBytes(2).toString('hex').toUpperCase();
        const randomPart2 = crypto_1.default.randomBytes(2).toString('hex').toUpperCase();
        const randomPart3 = crypto_1.default.randomBytes(2).toString('hex').toUpperCase();
        const key = `REG-${randomPart1}-${randomPart2}-${randomPart3}`;
        // Tính thời gian hết hạn
        const expiresAt = data.expiresInDays
            ? new Date(Date.now() + data.expiresInDays * 24 * 60 * 60 * 1000)
            : null;
        return await database_1.default.registrationKey.create({
            data: {
                key,
                role: data.role,
                maxUses: data.maxUses || 1,
                expiresAt,
                createdBy: data.createdBy,
            },
        });
    }
    /**
     * Tìm key theo mã
     */
    async findByKey(key) {
        return await database_1.default.registrationKey.findUnique({
            where: { key },
        });
    }
    /**
     * Tăng usedCount khi key được sử dụng
     */
    async incrementUsedCount(key) {
        const regKey = await this.findByKey(key);
        if (!regKey)
            throw new Error('Key not found');
        return await database_1.default.registrationKey.update({
            where: { key },
            data: {
                usedCount: regKey.usedCount + 1,
            },
        });
    }
    /**
     * Lấy tất cả keys (admin only)
     */
    async findAll(filters) {
        return await database_1.default.registrationKey.findMany({
            where: filters,
            orderBy: { createdAt: 'desc' },
        });
    }
    /**
     * Xóa key (admin only)
     */
    async deleteById(id) {
        return await database_1.default.registrationKey.delete({
            where: { id },
        });
    }
    /**
     * Deactivate key
     */
    async deactivate(id) {
        return await database_1.default.registrationKey.update({
            where: { id },
            data: { isActive: false },
        });
    }
    /**
     * Kiểm tra key còn hợp lệ không
     */
    async isKeyValid(key) {
        const regKey = await this.findByKey(key);
        if (!regKey) {
            return { valid: false, reason: 'Invalid registration key' };
        }
        if (!regKey.isActive) {
            return { valid: false, reason: 'Registration key is deactivated' };
        }
        if (regKey.usedCount >= regKey.maxUses) {
            return { valid: false, reason: 'Registration key has reached max uses' };
        }
        if (regKey.expiresAt && regKey.expiresAt < new Date()) {
            return { valid: false, reason: 'Registration key has expired' };
        }
        return { valid: true, role: regKey.role };
    }
}
exports.RegistrationKeyRepository = RegistrationKeyRepository;
