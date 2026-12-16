/** @typedef {{description:string, people_mentioned:string[], event_date:string|null, date_context:string|null, place:string|null, confidence:number, evidence_type:'explicit'|'inferred'|'uncertain'}} CandidateMemory */
/** @typedef {{meaningful_information:boolean, summary:string, topics:string[], important_events:string[], people_mentioned:string[], relationships:string[], places_mentioned:string[], dates_and_approximate_dates:string[], uncertainties:string[], potential_contradictions:string[], memories:CandidateMemory[]}} ConversationAnalysis */

/** @param {unknown} value @param {number} max @param {boolean} [optional] @returns {value is string} */
function boundedText(value, max, optional = false) {
  return typeof value === 'string' && (optional || value.trim().length > 0) && value.length <= max
}

/** @param {unknown} value @param {number} [maxItems] @returns {value is string[]} */
function stringList(value, maxItems = 30) {
  return Array.isArray(value) && value.length <= maxItems && value.every((item) => boundedText(item, 240))
}

/** @param {unknown} value @returns {value is ConversationAnalysis} */
export function isAnalysis(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const analysis = /** @type {Record<string, unknown>} */ (value)
  if (typeof analysis.meaningful_information !== 'boolean'
    || !boundedText(analysis.summary, 5000, analysis.meaningful_information === false) || !stringList(analysis.topics, 20)
    || !stringList(analysis.important_events, 20) || !stringList(analysis.people_mentioned, 30)
    || !stringList(analysis.relationships, 30) || !stringList(analysis.places_mentioned, 20)
    || !stringList(analysis.dates_and_approximate_dates, 20) || !stringList(analysis.uncertainties, 20)
    || !stringList(analysis.potential_contradictions, 20) || !Array.isArray(analysis.memories)
    || analysis.memories.length > 30) return false
  return analysis.memories.every((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return false
    const memory = /** @type {Record<string, unknown>} */ (item)
    const validDate = memory.event_date === null || (typeof memory.event_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(memory.event_date))
    return boundedText(memory.description, 1200) && stringList(memory.people_mentioned, 15) && validDate
      && (memory.date_context === null || boundedText(memory.date_context, 160))
      && (memory.place === null || boundedText(memory.place, 160))
      && typeof memory.confidence === 'number' && Number.isFinite(memory.confidence) && memory.confidence >= 0 && memory.confidence <= 1
      && ['explicit', 'inferred', 'uncertain'].includes(String(memory.evidence_type))
  })
}

/** Fill only omitted optional fields; malformed supplied values remain invalid. @param {unknown} value */
export function normalizeAnalysis(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value
  const analysis = /** @type {Record<string, unknown>} */ (value)
  const arrays = ['topics', 'important_events', 'people_mentioned', 'relationships', 'places_mentioned', 'dates_and_approximate_dates', 'uncertainties', 'potential_contradictions']
  const result = { ...analysis }
  for (const key of arrays) if (result[key] === undefined) result[key] = []
  if (result.meaningful_information === undefined) {
    result.meaningful_information = (typeof result.summary === 'string' && result.summary.trim().length > 0)
      || (Array.isArray(result.memories) && result.memories.length > 0)
  }
  if (result.summary === undefined && result.meaningful_information === false) result.summary = ''
  if (Array.isArray(result.memories)) {
    result.memories = result.memories.map((candidate) => {
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return candidate
      const memory = /** @type {Record<string, unknown>} */ (candidate)
      return {
        ...memory,
        ...(memory.people_mentioned === undefined ? { people_mentioned: [] } : {}),
        ...(memory.event_date === undefined ? { event_date: null } : {}),
        ...(memory.date_context === undefined ? { date_context: null } : {}),
        ...(memory.place === undefined ? { place: null } : {}),
        ...(memory.evidence_type === undefined ? { evidence_type: 'uncertain' } : {}),
      }
    })
  }
  return result
}
