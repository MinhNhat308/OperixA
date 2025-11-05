import bcrypt from 'bcryptjs'
import { UserRepository } from '../repositories/userRepository'
import { RegistrationKeyService } from './registrationKeyService'
import { AppError } from '../utils/AppError'
import { generateToken } from '../utils/jwt'
import { getPermissionsByRole, ROLES, isValidRole } from '../utils/constants'

export interface RegisterDto {
  name: string
  email: string
  password: string
  registrationKey: string // BẮT BUỘC phải có key
}

export interface LoginDto {
  email: string
  password: string
}

export interface AuthResponse {
  user: {
    id: string
    name: string
    email: string
    role: string
    permissions: string[]
  }
  token: string
}

export class UserService {
  private userRepository: UserRepository
  private regKeyService: RegistrationKeyService

  constructor() {
    this.userRepository = new UserRepository()
    this.regKeyService = new RegistrationKeyService()
  }

  async register(data: RegisterDto): Promise<AuthResponse> {
    const { name, email, password, registrationKey } = data

    // 1. Kiểm tra registration key
    if (!registrationKey) {
      throw new AppError('Vui lòng nhập mã đăng ký', 400)
    }

    const { role } = await this.regKeyService.validateKey(registrationKey)

    if (!role) {
      throw new AppError('Mã đăng ký không hợp lệ', 400)
    }

    // 2. Kiểm tra email đã tồn tại
    const existingUser = await this.userRepository.findByEmail(email)
    if (existingUser) {
      throw new AppError('Email đã được sử dụng', 400)
    }

    // 3. Validate password
    if (password.length < 6) {
      throw new AppError('Mật khẩu phải có ít nhất 6 ký tự', 400)
    }

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // 5. Tạo user mới với role từ registration key
    const user = await this.userRepository.create({
      name,
      email,
      password: hashedPassword,
      role, // Role từ registration key
    })

    // 6. Đánh dấu key đã sử dụng
    await this.regKeyService.useKey(registrationKey, email)

    // 7. Lấy permissions theo role
    const permissions = getPermissionsByRole(role as any)

    // 8. Tạo JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
    })

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions,
      },
      token,
    }
  }

  async login(data: LoginDto): Promise<AuthResponse> {
    const { email, password } = data

    // Tìm user theo email
    const user = await this.userRepository.findByEmail(email)
    if (!user) {
      throw new AppError('Email hoặc mật khẩu không đúng', 401)
    }

    // Kiểm tra password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      throw new AppError('Email hoặc mật khẩu không đúng', 401)
    }

    // Lấy permissions theo role
    const permissions = getPermissionsByRole(user.role as any)

    // Tạo JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
    })

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions,
      },
      token,
    }
  }

  async getUserById(id: string) {
    const user = await this.userRepository.findById(id)
    if (!user) {
      throw new AppError('Không tìm thấy user', 404)
    }

    const permissions = getPermissionsByRole(user.role as any)

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }
  }

  /**
   * Lấy danh sách users với filters
   */
  async getAllUsers(filters?: {
    role?: string
    isActive?: boolean
    search?: string
  }) {
    const users = await this.userRepository.findAll(filters)
    const total = await this.userRepository.count(filters)

    return {
      users: users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        permissions: getPermissionsByRole(user.role as any),
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })),
      total,
    }
  }

  /**
   * Cập nhật user
   */
  async updateUser(id: string, data: {
    name?: string
    email?: string
    role?: string
  }) {
    // Kiểm tra user tồn tại
    const existingUser = await this.userRepository.findById(id)
    if (!existingUser) {
      throw new AppError('Không tìm thấy user', 404)
    }

    // Nếu đổi email, check email mới có bị trùng không
    if (data.email && data.email !== existingUser.email) {
      const emailExists = await this.userRepository.findByEmail(data.email)
      if (emailExists) {
        throw new AppError('Email đã được sử dụng', 400)
      }
    }

    // Validate role nếu có
    if (data.role && !isValidRole(data.role)) {
      throw new AppError(
        `Role không hợp lệ. Chỉ chấp nhận: ${Object.values(ROLES).join(', ')}`,
        400
      )
    }

    const updatedUser = await this.userRepository.updateById(id, data)

    return {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      isActive: updatedUser.isActive,
      permissions: getPermissionsByRole(updatedUser.role as any),
      updatedAt: updatedUser.updatedAt,
    }
  }

  /**
   * Xóa user (soft delete)
   */
  async deleteUser(id: string) {
    const user = await this.userRepository.findById(id)
    if (!user) {
      throw new AppError('Không tìm thấy user', 404)
    }

    // Không cho xóa SUPER_ADMIN
    if (user.role === ROLES.SUPER_ADMIN) {
      throw new AppError('Không thể xóa SUPER_ADMIN', 403)
    }

    await this.userRepository.softDelete(id)
  }

  /**
   * Xóa vĩnh viễn user (hard delete)
   */
  async permanentDeleteUser(id: string) {
    const user = await this.userRepository.findById(id)
    if (!user) {
      throw new AppError('Không tìm thấy user', 404)
    }

    // Không cho xóa SUPER_ADMIN
    if (user.role === ROLES.SUPER_ADMIN) {
      throw new AppError('Không thể xóa SUPER_ADMIN', 403)
    }

    await this.userRepository.deleteById(id)
  }

  /**
   * Kích hoạt user
   */
  async activateUser(id: string) {
    const user = await this.userRepository.findById(id)
    if (!user) {
      throw new AppError('Không tìm thấy user', 404)
    }

    await this.userRepository.activate(id)

    return {
      message: 'User đã được kích hoạt',
      userId: id,
    }
  }

  /**
   * Vô hiệu hóa user
   */
  async deactivateUser(id: string) {
    const user = await this.userRepository.findById(id)
    if (!user) {
      throw new AppError('Không tìm thấy user', 404)
    }

    // Không cho vô hiệu hóa SUPER_ADMIN
    if (user.role === ROLES.SUPER_ADMIN) {
      throw new AppError('Không thể vô hiệu hóa SUPER_ADMIN', 403)
    }

    await this.userRepository.deactivate(id)

    return {
      message: 'User đã bị vô hiệu hóa',
      userId: id,
    }
  }

  /**
   * Đổi password user
   */
  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string
  ) {
    const user = await this.userRepository.findByEmail(
      (await this.userRepository.findById(userId))?.email || ''
    )

    if (!user) {
      throw new AppError('User không tồn tại', 404)
    }

    // Verify old password
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password)
    if (!isPasswordValid) {
      throw new AppError('Mật khẩu cũ không đúng', 401)
    }

    // Validate new password
    if (newPassword.length < 6) {
      throw new AppError('Mật khẩu mới phải có ít nhất 6 ký tự', 400)
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    await this.userRepository.updateById(userId, {
      password: hashedPassword,
    })

    return {
      message: 'Đổi mật khẩu thành công',
    }
  }
}
