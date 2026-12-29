/**
 * Full dev database reseed — run after any prisma migrate reset.
 * Creates Admin User (ADMIN) with email + password, then Snoopy + foster assignment.
 *
 * Usage: npx tsx scripts/reseed-dev.ts --password <password>
 */
import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { getTenantClient } from '../src/lib/tenant'

async function main() {
  const args = process.argv.slice(2)
  const passwordFlag = args.indexOf('--password')

  if (passwordFlag === -1 || !args[passwordFlag + 1]) {
    console.error('Usage: npx tsx scripts/reseed-dev.ts --password <password>')
    process.exit(1)
  }

  const plainPassword = args[passwordFlag + 1]
  const db = getTenantClient('dar')

  // ── Clean up any duplicate volunteers ──────────────────────────────────────
  const existing = await db.volunteer.findMany({
    where: { firstName: 'Admin', lastName: 'User' },
    orderBy: { createdAt: 'asc' },
  })

  if (existing.length > 1) {
    const toDelete = existing.slice(1).map((v) => v.id)
    await db.fosterAssignment.deleteMany({ where: { fosterId: { in: toDelete } } })
    await db.volunteer.deleteMany({ where: { id: { in: toDelete } } })
    console.log(`Deleted ${toDelete.length} duplicate volunteer(s)`)
  }

  // ── Upsert Admin User ───────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash(plainPassword, 12)

  let admin
  if (existing.length >= 1) {
    admin = await db.volunteer.update({
      where: { id: existing[0].id },
      data: { email: 'admin@example.org', passwordHash, roles: ['ADMIN'] },
    })
  } else {
    admin = await db.volunteer.create({
      data: {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@example.org',
        phone: '080 000 0000',
        passwordHash,
        roles: ['ADMIN'],
      },
    })
  }

  console.log(`✓ Volunteer: ${admin.firstName} ${admin.lastName} (${admin.email}) — ID: ${admin.id}`)

  // ── Upsert Snoopy ──────────────────────────────────────────────────────────
  const existingAnimal = await db.animal.findFirst({
    where: { officialName: 'Snoopy' },
  })

  let snoopy
  if (existingAnimal) {
    snoopy = existingAnimal
    console.log(`✓ Animal: Snoopy already exists — ID: ${snoopy.id}`)
  } else {
    snoopy = await db.animal.create({
      data: {
        officialName: 'Snoopy',
        nickname: 'Snoopy',
        species: 'CAT',
        breed: 'DSH',
        description: 'Orange tabby',
        gender: 'MALE_NEUTERED',
        dobIsEstimate: true,
        ageAtIntake: '~8 months',
        intakeDate: new Date('2026-03-30'),
        intakeSource: 'STRAY',
        status: 'FOSTERED',
      },
    })
    console.log(`✓ Animal: Snoopy created — ID: ${snoopy.id}`)
  }

  // ── Foster assignment ──────────────────────────────────────────────────────
  const existingAssignment = await db.fosterAssignment.findFirst({
    where: { animalId: snoopy.id, fosterId: admin.id },
  })

  if (!existingAssignment) {
    await db.fosterAssignment.create({
      data: {
        animalId: snoopy.id,
        fosterId: admin.id,
        startDate: new Date('2026-03-30'),
        isActive: true,
      },
    })
    console.log(`✓ FosterAssignment: Snoopy → Admin User`)
  } else {
    console.log(`✓ FosterAssignment: already exists`)
  }

  console.log('\nDev seed complete.')
  console.log(`Login: admin@example.org / <your password>`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
