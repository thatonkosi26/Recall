import { Camera, ShieldCheck } from 'lucide-react'

export function CameraPlaceholder({ error, onStart, showAction = true }: { error: string; onStart: () => void; showAction?: boolean }) {
  return (
    <div className="camera-placeholder">
      <div className="placeholder-scene" aria-hidden="true"><div className="scene-window" /><div className="scene-lamp" /><div className="scene-sofa" /><div className="scene-plant" /></div>
      <div className="camera-prompt">
        <div className="camera-prompt-icon"><Camera size={27} strokeWidth={1.6} /></div>
        <h2>Your camera is off</h2>
        <p>{error || 'Turn on your camera to see your space here. Your video stays on this device.'}</p>
        {error && <p className="camera-error" role="status">{error}</p>}
        {showAction && <button className="primary-button" onClick={onStart} type="button"><Camera size={17} /> Turn on camera</button>}
        <span className="privacy-note"><ShieldCheck size={15} /> Nothing is recorded or sent anywhere</span>
      </div>
    </div>
  )
}
