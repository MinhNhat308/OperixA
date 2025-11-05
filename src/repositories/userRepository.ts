import prisma from '../config/database'

export interface CreateUserDto {
  name: string
  email: string
  password: string
  role?: string
}

export interface UpdateUserDto {
  name?: string
  email?: string
  password?: string
  role?: string
}

export interface UserFilters {
  role?: string
  isActive?: boolean
  search?: string // Tìm theo name hoặc email
}

export class UserRepository {
  /**
   * Tìm user theo email
   */
  async findByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
    })
  }

  /**
   * Tìm user theo ID
   */
  async findById(id: string) {
    return await prisma.user.findUnique({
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
    })
  }

  /**
   * Tạo user mới
   */
  async create(data: CreateUserDto) {
    return await prisma.user.create({
      data,
    })
  }

  /**
   * Lấy danh sách users với filters
   */
  async findAll(filters?: UserFilters) {
    const where: any = {}

    if (filters?.role) {
      where.role = filters.role
    }

    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive
    }

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { email: { contains: filters.search } },
      ]
    }

    return await prisma.user.findMany({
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
    })
  }

  /**
   * Đếm số users theo filters
   */
  async count(filters?: UserFilters) {
    const where: any = {}

    if (filters?.role) {
      where.role = filters.role
    }

    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive
    }

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { email: { contains: filters.search } },
      ]
    }

    return await prisma.user.count({ where })
  }

  /**
   * Cập nhật user
   */
  async updateById(id: string, data: UpdateUserDto) {
    return await prisma.user.update({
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
    })
  }

  /**
   * Xóa user (soft delete - set isActive = false)
   */
  async softDelete(id: string) {
    return await prisma.user.update({
      where: { id },
      data: { isActive: false },
    })
  }

  /**
   * Xóa user (hard delete - xóa khỏi database)
   */
  async deleteById(id: string) {
    return await prisma.user.delete({
      where: { id },
    })
  }

  /**
   * Kích hoạt lại user
   */
  async activate(id: string) {
    return await prisma.user.update({
      where: { id },
      data: { isActive: true },
    })
  }

  /**
   * Vô hiệu hóa user
   */
  async deactivate(id: string) {
    return await prisma.user.update({
      where: { id },
      data: { isActive: false },
    })
  }
}
