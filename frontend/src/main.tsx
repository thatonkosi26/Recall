import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import './index.css'
import './styles/recall.css'
import './styles/profile-photo.css'
import './styles/blue-theme.css'
import './styles/hud-fixes.css'
import './styles/hud-compact.css'
import './styles/hud-logo-fit.css'
import './styles/management-glass.css'
import './styles/recall-accent.css'
import './styles/smart-glasses-neutral-glass.css'
import './styles/blue-button-contrast.css'
import './styles/workspace-deep-sky.css'
import './styles/hud-status-compact.css'
import './styles/auth.css'
import './styles/recognition-prototype.css'
import './styles/navigation-layout.css'
import { AuthProvider, RequireAuth } from './integrations/supabase/AuthContext'
import { RecognitionProvider } from './recognition/RecognitionContext'
import { AppLayout } from './components/layout/AppLayout'
import { ManagementHome } from './pages/ManagementHome'
import { MemoryHistory } from './pages/MemoryHistory'
import { People } from './pages/People'
import { Reminders } from './pages/Reminders'
import { Settings } from './pages/Settings'
import { SmartGlasses } from './pages/SmartGlasses'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
      <RecognitionProvider>
      <Routes>
        <Route path="/glasses" element={<RequireAuth><SmartGlasses /></RequireAuth>} />
        <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
          <Route index element={<ManagementHome />} />
          <Route path="people" element={<People />} />
          <Route path="memories" element={<MemoryHistory />} />
          <Route path="reminders" element={<Reminders />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="top-center" richColors closeButton />
      </RecognitionProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
