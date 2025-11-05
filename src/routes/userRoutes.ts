import { Router } from 'express'
import { UserController } from '../controllers/userController'
import { authMiddleware } from '../middlewares/authMiddleware'
import { roleMiddleware } from '../middlewares/roleMiddleware'
import { ROLES } from '../utils/constants'

const router = Router()
const userController = new UserController()

// ==========================================
// PUBLIC ROUTES - Authentication
// ==========================================
router.post('/register', userController.register)
router.post('/login', userController.login)

// ==========================================
// PROTECTED ROUTES - User Profile
// ==========================================
router.get('/profile', authMiddleware, userController.getProfile)
router.post(
  '/change-password',
  authMiddleware,
  userController.changePassword
)

// ==========================================
// ADMIN ROUTES - User Management
// ==========================================

/**
 * GET /api/users - Lấy danh sách users
 * Access: SUPER_ADMIN, ADMIN
 */
router.get(
  '/users',
  authMiddleware,
  roleMiddleware([ROLES.SUPER_ADMIN, ROLES.ADMIN]),
  userController.getAllUsers
)

/**
 * GET /api/users/:id - Lấy thông tin user theo ID
 * Access: SUPER_ADMIN, ADMIN
 */
router.get(
  '/users/:id',
  authMiddleware,
  roleMiddleware([ROLES.SUPER_ADMIN, ROLES.ADMIN]),
  userController.getUserById
)

/**
 * PUT /api/users/:id - Cập nhật user
 * Access: SUPER_ADMIN, ADMIN
 */
router.put(
  '/users/:id',
  authMiddleware,
  roleMiddleware([ROLES.SUPER_ADMIN, ROLES.ADMIN]),
  userController.updateUser
)

/**
 * DELETE /api/users/:id - Xóa user (soft delete)
 * Access: SUPER_ADMIN, ADMIN
 */
router.delete(
  '/users/:id',
  authMiddleware,
  roleMiddleware([ROLES.SUPER_ADMIN, ROLES.ADMIN]),
  userController.deleteUser
)

/**
 * DELETE /api/users/:id/permanent - Xóa vĩnh viễn user
 * Access: SUPER_ADMIN only
 */
router.delete(
  '/users/:id/permanent',
  authMiddleware,
  roleMiddleware([ROLES.SUPER_ADMIN]),
  userController.permanentDeleteUser
)

/**
 * PATCH /api/users/:id/activate - Kích hoạt user
 * Access: SUPER_ADMIN, ADMIN
 */
router.patch(
  '/users/:id/activate',
  authMiddleware,
  roleMiddleware([ROLES.SUPER_ADMIN, ROLES.ADMIN]),
  userController.activateUser
)

/**
 * PATCH /api/users/:id/deactivate - Vô hiệu hóa user
 * Access: SUPER_ADMIN, ADMIN
 */
router.patch(
  '/users/:id/deactivate',
  authMiddleware,
  roleMiddleware([ROLES.SUPER_ADMIN, ROLES.ADMIN]),
  userController.deactivateUser
)

export default router
