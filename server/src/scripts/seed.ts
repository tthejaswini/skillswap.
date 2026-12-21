import bcrypt from 'bcryptjs'
import { connectDB, disconnectDB } from '../config/db'
import { Skill } from '../models/skill'
import { User } from '../models/user'
import { Swipe } from '../models/swipe'
import { Match } from '../models/match'
import { SKILLS } from '../data/skills'
import { DEMO_DOMAIN, DEMO_PASSWORD, PERSONAS } from '../data/demoUsers'

async function main() {
  await connectDB()

  // Skills: upsert, so re-running never duplicates
  const idByName = new Map<string, string>()
  for (const [category, names] of Object.entries(SKILLS)) {
    for (const name of names) {
      const skill = await Skill.findOneAndUpdate({ name }, { name, category }, { upsert: true, returnDocument: 'after' })
      idByName.set(name, String(skill._id))
    }
  }
  console.log(`Skills ready: ${idByName.size} in ${Object.keys(SKILLS).length} categories`)

  if (process.argv.includes('--skills-only')) {
    console.log('Skills only: demo users skipped')
    await disconnectDB()
    return
  }

  // Demo users: replace any previous ones (and their swipes/matches)
  const old = await User.find({ email: { $regex: `${DEMO_DOMAIN}$` } }).distinct('_id')
  await Swipe.deleteMany({ $or: [{ from: { $in: old } }, { to: { $in: old } }] })
  await Match.deleteMany({ users: { $in: old } })
  await User.deleteMany({ _id: { $in: old } })

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10)
  const id = (name: string) => {
    const v = idByName.get(name)
    if (!v) throw new Error(`Seed data references unknown skill: ${name}`)
    return v
  }
  for (const p of PERSONAS) {
    await User.create({
      name: p.name,
      username: p.username,
      email: `${p.username}${DEMO_DOMAIN}`,
      passwordHash,
      bio: p.bio,
      teach: p.teach.map(id),
      learn: p.learn.map(id),
    })
  }
  console.log(`Demo users: created ${PERSONAS.length} (password for all: ${DEMO_PASSWORD})`)
  await disconnectDB()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
