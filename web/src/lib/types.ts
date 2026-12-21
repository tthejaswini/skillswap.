export interface Skill { id: string; name: string; category: string }
export interface PublicUser { id: string; name: string; username: string; bio: string; teach: Skill[]; learn: Skill[] }
export interface Self extends PublicUser { email: string }
export interface Fit { score: number; mutual: boolean; theyTeachMe: Skill[]; iTeachThem: Skill[] }
export interface Candidate extends PublicUser { fit: Fit }
export interface MatchItem { id: string; matchedAt: string; user: PublicUser & { email: string } }

export interface LastMessage { text: string; fromMe: boolean; createdAt: string }
export interface MatchSummary extends MatchItem { unread: number; lastMessage: LastMessage | null }
export interface ChatMessage { id: string; senderId: string; text: string; createdAt: string; readAt: string | null }
export interface Person { id: string; name: string; username: string }
export type SessionStatus = 'proposed' | 'accepted' | 'declined' | 'cancelled' | 'completed'
export interface SessionItem {
  id: string
  matchId: string
  proposerId: string
  teacher: Person
  learner: Person
  skill: Skill
  startsAt: string
  durationMin: number
  note: string
  meetingUrl: string
  status: SessionStatus
  proposedByMe: boolean
  reviewedByMe: boolean
}
export interface ReviewItem {
  id: string
  rating: number
  comment: string
  createdAt: string
  reviewer: { name: string; username: string }
  skill: string | null
}
export interface Summary { unreadMessages: number; pendingSessions: number }

export interface Rating { average: number | null; count: number }
export type PersonStatus = 'none' | 'liked' | 'passed' | 'matched'
export interface DirectoryPerson extends PublicUser {
  rating: Rating
  status: PersonStatus
  matchId: string | null
  fit: Fit | null
}
export interface SiteStats { people: number; skills: number; categories: number; matches: number; sessionsCompleted: number }

export interface CommunityQuestion { id: string; text: string; answer: string; createdAt: string }
