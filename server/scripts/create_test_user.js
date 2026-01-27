const prisma = require('../src/prismaClient');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

async function run() {
  const username = process.env.TEST_USERNAME || 'apitestuser';
  const email = process.env.TEST_EMAIL || 'apitest@example.com';
  const password = process.env.TEST_PASSWORD || 'TestPass123';
  try {
    let user = await prisma.user.findFirst({ where: { OR: [{ username }, { email }] } });
    if (!user) {
      const hash = await bcrypt.hash(password, 10);
      user = await prisma.user.create({ data: { username, email, password: hash, displayName: username } });
      console.log('Created user:', user.id, user.username);
    } else {
      console.log('User exists:', user.id, user.username);
    }
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'change_this_to_a_strong_secret', { expiresIn: '7d' });
    console.log('JWT:', token);
  } catch (err) {
    console.error('Error creating test user:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

run();
