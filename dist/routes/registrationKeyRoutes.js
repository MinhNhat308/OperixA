"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const registrationKeyController_1 = require("../controllers/registrationKeyController");
const router = (0, express_1.Router)();
const controller = new registrationKeyController_1.RegistrationKeyController();
/**
 * @route   POST /api/admin/registration-keys
 * @desc    Tạo mã đăng ký mới (chỉ SUPER_ADMIN)
 * @access  Private (SUPER_ADMIN)
 * @body    { role: string, expiresInDays?: number, createdBy: string }
 */
router.post('/', controller.create.bind(controller));
/**
 * @route   GET /api/admin/registration-keys
 * @desc    Lấy danh sách tất cả mã đăng ký (SUPER_ADMIN/ADMIN)
 * @access  Private (SUPER_ADMIN, ADMIN)
 * @query   ?isUsed=true/false (optional filter)
 */
router.get('/', controller.getAll.bind(controller));
/**
 * @route   DELETE /api/admin/registration-keys/:id
 * @desc    Xóa mã đăng ký (chỉ SUPER_ADMIN)
 * @access  Private (SUPER_ADMIN)
 * @param   id - Registration key ID
 */
router.delete('/:id', controller.delete.bind(controller));
exports.default = router;
