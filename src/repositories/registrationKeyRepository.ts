import prisma from '../config/database'
import crypto from 'crypto'

export interface CreateKeyDto {
  role: string
  maxUses?: number
  expiresInDays?: number
  createdBy: string
}

export class RegistrationKeyRepository {
  /**
   * Tạo registration key mới
   */
  async create(data: CreateKeyDto) {
    // Generate random key format: REG-XXXX-XXXX-XXXX
    const randomPart1 = crypto.randomBytes(2).toString('hex').toUpperCase()
    const randomPart2 = crypto.randomBytes(2).toString('hex').toUpperCase()
    const randomPart3 = crypto.randomBytes(2).toString('hex').toUpperCase()
    const key = `REG-${randomPart1}-${randomPart2}-${randomPart3}`
    
    // Tính thời gian hết hạn
    const expiresAt = data.expiresInDays
      ? new Date(Date.now() + data.expiresInDays * 24 * 60 * 60 * 1000)
      : null
    
    return await prisma.registrationKey.create({
      data: {
        key,
        role: data.role,
        maxUses: data.maxUses || 1,
        expiresAt,
        createdBy: data.createdBy,
      },
    })
  }

  /**
   * Tìm key theo mã
   */
  async findByKey(key: string) {
    return await prisma.registrationKey.findUnique({
      where: { key },
    })
  }

  /**
   * Tăng usedCount khi key được sử dụng
   */
  async incrementUsedCount(key: string) {
    const regKey = await this.findByKey(key)
    if (!regKey) throw new Error('Key not found')
    
    return await prisma.registrationKey.update({
      where: { key },
      data: {
        usedCount: regKey.usedCount + 1,
      },
    })
  }

  /**
   * Lấy tất cả keys (admin only)
   */
  async findAll(filters?: { isActive?: boolean; role?: string; createdBy?: string }) {
    return await prisma.registrationKey.findMany({
      where: filters,
      orderBy: { createdAt: 'desc' },
    })
  }

  /**
   * Xóa key (admin only)
   */
  async deleteById(id: string) {
    return await prisma.registrationKey.delete({
      where: { id },
    })
  }

  /**
   * Deactivate key
   */
  async deactivate(id: string) {
    return await prisma.registrationKey.update({
      where: { id },
      data: { isActive: false },
    })
  }

  /**
   * Kiểm tra key còn hợp lệ không
   */
  async isKeyValid(key: string): Promise<{
    valid: boolean
    reason?: string
    role?: string
  }> {
    const regKey = await this.findByKey(key)

    if (!regKey) {
      return { valid: false, reason: 'Invalid registration key' }
    }

    if (!regKey.isActive) {
      return { valid: false, reason: 'Registration key is deactivated' }
    }

    if (regKey.usedCount >= regKey.maxUses) {
      return { valid: false, reason: 'Registration key has reached max uses' }
    }

    if (regKey.expiresAt && regKey.expiresAt < new Date()) {
      return { valid: false, reason: 'Registration key has expired' }
    }

    return { valid: true, role: regKey.role }
  }
}
