import { Request, Response } from 'express'
import { Skill } from '../models/skill'
import { serializeSkill } from '../services/serializers'

export async function listSkills(req: Request, res: Response) {
  const filter: Record<string, unknown> = {}
  if (typeof req.query.category === 'string') filter.category = req.query.category
  if (typeof req.query.q === 'string' && req.query.q.trim()) {
    filter.name = { $regex: req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
  }
  const skills = await Skill.find(filter).sort({ category: 1, name: 1 })
  const categories = await Skill.distinct('category')
  res.json({ skills: skills.map(serializeSkill), categories: categories.sort() })
}
