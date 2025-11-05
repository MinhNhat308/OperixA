"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const registrationKeyRoutes_1 = __importDefault(require("./routes/registrationKeyRoutes"));
const errorMiddleware_1 = require("./middlewares/errorMiddleware");
const requestLogger_1 = require("./middlewares/requestLogger");
const authMiddleware_1 = require("./middlewares/authMiddleware");
const roleMiddleware_1 = require("./middlewares/roleMiddleware");
const constants_1 = require("./utils/constants");
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
// Middlewares
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Request logging
app.use(requestLogger_1.requestLogger);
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
    });
});
// ==========================================
// PUBLIC ROUTES
// ==========================================
// /api/auth/register, /api/auth/login, /api/auth/profile
app.use('/api/auth', userRoutes_1.default);
// ==========================================
// ADMIN ROUTES
// ==========================================
// Registration Keys Management (SUPER_ADMIN only)
app.use('/api/admin/registration-keys', authMiddleware_1.authMiddleware, (0, roleMiddleware_1.roleMiddleware)([constants_1.ROLES.SUPER_ADMIN]), registrationKeyRoutes_1.default);
// User Management (SUPER_ADMIN, ADMIN)
// /api/users/* routes are defined in userRoutes
app.use('/api', userRoutes_1.default);
// Error handling middleware (phải đặt cuối cùng)
app.use(errorMiddleware_1.errorMiddleware);
exports.default = app;
