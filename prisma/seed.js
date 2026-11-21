// Seeds the first admin account.
// Run once after the DB is created:  npm run seed
// Default login:  username = admin   password = admin123
// CHANGE THE PASSWORD after first login (or edit ADMIN_PASSWORD below before seeding).

const { PrismaClient } = require('@prisma/client')
const crypto = require('crypto')

const prisma = new PrismaClient()

const ADMIN_USERNAME = 'admin'
const ADMIN_PASSWORD = 'admin123'

function sha256(s) {
  return crypto.createHash('sha256').update(s).digest('hex')
}

async function main() {
  const existing = await prisma.admin.findUnique({ where: { username: ADMIN_USERNAME } })
  if (existing) {
    console.log(`Admin "${ADMIN_USERNAME}" already exists — skipping.`)
    return
  }
  await prisma.admin.create({
    data: { username: ADMIN_USERNAME, passwordHash: sha256(ADMIN_PASSWORD) },
  })
  console.log(`✅ Admin created — username: ${ADMIN_USERNAME}  password: ${ADMIN_PASSWORD}`)
  console.log('⚠️  Change this password after first login.')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
