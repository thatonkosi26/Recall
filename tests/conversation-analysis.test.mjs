import test from 'node:test'
import assert from 'node:assert/strict'
import { isAnalysis, normalizeAnalysis } from '../supabase/functions/_shared/analysis.mjs'

const syntheticAnalysis = {
  meaningful_information: true,
  summary: 'Two people discussed a family trip to Durban last December.',
  topics: ['family trip'],
  important_events: ['Visited a beach in Durban'],
  people_mentioned: ['Auntie'],
  relationships: ['The speaker describes Auntie as family'],
  places_mentioned: ['Durban'],
  dates_and_approximate_dates: ['last December'],
  uncertainties: ['The exact trip date is unknown'],
  potential_contradictions: [],
  memories: [{
    description: 'The speaker recalls a family trip to Durban.', people_mentioned: ['Auntie'],
    event_date: null, date_context: 'last December; year not established', place: 'Durban',
    confidence: 0.84, evidence_type: 'explicit',
  }],
}

test('accepts complete structured analysis from a synthetic conversation', () => {
  assert.equal(isAnalysis(syntheticAnalysis), true)
})

test('rejects incomplete analysis and malformed candidate memories', () => {
  const missingSummary = { ...syntheticAnalysis, summary: ' ' }
  const badConfidence = { ...syntheticAnalysis, memories: [{ ...syntheticAnalysis.memories[0], confidence: 1.5 }] }
  const badDate = { ...syntheticAnalysis, memories: [{ ...syntheticAnalysis.memories[0], event_date: 'December 2025' }] }
  assert.equal(isAnalysis(missingSummary), false)
  assert.equal(isAnalysis(badConfidence), false)
  assert.equal(isAnalysis(badDate), false)
})

test('rejects excessive and non-string structured values', () => {
  assert.equal(isAnalysis({ ...syntheticAnalysis, topics: 'family trip' }), false)
  assert.equal(isAnalysis({ ...syntheticAnalysis, memories: Array(31).fill(syntheticAnalysis.memories[0]) }), false)
})

test('normalizes omitted optional fields without inventing confidence or facts', () => {
  const partial = {
    meaningful_information: true,
    summary: 'A short synthetic family memory.',
    memories: [{ description: 'A family visit was discussed.', confidence: 0.7, evidence_type: 'explicit' }],
  }
  const normalized = normalizeAnalysis(partial)
  assert.equal(isAnalysis(normalized), true)
  assert.deepEqual(normalized.memories[0], {
    description: 'A family visit was discussed.', confidence: 0.7, evidence_type: 'explicit',
    people_mentioned: [], event_date: null, date_context: null, place: null,
  })
  const missingConfidence = normalizeAnalysis({ ...partial, memories: [{ description: 'A family visit was discussed.' }] })
  assert.equal(isAnalysis(missingConfidence), false)
})

test('accepts a valid no-meaningful-information result', () => {
  assert.equal(isAnalysis({
    meaningful_information: false, summary: '', topics: [], important_events: [], people_mentioned: [],
    relationships: [], places_mentioned: [], dates_and_approximate_dates: [], uncertainties: [],
    potential_contradictions: [], memories: [],
  }), true)
})
