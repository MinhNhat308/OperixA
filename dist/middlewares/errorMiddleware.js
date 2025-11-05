"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = void 0;
const AppError_1 = require("../utils/AppError");
const logger_1 = require("../utils/logger");
const errorMiddleware = (err, req, res, next) => {
    // Default error
    let statusCode = 500;
    let message = 'Có lỗi xảy ra trên server';
    // Nếu là AppError (operational error)
    if (err instanceof AppError_1.AppError) {
        statusCode = err.statusCode;
        message = err.message;
        // Log operational errors as warnings (expected errors)
        logger_1.logger.warn(`Operational Error: ${message}`, {
            statusCode,
            url: req.url,
            method: req.method,
            ip: req.ip,
            userId: req.user?.userId,
        });
    }
    else {
        // Log programming/unknown errors as errors
        logger_1.logger.error(`Unexpected Error: ${err.message}`, err, {
            url: req.url,
            method: req.method,
            body: req.body,
            params: req.params,
            query: req.query,
            ip: req.ip,
            userId: req.user?.userId,
        });
    }
    // Response
    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && {
            error: err.message,
            stack: err.stack,
        }),
    });
};
exports.errorMiddleware = errorMiddleware;
