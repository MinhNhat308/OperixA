import { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/AppError'
import { verifyToken } from '../utils/jwt'
import prisma from '../config/database'
import { getPermissionsByRole } from '../utils/constants'

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Lấy token từ header
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Vui lòng đăng nhập', 401)
    }

    const token = authHeader.substring(7) // Bỏ "Bearer "

    // Verify token
    const decoded = verifyToken(token)

    // Lấy thông tin user từ database để có role mới nhất
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      }
    })

    if (!user) {
      throw new AppError('User không tồn tại', 401)
    }

    if (!user.isActive) {
      throw new AppError('Tài khoản đã bị vô hiệu hóa', 403)
    }

    // Gắn user + permissions vào request
    ;(req as any).user = {
      ...user,
      permissions: getPermissionsByRole(user.role as any),
    }

    next()
  } catch (error) {
    if (error instanceof AppError) {
      next(error)
    } else {
      next(new AppError('Token không hợp lệ', 401))
    }
  }
}
