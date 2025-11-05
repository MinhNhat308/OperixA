import { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/AppError'
import { isValidRole } from '../utils/constants'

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
export const roleMiddleware = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Lấy user từ request (được set bởi authMiddleware)
      const user = (req as any).user

      if (!user) {
        throw new AppError('Unauthorized: Vui lòng đăng nhập', 401)
      }

      const userRole = user.role

      // Kiểm tra role hợp lệ
      if (!isValidRole(userRole)) {
        throw new AppError('Invalid role', 403)
      }

      // Kiểm tra xem role của user có trong danh sách allowedRoles không
      if (!allowedRoles.includes(userRole)) {
        throw new AppError(
          `Forbidden: Bạn không có quyền truy cập. Yêu cầu role: ${allowedRoles.join(' hoặc ')}`,
          403
        )
      }

      // User có quyền, tiếp tục
      next()
    } catch (error) {
      next(error)
    }
  }
}

/**
 * Middleware kiểm tra permission cụ thể (nâng cao hơn roleMiddleware)
 * 
 * @param requiredPermissions - Danh sách permissions cần thiết
 * @returns Express middleware function
 * 
 * @example
 * router.delete('/users/:id', authMiddleware, permissionMiddleware(['user:delete']), deleteUser)
 */
export const permissionMiddleware = (requiredPermissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user

      if (!user) {
        throw new AppError('Unauthorized: Vui lòng đăng nhập', 401)
      }

      const userPermissions = user.permissions || []

      // Kiểm tra xem user có tất cả permissions yêu cầu không
      const hasAllPermissions = requiredPermissions.every((permission) =>
        userPermissions.includes(permission)
      )

      if (!hasAllPermissions) {
        throw new AppError(
          `Forbidden: Bạn thiếu quyền: ${requiredPermissions.join(', ')}`,
          403
        )
      }

      next()
    } catch (error) {
      next(error)
    }
  }
}
