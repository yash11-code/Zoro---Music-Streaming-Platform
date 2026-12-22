import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { PlayerProvider } from './context/PlayerContext.jsx'
import { LikedProvider } from './context/LikedContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <LikedProvider>
          <PlayerProvider>
            <App />
          </PlayerProvider>
        </LikedProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
