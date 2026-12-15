import { useEffect } from 'react'
import { CameraPlaceholder } from './CameraPlaceholder'

export function WebcamView({ videoRef, active, error, onStart, showAction = true }: {
  videoRef: React.RefObject<HTMLVideoElement | null>
  active: boolean
  error: string
  onStart: () => void
  showAction?: boolean
}) {
  useEffect(() => {
    if (videoRef.current && active && videoRef.current.srcObject) void videoRef.current.play().catch(() => undefined)
  }, [active, videoRef])

  return (
    <div className={`webcam-view ${active ? 'camera-is-live' : ''}`}>
      <video className="webcam-video" ref={videoRef} autoPlay muted playsInline aria-label="Live camera preview" />
      {!active && <CameraPlaceholder error={error} onStart={onStart} showAction={showAction} />}
      {active && <div className="camera-live-badge"><span className="indicator-dot" /> Camera on <span className="live-note">· Preview stays on this device</span></div>}
    </div>
  )
}
