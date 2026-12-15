export const MATCH_CONFIG = { minimumSimilarity: 0.5, minimumMargin: 0.08, stableFrames: 3 }

export function humanSimilarity(a, b) {
  if (a.length !== b.length) return 0
  let sum = 0
  for (let index = 0; index < a.length; index += 1) sum += (a[index] - b[index]) ** 2
  const distance = Math.round(100 * 25 * sum) / 100
  if (distance === 0) return 1
  const normalized = (1 - Math.sqrt(distance) / 100 - 0.2) / (0.8 - 0.2)
  return Math.round(100 * Math.max(Math.min(normalized, 1), 0)) / 100
}

export function rankEmbedding(query, samples, similarity) {
  if (!samples.length) return { status: 'unknown' }
  const scores = new Map()
  for (const sample of samples) {
    if (sample.embedding.length !== query.length) continue
    const score = similarity(query, sample.embedding)
    scores.set(sample.personId, Math.max(scores.get(sample.personId) ?? 0, score))
  }
  const ranked = [...scores].sort((a, b) => b[1] - a[1])
  const top = ranked[0]
  if (!top || top[1] < MATCH_CONFIG.minimumSimilarity) return { status: 'unknown', score: top?.[1] }
  if (ranked[1] && top[1] - ranked[1][1] < MATCH_CONFIG.minimumMargin) return { status: 'ambiguous', score: top[1] }
  return { status: 'candidate', personId: top[0], score: top[1] }
}
