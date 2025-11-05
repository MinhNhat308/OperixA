import { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/AppError'
import { logger } from '../utils/logger'

export const errorMiddleware = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Default error
  let statusCode = 500
  let message = 'Có lỗi xảy ra trên server'

  // Nếu là AppError (operational error)
  if (err instanceof AppError) {
    statusCode = err.statusCode
    message = err.message

    // Log operational errors as warnings (expected errors)
    logger.warn(`Operational Error: ${message}`, {
      statusCode,
      url: req.url,
      method: req.method,
      ip: req.ip,
      userId: (req as any).user?.userId,
    })
  } else {
    // Log programming/unknown errors as errors
    logger.error(`Unexpected Error: ${err.message}`, err, {
      url: req.url,
      method: req.method,
      body: req.body,
      params: req.params,
      query: req.query,
      ip: req.ip,
      userId: (req as any).user?.userId,
    })
  }

  // Response
  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      error: err.message,
      stack: err.stack,
    }),
  })
}
