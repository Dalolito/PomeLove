import bcrypt from 'bcryptjs';

const BCRYPT_COST = 12;

const password = process.argv[2];

if (!password) {
  console.error("Usage: npm run admin:hash -- '<password>'");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, BCRYPT_COST);

console.log(`Railway:    ADMIN_PASSWORD_HASH=${hash}`);
console.log(`.env.local: ADMIN_PASSWORD_HASH=${hash.replaceAll('$', '\\$')}`);
