import test from 'node:test'
import assert from 'node:assert/strict'
import { rankEmbedding } from '../src/recognition/matching.js'

const query = [1, 2]
const fromScores = (scores) => (_query, enrolled) => scores[enrolled[0]]

test('returns candidate only above provisional threshold with enough margin', () => {
  assert.deepEqual(rankEmbedding(query, [{ personId: 'a', embedding: [0, 0] }, { personId: 'b', embedding: [1, 1] }], fromScores({ 0: 0.82, 1: 0.4 })), { status: 'candidate', personId: 'a', score: 0.82 })
})
test('returns unknown when the best score is below threshold or no samples exist', () => {
  assert.equal(rankEmbedding(query, [{ personId: 'a', embedding: [0, 0] }], fromScores({ 0: 0.4 })).status, 'unknown')
  assert.equal(rankEmbedding(query, [], fromScores({})).status, 'unknown')
})
test('returns ambiguous when two profiles score too closely', () => {
  assert.equal(rankEmbedding(query, [{ personId: 'a', embedding: [0, 0] }, { personId: 'b', embedding: [1, 1] }], fromScores({ 0: 0.81, 1: 0.78 })).status, 'ambiguous')
})
test('ignores descriptor vectors of an incompatible size', () => {
  assert.equal(rankEmbedding(query, [{ personId: 'a', embedding: [0] }], () => 1).status, 'unknown')
})
