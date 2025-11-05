// Constants cho hệ thống

// ============================================
// ROLES - Vai trò người dùng
// ============================================
export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  STAFF: 'STAFF',
  USER: 'USER',
} as const

export type Role = typeof ROLES[keyof typeof ROLES]

// ============================================
// PERMISSIONS - Quyền hạn chi tiết
// ============================================
export const PERMISSIONS = {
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
} as const

// ============================================
// ROLE PERMISSIONS MAPPING
// ============================================
export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  SUPER_ADMIN: [
    // Tất cả quyền
    PERMISSIONS.CREATE_REGISTRATION_KEY,
    PERMISSIONS.VIEW_REGISTRATION_KEYS,
    PERMISSIONS.DELETE_REGISTRATION_KEY,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.CREATE_USER,
    PERMISSIONS.UPDATE_USER,
    PERMISSIONS.DELETE_USER,
    PERMISSIONS.MANAGE_TENANTS,
    PERMISSIONS.VIEW_TENANTS,
    PERMISSIONS.VIEW_BASIC_REPORTS,
    PERMISSIONS.VIEW_ADVANCED_REPORTS,
    PERMISSIONS.MANAGE_SYSTEM,
  ],
  
  ADMIN: [
    // Quản lý trong phạm vi tenant
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.CREATE_USER,
    PERMISSIONS.UPDATE_USER,
    PERMISSIONS.VIEW_TENANTS,
    PERMISSIONS.VIEW_BASIC_REPORTS,
    PERMISSIONS.VIEW_ADVANCED_REPORTS,
  ],
  
  STAFF: [
    // Chỉ thao tác cơ bản
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_BASIC_REPORTS,
  ],
  
  USER: [
    // Quyền tối thiểu
    PERMISSIONS.VIEW_BASIC_REPORTS,
  ],
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Kiểm tra user có quyền không
 */
export const hasPermission = (userRole: Role, permission: string): boolean => {
  const rolePermissions = ROLE_PERMISSIONS[userRole] || []
  return rolePermissions.includes(permission)
}

/**
 * Lấy tất cả permissions của role
 */
export const getPermissionsByRole = (role: Role): string[] => {
  return ROLE_PERMISSIONS[role] || []
}

/**
 * Kiểm tra role có hợp lệ không
 */
export const isValidRole = (role: string): role is Role => {
  return Object.values(ROLES).includes(role as Role)
}

// ============================================
// REGISTRATION KEY SETTINGS
// ============================================
export const REGISTRATION_KEY_SETTINGS = {
  KEY_LENGTH: 32, // Độ dài key
  DEFAULT_EXPIRY_DAYS: 7, // Hết hạn sau 7 ngày
}
