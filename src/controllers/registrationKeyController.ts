import { Request, Response, NextFunction } from 'express'
import { RegistrationKeyService } from '../services/registrationKeyService'
import { AppError } from '../utils/AppError'
import { asyncHandler } from '../utils/asyncHandler'
import { logger } from '../utils/logger'

export class RegistrationKeyController {
  private service: RegistrationKeyService

  constructor() {
    this.service = new RegistrationKeyService()
  }

  /**
   * Tạo registration key mới
   * POST /api/admin/registration-keys
   */
  create = asyncHandler(async (req: Request, res: Response) => {
    const adminId = (req as any).user?.userId
    const { role, expiresInDays } = req.body

    if (!role) {
      throw new AppError('Vui lòng chọn role', 400)
    }

    logger.info('Create registration key request', { adminId, role })

    const result = await this.service.createKey(adminId, { role, expiresInDays })

    res.status(201).json({
      success: true,
      message: 'Tạo mã đăng ký thành công',
      data: result,
    })
  })

  /**
   * Lấy danh sách registration keys
   * GET /api/admin/registration-keys
   */
  getAll = asyncHandler(async (req: Request, res: Response) => {
    const { isActive, role } = req.query

    const filters: { isActive?: boolean; role?: string } | undefined = {}
    if (isActive !== undefined) filters.isActive = isActive === 'true'
    if (role) filters.role = role as string

    const keys = await this.service.getAllKeys(Object.keys(filters).length > 0 ? filters : undefined)

    res.json({
      success: true,
      data: keys,
      total: keys.length,
    })
  })

  /**
   * Xóa registration key
   * DELETE /api/admin/registration-keys/:id
   */
  delete = asyncHandler(async (req: Request, res: Response) => {
    const keyId = req.params.id

    await this.service.deleteKey(keyId)

    res.json({
      success: true,
      message: 'Xóa mã đăng ký thành công',
    })
  })
}
