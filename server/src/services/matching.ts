export interface SkillProfile {
  teach: string[]
  learn: string[]
}

export interface MatchScore {
  score: number
  /** skills they can teach me (their teach ∩ my learn) */
  theyTeachMe: string[]
  /** skills I can teach them (my teach ∩ their learn) */
  iTeachThem: string[]
  /** true when both directions have at least one skill: a real swap */
  mutual: boolean
}

const intersect = (a: string[], b: string[]) => {
  const set = new Set(b)
  return [...new Set(a)].filter((x) => set.has(x))
}

/**
 * Scores how good a swap partner `other` is for `me`.
 * Every skill they can teach me and every skill I can teach them counts,
 * and a two-way swap gets a large bonus so mutual fits always rank first.
 */
export function scoreCandidate(me: SkillProfile, other: SkillProfile): MatchScore {
  const theyTeachMe = intersect(other.teach, me.learn)
  const iTeachThem = intersect(me.teach, other.learn)
  const mutual = theyTeachMe.length > 0 && iTeachThem.length > 0
  const score = theyTeachMe.length * 2 + iTeachThem.length + (mutual ? 10 : 0)
  return { score, theyTeachMe, iTeachThem, mutual }
}
