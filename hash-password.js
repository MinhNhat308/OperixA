/**
 * Simple script to hash passwords using bcryptjs
 * Usage: node hash-password.js [password]
 * Example: node hash-password.js SuperAdmin123!
 */

const bcrypt = require('bcryptjs');

// Get password from command line or use default
const password = process.argv[2] || 'SuperAdmin123!';

// Generate hash with salt rounds = 10 (same as auth system)
const hash = bcrypt.hashSync(password, 10);

console.log('\n==============================================');
console.log('🔐 PASSWORD HASH GENERATOR');
console.log('==============================================\n');
console.log('Original Password:', password);
console.log('\nHashed Password:');
console.log(hash);
console.log('\n==============================================');
console.log('📋 COPY THIS HASH TO USE IN SQL INSERT');
console.log('==============================================\n');

// Also generate SQL statement ready to use
console.log('📝 READY-TO-USE SQL:\n');
console.log(`INSERT INTO [User] (id, name, email, password, role, isActive, createdAt, updatedAt)`);
console.log(`VALUES (`);
console.log(`  NEWID(),`);
console.log(`  'Super Admin',`);
console.log(`  'superadmin@operix.com',`);
console.log(`  '${hash}',`);
console.log(`  'SUPER_ADMIN',`);
console.log(`  1,`);
console.log(`  GETDATE(),`);
console.log(`  GETDATE()`);
console.log(`);\n`);

console.log('✅ Now copy the SQL above and run it in DBeaver!');
console.log('🔑 Login credentials:');
console.log('   Email: superadmin@operix.com');
console.log(`   Password: ${password}\n`);
