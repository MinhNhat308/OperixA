/**
 * Script đơn giản hash password
 * Chạy: npx ts-node src/scripts/hashPassword.ts
 */

import bcrypt from 'bcryptjs'

const password = 'SuperAdmin123!'

async function hashPassword() {
  const hashed = await bcrypt.hash(password, 10)
  
  console.log('=' .repeat(70))
  console.log('Password Hash Generator')
  console.log('=' .repeat(70))
  console.log(`Original Password: ${password}`)
  console.log(`Hashed Password:   ${hashed}`)
  console.log('=' .repeat(70))
  console.log('\nSQL để insert SUPER_ADMIN:')
  console.log('=' .repeat(70))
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
  `)
  console.log('=' .repeat(70))
}

hashPassword()
