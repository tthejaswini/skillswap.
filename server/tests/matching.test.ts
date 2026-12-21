import { describe, expect, it } from 'vitest'
import { scoreCandidate } from '../src/services/matching'

describe('scoreCandidate', () => {
  const me = { teach: ['python'], learn: ['guitar'] }

  it('ranks a two-way swap above a one-way fit', () => {
    const swap = scoreCandidate(me, { teach: ['guitar'], learn: ['python'] })
    const oneWay = scoreCandidate(me, { teach: ['guitar'], learn: ['chess'] })
    expect(swap.mutual).toBe(true)
    expect(oneWay.mutual).toBe(false)
    expect(swap.score).toBeGreaterThan(oneWay.score)
  })

  it('reports which skills each side can teach', () => {
    const r = scoreCandidate(me, { teach: ['guitar', 'piano'], learn: ['python'] })
    expect(r.theyTeachMe).toEqual(['guitar'])
    expect(r.iTeachThem).toEqual(['python'])
  })

  it('scores zero when nothing overlaps', () => {
    const r = scoreCandidate(me, { teach: ['chess'], learn: ['yoga'] })
    expect(r.score).toBe(0)
    expect(r.mutual).toBe(false)
  })
})
