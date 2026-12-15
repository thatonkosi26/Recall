/// <reference lib="webworker" />
import Human from '@vladmandic/human'

const human = new Human({
  backend: 'webgl', debug: false, modelBasePath: '/face-models/', cacheModels: false,
  face: {
    enabled: true,
    detector: { enabled: true, maxDetected: 4, minConfidence: 0.8, minSize: 80, skipFrames: 0, skipTime: 0 },
    mesh: { enabled: true }, description: { enabled: true, minConfidence: 0.8, skipFrames: 0, skipTime: 0 },
    attention: { enabled: false }, iris: { enabled: false }, emotion: { enabled: false },
    antispoof: { enabled: false }, liveness: { enabled: false }, gear: { enabled: false },
  }, body: { enabled: false }, hand: { enabled: false }, object: { enabled: false }, gesture: { enabled: false },
})
let ready: Promise<void> | undefined
self.onmessage = async (event: MessageEvent<{ id: number; bitmap: ImageBitmap }>) => {
  const { id, bitmap } = event.data
  try {
    ready ??= human.load()
    await ready
    const result = await human.detect(bitmap)
    const faces = result.face.map((face) => ({ score: face.score, embedding: face.embedding, width: face.box[2] }))
    self.postMessage({ id, faces })
  } catch (error) {
    self.postMessage({ id, error: error instanceof Error ? error.message : 'Recognition model failed.' })
  } finally { bitmap.close() }
}
