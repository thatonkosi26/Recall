export interface Person {
  id: string
  name: string
  relationship: string
  lastConversation: string
  lastInteraction: string
  location: string
  initials: string
}

export interface Reminder {
  id: string
  title: string
  date: string
  time?: string
  kind: 'family' | 'health' | 'birthday' | 'other'
}

export interface Memory {
  id: string
  person: string
  summary: string
  date: string
  location: string
}

