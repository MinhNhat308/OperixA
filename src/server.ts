import app from './app'
import prisma from './config/database'
import { logger } from './utils/logger'

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect()
    logger.info('Database connected successfully')
    console.log('✅ Database connected successfully!')

    // Start server
    app.listen(PORT, () => {
      logger.info(`Server started on port ${PORT}`)
      console.log(`🚀 Server is running on http://localhost:${PORT}`)
      console.log(`📡 API endpoints:`)
      console.log(`   - POST http://localhost:${PORT}/api/auth/register`)
      console.log(`   - POST http://localhost:${PORT}/api/auth/login`)
      console.log(`   - GET  http://localhost:${PORT}/api/auth/profile (protected)`)
      console.log(`📝 Logs directory: ./logs/`)
    })
  } catch (error) {
    logger.error('Failed to start server', error)
    console.error('❌ Failed to start server:', error)
    process.exit(1)
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Shutting down server...')
  console.log('\n🛑 Shutting down server...')
  await prisma.$disconnect()
  process.exit(0)
})

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', error)
  console.error('💥 Uncaught Exception:', error)
  process.exit(1)
})

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', reason as Error, { promise })
  console.error('💥 Unhandled Rejection:', reason)
  process.exit(1)
})

startServer()
