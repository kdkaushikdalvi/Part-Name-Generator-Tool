import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { SettingsProvider } from '@/context/SettingsContext'
import { AuthProvider } from '@/context/AuthContext'
import { MasterDataProvider } from '@/context/MasterDataContext'
import { PartsProvider } from '@/context/PartsContext'
import { AppRoutes } from '@/routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <MasterDataProvider>
            <PartsProvider>
              <AppRoutes />
              <Toaster position="top-right" richColors closeButton toastOptions={{ style: { fontSize: 13 } }} />
            </PartsProvider>
          </MasterDataProvider>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  )
}
