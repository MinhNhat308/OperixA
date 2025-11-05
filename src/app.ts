import express, { Application } from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import userRoutes from './routes/userRoutes'
import registrationKeyRoutes from './routes/registrationKeyRoutes'
import { errorMiddleware } from './middlewares/errorMiddleware'
import { requestLogger } from './middlewares/requestLogger'
import { authMiddleware } from './middlewares/authMiddleware'
import { roleMiddleware } from './middlewares/roleMiddleware'
import { ROLES } from './utils/constants'

// Load environment variables
dotenv.config()

const app: Application = express()

// Middlewares
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Request logging
app.use(requestLogger)

// Routes
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'OperixBE API is running!',
    version: '1.0.0',
    features: [
      'Registration Key System',
      'Role-Based Access Control',
      'User Management CRUD',
      'JWT Authentication',
    ],
  })
})

// ==========================================
// PUBLIC ROUTES
// ==========================================
// /api/auth/register, /api/auth/login, /api/auth/profile
app.use('/api/auth', userRoutes)

// ==========================================
// ADMIN ROUTES
// ==========================================

// Registration Keys Management (SUPER_ADMIN only)
app.use(
  '/api/admin/registration-keys',
  authMiddleware,
  roleMiddleware([ROLES.SUPER_ADMIN]),
  registrationKeyRoutes
)

// User Management (SUPER_ADMIN, ADMIN)
// /api/users/* routes are defined in userRoutes
app.use('/api', userRoutes)

// Error handling middleware (phải đặt cuối cùng)
app.use(errorMiddleware)

export default app
