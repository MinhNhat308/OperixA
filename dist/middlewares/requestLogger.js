"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLogger = void 0;
const logger_1 = require("../utils/logger");
const requestLogger = (req, res, next) => {
    const startTime = Date.now();
    // Log khi response hoàn thành
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        logger_1.logger.http(req, res, duration);
    });
    next();
};
exports.requestLogger = requestLogger;
