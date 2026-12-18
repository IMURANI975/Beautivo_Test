import { hashPassword } from '../src/services/passwordService.js';
import { getUserByEmail, createUser } from '../src/repositories/userRepository.js';
import { closePool } from '../src/config/database.js';

const email = 'admin@beautivo.local';
const password = 'AdminPass123!';
const firstName = 'Beautivo';
const lastName = 'Admin';

async function main() {
  try {
    const existing = await getUserByEmail(email);
    if (existing) {
      console.log(`Admin user already exists: ${email}`);
      console.log('Do not recreate it unless you want to reset the password.');
      return;
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({
      firstName,
      lastName,
      email,
      passwordHash,
      role: 'admin',
    });

    console.log('Admin user created successfully:');
    console.log(`  Email: ${email}`);
    console.log(`  Password: ${password}`);
    console.log(`  User ID: ${user.id}`);
  } catch (error) {
    console.error('Failed to create admin user:', error);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}

main();
