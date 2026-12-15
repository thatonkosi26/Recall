import type { Memory, Person, Reminder } from '../types'

export const demoPerson: Person = {
  id: 'margaret-wilson',
  name: 'Margaret Wilson',
  relationship: 'Grandmother',
  lastConversation: 'We spoke about the family gathering and how excited she was to see everyone.',
  lastInteraction: '2 days ago',
  location: 'Johannesburg, South Africa',
  initials: 'MW',
}

export const demoPeople: Person[] = [
  demoPerson,
  { id: 'david-wilson', name: 'David Wilson', relationship: 'Son', lastConversation: 'David is visiting this weekend.', lastInteraction: 'Yesterday', location: 'Johannesburg, South Africa', initials: 'DW' },
  { id: 'sarah-jones', name: 'Sarah Jones', relationship: 'Friend', lastConversation: 'You planned to have tea together soon.', lastInteraction: 'Last week', location: 'Johannesburg, South Africa', initials: 'SJ' },
]

export const initialReminders: Reminder[] = [
  { id: 'family-dinner', title: 'Family Dinner', date: '2026-12-16', time: '19:00', kind: 'family' },
  { id: 'birthday', title: "Margaret's Birthday", date: '2026-12-22', kind: 'birthday' },
  { id: 'doctor', title: "Doctor's appointment", date: '2026-12-23', time: '10:30', kind: 'health' },
]

export function getDemoReminders(): Reminder[] {
  try {
    const stored = localStorage.getItem('recall-demo-reminders')
    return stored ? JSON.parse(stored) as Reminder[] : initialReminders
  } catch {
    return initialReminders
  }
}

export const demoMemories: Memory[] = [
  { id: 'memory-1', person: 'Margaret Wilson', summary: 'We spoke about her garden and the upcoming family dinner.', date: 'Today, 14:32', location: 'Living room' },
  { id: 'memory-2', person: 'David Wilson', summary: 'David said he would visit this weekend and bring the photo album.', date: 'Yesterday, 16:10', location: 'Home' },
  { id: 'memory-3', person: 'Margaret Wilson', summary: 'We talked about planting lavender and her favourite spring flowers.', date: '12 December, 11:05', location: 'Garden' },
]
