export type Sample = { personId: string; embedding: number[] }
export type Recognition = { status: 'unknown' | 'ambiguous' | 'candidate'; personId?: string; score?: number }
export const MATCH_CONFIG: { minimumSimilarity: number; minimumMargin: number; stableFrames: number }
export function humanSimilarity(a: number[], b: number[]): number
export function rankEmbedding(query: number[], samples: Sample[], similarity: (a: number[], b: number[]) => number): Recognition
