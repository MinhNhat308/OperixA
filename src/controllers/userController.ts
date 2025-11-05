import { Request, Response, NextFunction } from 'express'
import { UserService } from '../services/userService'
import { AppError } from '../utils/AppError'
import { asyncHandler } from '../utils/asyncHandler'
import { logger } from '../utils/logger'

export class UserController {
  private userService: UserService

  constructor() {
    this.userService = new UserService()
  }

  // ==========================================
  // AUTH ENDPOINTS (Public)
  // ==========================================

  // Đăng ký user mới
  register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password, registrationKey } = req.body

    // Validate input
    if (!name || !email || !password || !registrationKey) {
      throw new AppError('Vui lòng cung cấp đầy đủ thông tin (name, email, password, registrationKey)', 400)
    }

    logger.info('User registration attempt', { email, hasKey: !!registrationKey })

    const result = await this.userService.register({ name, email, password, registrationKey })

    logger.info('User registered successfully', { 
      userId: result.user.id, 
      email: result.user.email, 
      role: result.user.role 
    })

    res.status(201).json({
      success: true,
      message: 'Đăng ký thành công',
      data: result,
    })
  })

  // Đăng nhập
  login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body

    // Validate input
    if (!email || !password) {
      throw new AppError('Vui lòng nhập email và mật khẩu', 400)
    }

    logger.info('User login attempt', { email })

    const result = await this.userService.login({ email, password })

    logger.info('User logged in successfully', { userId: result.user.id, email: result.user.email })

    res.status(200).json({
      success: true,
      message: 'Đăng nhập thành công',
      data: result,
    })
  })

  // Lấy profile (protected)
  getProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    // req.user được set bởi auth middleware
    const userId = (req as any).user?.userId

    if (!userId) {
      throw new AppError('Không tìm thấy thông tin user', 401)
    }

    logger.debug('Get profile request', { userId })

    const user = await this.userService.getUserById(userId)

    res.status(200).json({
      success: true,
      data: user,
    })
  })

  // ==========================================
  // USER MANAGEMENT ENDPOINTS (Admin)
  // ==========================================

  /**
   * Lấy danh sách users
   * GET /api/users?role=ADMIN&isActive=true&search=nguyen
   */
  getAllUsers = asyncHandler(async (req: Request, res: Response) => {
    const { role, isActive, search } = req.query

    const filters: any = {}
    if (role) filters.role = role as string
    if (isActive !== undefined) filters.isActive = isActive === 'true'
    if (search) filters.search = search as string

    logger.info('Get all users request', { filters })

    const result = await this.userService.getAllUsers(filters)

    res.json({
      success: true,
      data: result.users,
      total: result.total,
    })
  })

  /**
   * Lấy thông tin user theo ID
   * GET /api/users/:id
   */
  getUserById = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.params.id

    logger.info('Get user by ID request', { userId })

    const user = await this.userService.getUserById(userId)

    res.json({
      success: true,
      data: user,
    })
  })

  /**
   * Cập nhật thông tin user
   * PUT /api/users/:id
   */
  updateUser = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.params.id
    const { name, email, role } = req.body

    logger.info('Update user request', { userId, name, email, role })

    const updatedUser = await this.userService.updateUser(userId, {
      name,
      email,
      role,
    })

    res.json({
      success: true,
      message: 'Cập nhật user thành công',
      data: updatedUser,
    })
  })

  /**
   * Xóa user (soft delete)
   * DELETE /api/users/:id
   */
  deleteUser = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.params.id

    logger.info('Delete user request', { userId })

    await this.userService.deleteUser(userId)

    res.json({
      success: true,
      message: 'Xóa user thành công',
    })
  })

  /**
   * Xóa vĩnh viễn user
   * DELETE /api/users/:id/permanent
   */
  permanentDeleteUser = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.params.id

    logger.warn('Permanent delete user request', { userId })

    await this.userService.permanentDeleteUser(userId)

    res.json({
      success: true,
      message: 'Xóa vĩnh viễn user thành công',
    })
  })

  /**
   * Kích hoạt user
   * PATCH /api/users/:id/activate
   */
  activateUser = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.params.id

    logger.info('Activate user request', { userId })

    const result = await this.userService.activateUser(userId)

    res.json({
      success: true,
      message: result.message,
    })
  })

  /**
   * Vô hiệu hóa user
   * PATCH /api/users/:id/deactivate
   */
  deactivateUser = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.params.id

    logger.info('Deactivate user request', { userId })

    const result = await this.userService.deactivateUser(userId)

    res.json({
      success: true,
      message: result.message,
    })
  })

  /**
   * Đổi password
   * POST /api/users/change-password
   */
  changePassword = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.userId
    const { oldPassword, newPassword } = req.body

    if (!oldPassword || !newPassword) {
      throw new AppError(
        'Vui lòng cung cấp mật khẩu cũ và mật khẩu mới',
        400
      )
    }

    logger.info('Change password request', { userId })

    const result = await this.userService.changePassword(
      userId,
      oldPassword,
      newPassword
    )

    res.json({
      success: true,
      message: result.message,
    })
  })
}
