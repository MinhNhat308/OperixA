"use strict";
// Constants cho hệ thống
Object.defineProperty(exports, "__esModule", { value: true });
exports.REGISTRATION_KEY_SETTINGS = exports.isValidRole = exports.getPermissionsByRole = exports.hasPermission = exports.ROLE_PERMISSIONS = exports.PERMISSIONS = exports.ROLES = void 0;
// ============================================
// ROLES - Vai trò người dùng
// ============================================
exports.ROLES = {
    SUPER_ADMIN: 'SUPER_ADMIN',
    ADMIN: 'ADMIN',
    STAFF: 'STAFF',
    USER: 'USER',
};
// ============================================
// PERMISSIONS - Quyền hạn chi tiết
// ============================================
exports.PERMISSIONS = {
    // Registration Key Management
    CREATE_REGISTRATION_KEY: 'create:registration_key',
    VIEW_REGISTRATION_KEYS: 'view:registration_keys',
    DELETE_REGISTRATION_KEY: 'delete:registration_key',
    // User Management
    VIEW_USERS: 'view:users',
    CREATE_USER: 'create:user',
    UPDATE_USER: 'update:user',
    DELETE_USER: 'delete:user',
    // Tenant Management (future)
    MANAGE_TENANTS: 'manage:tenants',
    VIEW_TENANTS: 'view:tenants',
    // Reports
    VIEW_BASIC_REPORTS: 'view:basic_reports',
    VIEW_ADVANCED_REPORTS: 'view:advanced_reports',
    // System
    MANAGE_SYSTEM: 'manage:system',
};
// ============================================
// ROLE PERMISSIONS MAPPING
// ============================================
exports.ROLE_PERMISSIONS = {
    SUPER_ADMIN: [
        // Tất cả quyền
        exports.PERMISSIONS.CREATE_REGISTRATION_KEY,
        exports.PERMISSIONS.VIEW_REGISTRATION_KEYS,
        exports.PERMISSIONS.DELETE_REGISTRATION_KEY,
        exports.PERMISSIONS.VIEW_USERS,
        exports.PERMISSIONS.CREATE_USER,
        exports.PERMISSIONS.UPDATE_USER,
        exports.PERMISSIONS.DELETE_USER,
        exports.PERMISSIONS.MANAGE_TENANTS,
        exports.PERMISSIONS.VIEW_TENANTS,
        exports.PERMISSIONS.VIEW_BASIC_REPORTS,
        exports.PERMISSIONS.VIEW_ADVANCED_REPORTS,
        exports.PERMISSIONS.MANAGE_SYSTEM,
    ],
    ADMIN: [
        // Quản lý trong phạm vi tenant
        exports.PERMISSIONS.VIEW_USERS,
        exports.PERMISSIONS.CREATE_USER,
        exports.PERMISSIONS.UPDATE_USER,
        exports.PERMISSIONS.VIEW_TENANTS,
        exports.PERMISSIONS.VIEW_BASIC_REPORTS,
        exports.PERMISSIONS.VIEW_ADVANCED_REPORTS,
    ],
    STAFF: [
        // Chỉ thao tác cơ bản
        exports.PERMISSIONS.VIEW_USERS,
        exports.PERMISSIONS.VIEW_BASIC_REPORTS,
    ],
    USER: [
        // Quyền tối thiểu
        exports.PERMISSIONS.VIEW_BASIC_REPORTS,
    ],
};
// ============================================
// HELPER FUNCTIONS
// ============================================
/**
 * Kiểm tra user có quyền không
 */
const hasPermission = (userRole, permission) => {
    const rolePermissions = exports.ROLE_PERMISSIONS[userRole] || [];
    return rolePermissions.includes(permission);
};
exports.hasPermission = hasPermission;
/**
 * Lấy tất cả permissions của role
 */
const getPermissionsByRole = (role) => {
    return exports.ROLE_PERMISSIONS[role] || [];
};
exports.getPermissionsByRole = getPermissionsByRole;
/**
 * Kiểm tra role có hợp lệ không
 */
const isValidRole = (role) => {
    return Object.values(exports.ROLES).includes(role);
};
exports.isValidRole = isValidRole;
// ============================================
// REGISTRATION KEY SETTINGS
// ============================================
exports.REGISTRATION_KEY_SETTINGS = {
    KEY_LENGTH: 32, // Độ dài key
    DEFAULT_EXPIRY_DAYS: 7, // Hết hạn sau 7 ngày
};
