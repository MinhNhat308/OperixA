import { RegistrationKeyRepository } from '../repositories/registrationKeyRepository'
import { AppError } from '../utils/AppError'
import { ROLES, isValidRole } from '../utils/constants'
import { logger } from '../utils/logger'

export interface CreateKeyInput {
  role: string
  expiresInDays?: number
  maxUses?: number
}

/**
 * Local type describing the shape returned by RegistrationKeyRepository.findAll
 * (adjust fields/types if your repository uses different names or types)
 */
interface RegistrationKeyRecord {
  id: string
  key: string
  role: string
  isActive: boolean
  usedCount: number
  maxUses: number
  expiresAt: Date
  createdAt: Date
}

export class RegistrationKeyService {
  private repo: RegistrationKeyRepository

  constructor() {
    this.repo = new RegistrationKeyRepository()
  }

  /**
   * Tạo registration key mới (chỉ SUPER_ADMIN)
   */
  async createKey(adminId: string, data: CreateKeyInput) {
    // Validate role
    if (!isValidRole(data.role)) {
      throw new AppError(
        `Role không hợp lệ. Chỉ chấp nhận: ${Object.values(ROLES).join(', ')}`,
        400
      )
    }

    // Không cho tạo key SUPER_ADMIN
    if (data.role === ROLES.SUPER_ADMIN) {
      throw new AppError('Không thể tạo mã đăng ký cho SUPER_ADMIN', 403)
    }

    const key = await this.repo.create({
      role: data.role,
      expiresInDays: data.expiresInDays || 7, // Default 7 ngày
      createdBy: adminId,
      maxUses: data.maxUses || 1, // Default 1 lần
    })

    logger.info('Registration key created', {
      adminId,
      keyId: key.id,
      role: key.role,
      expiresAt: key.expiresAt,
    })

    return {
      id: key.id,
      key: key.key,
      role: key.role,
      expiresAt: key.expiresAt,
      createdAt: key.createdAt,
    }
  }

  /**
   * Kiểm tra key có hợp lệ không
   */
  async validateKey(key: string) {
    const result = await this.repo.isKeyValid(key)
    
    if (!result.valid) {
      throw new AppError(result.reason || 'Mã đăng ký không hợp lệ', 400)
    }

    logger.info('Registration key validated', { key })
    return result
  }

  /**
   * Đánh dấu key đã sử dụng
   */
  async useKey(key: string, usedBy: string) {
    await this.repo.incrementUsedCount(key)
    logger.info('Registration key used', { key, usedBy })
  }

  /**
   * Lấy danh sách keys (admin only)
   */
  async getAllKeys(filters?: { isActive?: boolean; role?: string }) {
    const keys = await this.repo.findAll(filters)

    return keys.map((key: any) => ({
      id: key.id,
      key: key.key,
      role: key.role,
      isActive: key.isActive,
      usedCount: key.usedCount,
      maxUses: key.maxUses,
      expiresAt: key.expiresAt,
      createdAt: key.createdAt,
    }))
  }

  /**
   * Xóa key (admin only)
   */
  async deleteKey(keyId: string) {
    await this.repo.deleteById(keyId)
    logger.info('Registration key deleted', { keyId })
  }
}
