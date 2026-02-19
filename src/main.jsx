import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App.jsx'
import { BrowserRouter } from 'react-router-dom'
import PlayerContextProvider from './features/music/player/context/PlayerContext.jsx'
import { LayoutProvider } from './layout/context/LayoutContext.jsx'
import { PlaylistProvider } from './features/music/playlists/context/PlaylistContext'
import { UserProfileProvider } from './features/user/context/UserProfileContext.jsx'
import { Toaster } from 'sonner' 
import { GoogleOAuthProvider } from "@react-oauth/google";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <PlayerContextProvider>
        <LayoutProvider>
          <PlaylistProvider>
            <UserProfileProvider>
              <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
              <App />
              </GoogleOAuthProvider>

              {/* ✅ Toast Provider (GLOBAL) */}
              <Toaster
                position="top-right"
                richColors
                closeButton
                duration={2500}
              />
            </UserProfileProvider>
          </PlaylistProvider>
        </LayoutProvider>
      </PlayerContextProvider>
    </BrowserRouter>
  </StrictMode>,
)
