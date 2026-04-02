export type EntryType = 'new' | 'improved' | 'fixed' | 'breaking'
export type EntryStatus = 'draft' | 'published'

export interface Org {
  id: string
  slug: string
  name: string
  user_id: string
  created_at: string
}

export interface ChangelogEntry {
  id: string
  org_id: string
  title: string
  body: string
  type: EntryType
  status: EntryStatus
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface Subscriber {
  id: string
  org_id: string
  email: string
  confirmed: boolean
  created_at: string
}
