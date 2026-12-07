import React, { useEffect, useState } from 'react'
import { BookOpen, LayoutDashboard, LogIn, LogOut, UserPlus, Users } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import ProfilePage from './pages/ProfilePage'
import { LoginPage, RegisterPage } from './pages/AuthPages'
import { COURSE_INFO } from './data/libraryDefaults'

const VALID_ROUTES = ['/', '/profil-anggota', '/login', '/register']

export default function App() {
  const [route, setRoute] = useState(() => {
    const p = window.location.pathname
    return VALID_ROUTES.includes(p) ? p : '/'
  })

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('pustakacloud_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    const onPop = () => {
      const p = window.location.pathname
      setRoute(VALID_ROUTES.includes(p) ? p : '/')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = (path) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path)
    }
    setRoute(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogin = (userData) => {
    setUser(userData)
    try {
      localStorage.setItem('pustakacloud_user', JSON.stringify(userData))
    } catch {
      // ignore storage error
    }
  }

  const handleLogout = () => {
    setUser(null)
    try {
      localStorage.removeItem('pustakacloud_user')
    } catch {
      // ignore storage error
    }
  }

  return (
    <div>
      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand" onClick={() => navigate('/')}>
            <div className="brand-logo">
              <BookOpen size={20} />
            </div>
            <div>
              <div className="brand-title">
                PustakaCloud <span className="brand-badge">Library</span>
              </div>
              <div className="brand-sub">
                Kelompok {COURSE_INFO.group} · {COURSE_INFO.className}
              </div>
            </div>
          </div>

          <nav className="nav-links">
            <button
              className={`nav-btn ${route === '/' ? 'active' : ''}`}
              onClick={() => navigate('/')}
            >
              <LayoutDashboard size={15} /> Dashboard
            </button>
            <button
              className={`nav-btn highlight ${route === '/profil-anggota' ? 'active' : ''}`}
              onClick={() => navigate('/profil-anggota')}
            >
              <Users size={15} /> Profil Anggota
            </button>
            {!user && (
              <>
                <button
                  className={`nav-btn ${route === '/login' ? 'active' : ''}`}
                  onClick={() => navigate('/login')}
                >
                  <LogIn size={15} /> Login
                </button>
                <button
                  className={`nav-btn ${route === '/register' ? 'active' : ''}`}
                  onClick={() => navigate('/register')}
                >
                  <UserPlus size={15} /> Register
                </button>
              </>
            )}
          </nav>

          {user && (
            <div className="nav-user">
              <span className="user-pill">{user.name}</span>
              <button className="btn btn-sm" onClick={handleLogout}>
                <LogOut size={14} /> Keluar
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="container">
        {route === '/' && <Dashboard user={user} onNavigate={navigate} />}
        {route === '/profil-anggota' && <ProfilePage onNavigate={navigate} />}
        {route === '/login' && <LoginPage onLogin={handleLogin} onNavigate={navigate} />}
        {route === '/register' && <RegisterPage onLogin={handleLogin} onNavigate={navigate} />}
      </main>

      <footer className="footer">
        {COURSE_INFO.code} {COURSE_INFO.course} · {COURSE_INFO.project} · Kelompok{' '}
        {COURSE_INFO.group} ({COURSE_INFO.className}) — {COURSE_INFO.university}
      </footer>
    </div>
  )
}
