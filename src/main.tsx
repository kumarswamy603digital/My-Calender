import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import { CalendarProvider } from './context/CalendarProvider.tsx'
import { AuthProvider } from './auth/AuthProvider.tsx'
import { AppRoutes } from './routes/AppRoutes.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CalendarProvider>
          <AppRoutes />
        </CalendarProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
