"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const userRepository_1 = require("../repositories/userRepository");
const registrationKeyService_1 = require("./registrationKeyService");
const AppError_1 = require("../utils/AppError");
const jwt_1 = require("../utils/jwt");
const constants_1 = require("../utils/constants");
class UserService {
    constructor() {
        this.userRepository = new userRepository_1.UserRepository();
        this.regKeyService = new registrationKeyService_1.RegistrationKeyService();
    }
    async register(data) {
        const { name, email, password, registrationKey } = data;
        // 1. Kiểm tra registration key
        if (!registrationKey) {
            throw new AppError_1.AppError('Vui lòng nhập mã đăng ký', 400);
        }
        const { role } = await this.regKeyService.validateKey(registrationKey);
        if (!role) {
            throw new AppError_1.AppError('Mã đăng ký không hợp lệ', 400);
        }
        // 2. Kiểm tra email đã tồn tại
        const existingUser = await this.userRepository.findByEmail(email);
        if (existingUser) {
            throw new AppError_1.AppError('Email đã được sử dụng', 400);
        }
        // 3. Validate password
        if (password.length < 6) {
            throw new AppError_1.AppError('Mật khẩu phải có ít nhất 6 ký tự', 400);
        }
        // 4. Hash password
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        // 5. Tạo user mới với role từ registration key
        const user = await this.userRepository.create({
            name,
            email,
            password: hashedPassword,
            role, // Role từ registration key
        });
        // 6. Đánh dấu key đã sử dụng
        await this.regKeyService.useKey(registrationKey, email);
        // 7. Lấy permissions theo role
        const permissions = (0, constants_1.getPermissionsByRole)(role);
        // 8. Tạo JWT token
        const token = (0, jwt_1.generateToken)({
            userId: user.id,
            email: user.email,
        });
        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                permissions,
            },
            token,
        };
    }
    async login(data) {
        const { email, password } = data;
        // Tìm user theo email
        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw new AppError_1.AppError('Email hoặc mật khẩu không đúng', 401);
        }
        // Kiểm tra password
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            throw new AppError_1.AppError('Email hoặc mật khẩu không đúng', 401);
        }
        // Lấy permissions theo role
        const permissions = (0, constants_1.getPermissionsByRole)(user.role);
        // Tạo JWT token
        const token = (0, jwt_1.generateToken)({
            userId: user.id,
            email: user.email,
        });
        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                permissions,
            },
            token,
        };
    }
    async getUserById(id) {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new AppError_1.AppError('Không tìm thấy user', 404);
        }
        const permissions = (0, constants_1.getPermissionsByRole)(user.role);
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            permissions,
            isActive: user.isActive,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }
    /**
     * Lấy danh sách users với filters
     */
    async getAllUsers(filters) {
        const users = await this.userRepository.findAll(filters);
        const total = await this.userRepository.count(filters);
        return {
            users: users.map((user) => ({
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
                permissions: (0, constants_1.getPermissionsByRole)(user.role),
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
            })),
            total,
        };
    }
    /**
     * Cập nhật user
     */
    async updateUser(id, data) {
        // Kiểm tra user tồn tại
        const existingUser = await this.userRepository.findById(id);
        if (!existingUser) {
            throw new AppError_1.AppError('Không tìm thấy user', 404);
        }
        // Nếu đổi email, check email mới có bị trùng không
        if (data.email && data.email !== existingUser.email) {
            const emailExists = await this.userRepository.findByEmail(data.email);
            if (emailExists) {
                throw new AppError_1.AppError('Email đã được sử dụng', 400);
            }
        }
        // Validate role nếu có
        if (data.role && !(0, constants_1.isValidRole)(data.role)) {
            throw new AppError_1.AppError(`Role không hợp lệ. Chỉ chấp nhận: ${Object.values(constants_1.ROLES).join(', ')}`, 400);
        }
        const updatedUser = await this.userRepository.updateById(id, data);
        return {
            id: updatedUser.id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            isActive: updatedUser.isActive,
            permissions: (0, constants_1.getPermissionsByRole)(updatedUser.role),
            updatedAt: updatedUser.updatedAt,
        };
    }
    /**
     * Xóa user (soft delete)
     */
    async deleteUser(id) {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new AppError_1.AppError('Không tìm thấy user', 404);
        }
        // Không cho xóa SUPER_ADMIN
        if (user.role === constants_1.ROLES.SUPER_ADMIN) {
            throw new AppError_1.AppError('Không thể xóa SUPER_ADMIN', 403);
        }
        await this.userRepository.softDelete(id);
    }
    /**
     * Xóa vĩnh viễn user (hard delete)
     */
    async permanentDeleteUser(id) {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new AppError_1.AppError('Không tìm thấy user', 404);
        }
        // Không cho xóa SUPER_ADMIN
        if (user.role === constants_1.ROLES.SUPER_ADMIN) {
            throw new AppError_1.AppError('Không thể xóa SUPER_ADMIN', 403);
        }
        await this.userRepository.deleteById(id);
    }
    /**
     * Kích hoạt user
     */
    async activateUser(id) {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new AppError_1.AppError('Không tìm thấy user', 404);
        }
        await this.userRepository.activate(id);
        return {
            message: 'User đã được kích hoạt',
            userId: id,
        };
    }
    /**
     * Vô hiệu hóa user
     */
    async deactivateUser(id) {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new AppError_1.AppError('Không tìm thấy user', 404);
        }
        // Không cho vô hiệu hóa SUPER_ADMIN
        if (user.role === constants_1.ROLES.SUPER_ADMIN) {
            throw new AppError_1.AppError('Không thể vô hiệu hóa SUPER_ADMIN', 403);
        }
        await this.userRepository.deactivate(id);
        return {
            message: 'User đã bị vô hiệu hóa',
            userId: id,
        };
    }
    /**
     * Đổi password user
     */
    async changePassword(userId, oldPassword, newPassword) {
        const user = await this.userRepository.findByEmail((await this.userRepository.findById(userId))?.email || '');
        if (!user) {
            throw new AppError_1.AppError('User không tồn tại', 404);
        }
        // Verify old password
        const isPasswordValid = await bcryptjs_1.default.compare(oldPassword, user.password);
        if (!isPasswordValid) {
            throw new AppError_1.AppError('Mật khẩu cũ không đúng', 401);
        }
        // Validate new password
        if (newPassword.length < 6) {
            throw new AppError_1.AppError('Mật khẩu mới phải có ít nhất 6 ký tự', 400);
        }
        // Hash new password
        const hashedPassword = await bcryptjs_1.default.hash(newPassword, 10);
        await this.userRepository.updateById(userId, {
            password: hashedPassword,
        });
        return {
            message: 'Đổi mật khẩu thành công',
        };
    }
}
exports.UserService = UserService;
