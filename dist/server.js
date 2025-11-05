"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const database_1 = __importDefault(require("./config/database"));
const logger_1 = require("./utils/logger");
const PORT = process.env.PORT || 5000;
const startServer = async () => {
    try {
        // Test database connection
        await database_1.default.$connect();
        logger_1.logger.info('Database connected successfully');
        console.log('✅ Database connected successfully!');
        // Start server
        app_1.default.listen(PORT, () => {
            logger_1.logger.info(`Server started on port ${PORT}`);
            console.log(`🚀 Server is running on http://localhost:${PORT}`);
            console.log(`📡 API endpoints:`);
            console.log(`   - POST http://localhost:${PORT}/api/auth/register`);
            console.log(`   - POST http://localhost:${PORT}/api/auth/login`);
            console.log(`   - GET  http://localhost:${PORT}/api/auth/profile (protected)`);
            console.log(`📝 Logs directory: ./logs/`);
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to start server', error);
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};
// Graceful shutdown
process.on('SIGINT', async () => {
    logger_1.logger.info('Shutting down server...');
    console.log('\n🛑 Shutting down server...');
    await database_1.default.$disconnect();
    process.exit(0);
});
// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    logger_1.logger.error('Uncaught Exception', error);
    console.error('💥 Uncaught Exception:', error);
    process.exit(1);
});
// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    logger_1.logger.error('Unhandled Rejection', reason, { promise });
    console.error('💥 Unhandled Rejection:', reason);
    process.exit(1);
});
startServer();
