"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = void 0;
const database_1 = __importDefault(require("../config/database"));
class UserRepository {
    /**
     * Tìm user theo email
     */
    async findByEmail(email) {
        return await database_1.default.user.findUnique({
            where: { email },
        });
    }
    /**
     * Tìm user theo ID
     */
    async findById(id) {
        return await database_1.default.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }
    /**
     * Tạo user mới
     */
    async create(data) {
        return await database_1.default.user.create({
            data,
        });
    }
    /**
     * Lấy danh sách users với filters
     */
    async findAll(filters) {
        const where = {};
        if (filters?.role) {
            where.role = filters.role;
        }
        if (filters?.isActive !== undefined) {
            where.isActive = filters.isActive;
        }
        if (filters?.search) {
            where.OR = [
                { name: { contains: filters.search } },
                { email: { contains: filters.search } },
            ];
        }
        return await database_1.default.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    /**
     * Đếm số users theo filters
     */
    async count(filters) {
        const where = {};
        if (filters?.role) {
            where.role = filters.role;
        }
        if (filters?.isActive !== undefined) {
            where.isActive = filters.isActive;
        }
        if (filters?.search) {
            where.OR = [
                { name: { contains: filters.search } },
                { email: { contains: filters.search } },
            ];
        }
        return await database_1.default.user.count({ where });
    }
    /**
     * Cập nhật user
     */
    async updateById(id, data) {
        return await database_1.default.user.update({
            where: { id },
            data,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
                updatedAt: true,
            },
        });
    }
    /**
     * Xóa user (soft delete - set isActive = false)
     */
    async softDelete(id) {
        return await database_1.default.user.update({
            where: { id },
            data: { isActive: false },
        });
    }
    /**
     * Xóa user (hard delete - xóa khỏi database)
     */
    async deleteById(id) {
        return await database_1.default.user.delete({
            where: { id },
        });
    }
    /**
     * Kích hoạt lại user
     */
    async activate(id) {
        return await database_1.default.user.update({
            where: { id },
            data: { isActive: true },
        });
    }
    /**
     * Vô hiệu hóa user
     */
    async deactivate(id) {
        return await database_1.default.user.update({
            where: { id },
            data: { isActive: false },
        });
    }
}
exports.UserRepository = UserRepository;
