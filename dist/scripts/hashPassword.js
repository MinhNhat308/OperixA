"use strict";
/**
 * Script đơn giản hash password
 * Chạy: npx ts-node src/scripts/hashPassword.ts
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const password = 'SuperAdmin123!';
async function hashPassword() {
    const hashed = await bcryptjs_1.default.hash(password, 10);
    console.log('='.repeat(70));
    console.log('Password Hash Generator');
    console.log('='.repeat(70));
    console.log(`Original Password: ${password}`);
    console.log(`Hashed Password:   ${hashed}`);
    console.log('='.repeat(70));
    console.log('\nSQL để insert SUPER_ADMIN:');
    console.log('='.repeat(70));
    console.log(`
INSERT INTO [User] (name, email, password, role, isActive, createdAt, updatedAt)
VALUES (
  'Super Admin',
  'superadmin@operix.com',
  '${hashed}',
  'SUPER_ADMIN',
  1,
  GETDATE(),
  GETDATE()
);
  `);
    console.log('='.repeat(70));
}
hashPassword();
