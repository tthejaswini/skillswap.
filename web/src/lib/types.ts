export interface Skill { id: string; name: string; category: string }
export interface PublicUser { id: string; name: string; username: string; bio: string; teach: Skill[]; learn: Skill[] }
export interface Self extends PublicUser { email: string }
export interface Fit { score: number; mutual: boolean; theyTeachMe: Skill[]; iTeachThem: Skill[] }
export interface Candidate extends PublicUser { fit: Fit }
export interface MatchItem { id: string; matchedAt: string; user: PublicUser & { email: string } }
