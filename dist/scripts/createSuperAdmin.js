"use strict";
/**
 * Script tạo SUPER_ADMIN đầu tiên
 * Chạy: npx ts-node src/scripts/createSuperAdmin.ts
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = __importDefault(require("../config/database"));
const constants_1 = require("../utils/constants");
async function createSuperAdmin() {
    try {
        console.log('🔧 Bắt đầu tạo SUPER_ADMIN...\n');
        const email = 'superadmin@operix.com';
        const password = 'SuperAdmin123!';
        const name = 'Super Admin';
        // Kiểm tra xem SUPER_ADMIN đã tồn tại chưa
        const existingAdmin = await database_1.default.user.findUnique({
            where: { email },
        });
        if (existingAdmin) {
            console.log('❌ SUPER_ADMIN đã tồn tại trong hệ thống!');
            console.log(`Email: ${existingAdmin.email}`);
            console.log(`Role: ${existingAdmin.role}`);
            console.log(`Created: ${existingAdmin.createdAt}`);
            return;
        }
        // Hash password
        console.log('🔐 Đang hash password...');
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        console.log('✅ Password đã được hash');
        // Tạo SUPER_ADMIN
        console.log('📝 Đang tạo SUPER_ADMIN trong database...');
        const superAdmin = await database_1.default.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: constants_1.ROLES.SUPER_ADMIN,
                isActive: true,
            },
        });
        console.log('\n✅ SUPER_ADMIN đã được tạo thành công!');
        console.log('='.repeat(50));
        console.log(`ID: ${superAdmin.id}`);
        console.log(`Name: ${superAdmin.name}`);
        console.log(`Email: ${superAdmin.email}`);
        console.log(`Role: ${superAdmin.role}`);
        console.log(`Password: ${password}`);
        console.log('='.repeat(50));
        console.log('\n📋 Thông tin đăng nhập:');
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);
        console.log('\n⚠️  LƯU Ý: Vui lòng đổi password sau lần đăng nhập đầu tiên!');
    }
    catch (error) {
        console.error('❌ Lỗi khi tạo SUPER_ADMIN:', error);
        throw error;
    }
    finally {
        await database_1.default.$disconnect();
    }
}
// Chạy script
createSuperAdmin()
    .then(() => {
    console.log('\n✨ Script hoàn tất!');
    process.exit(0);
})
    .catch((error) => {
    console.error('\n💥 Script thất bại:', error);
    process.exit(1);
});
