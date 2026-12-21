import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'
import { AuthProvider } from './auth/AuthContext'
import { SummaryProvider } from './auth/SummaryContext'
import { ToastProvider } from './components/Toast'
import { Layout, RequireAuth } from './components/Layout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Discover from './pages/Discover'
import Dashboard from './pages/Dashboard'
import Explore from './pages/Explore'
import Matches from './pages/Matches'
import Chat from './pages/Chat'
import Sessions from './pages/Sessions'
import PublicProfile from './pages/PublicProfile'
import { AboutHow, AboutFeatures, AboutJoin } from './pages/About'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <AuthProvider>
        <SummaryProvider>
        <ToastProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Landing />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="about" element={<AboutHow />} />
              <Route path="about/features" element={<AboutFeatures />} />
              <Route path="about/join" element={<AboutJoin />} />
              <Route path="contact" element={<Contact />} />
              <Route path="people" element={<Explore />} />
              <Route path="u/:username" element={<PublicProfile />} />
              <Route element={<RequireAuth />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="discover" element={<Discover />} />
                <Route path="matches" element={<Matches />} />
                <Route path="chat/:matchId" element={<Chat />} />
                <Route path="sessions" element={<Sessions />} />
                <Route path="profile" element={<Profile />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </ToastProvider>
        </SummaryProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
