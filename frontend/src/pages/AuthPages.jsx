import React, { useState } from 'react'
import { AlertCircle, CheckCircle2, LogIn, UserPlus } from 'lucide-react'
import { libraryApi } from '../services/api'

export function LoginPage({ onLogin, onNavigate }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const user = await libraryApi.login(email, password)
      setError('')
      onLogin(user)
      onNavigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  const fillDemo = () => {
    setEmail('ikhfina@student.telkomuniversity.ac.id')
    setPassword('password123')
    setError('')
  }

  return (
    <div className="auth-shell">
      <div className="card auth-card">
        <div className="eyebrow">
          <LogIn size={14} /> Autentikasi Perpustakaan
        </div>
        <h1 className="page-title" style={{ fontSize: '1.6rem', marginBottom: '6px' }}>
          Masuk ke PustakaCloud
        </h1>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
          Gunakan akun anggota untuk mengelola koleksi buku dan peminjaman.
        </p>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Anggota</label>
            <input
              className="input"
              type="email"
              placeholder="nama@student.telkomuniversity.ac.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="input"
              type="password"
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '6px' }}>
            <LogIn size={16} /> Masuk ke Dashboard
          </button>
        </form>

        <button
          type="button"
          className="btn"
          style={{ width: '100%', marginTop: '10px' }}
          onClick={fillDemo}
        >
          Isi Akun Demo Anggota
        </button>

        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '18px' }}>
          Belum terdaftar?{' '}
          <button
            type="button"
            onClick={() => onNavigate('/register')}
            style={{ background: 'none', border: 'none', color: '#a5b4fc', fontWeight: 600, cursor: 'pointer' }}
          >
            Daftar di sini
          </button>
        </p>
      </div>
    </div>
  )
}

export function RegisterPage({ onLogin, onNavigate }) {
  const [name, setName] = useState('')
  const [nim, setNim] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password.length < 6) {
      setError('Password minimal 6 karakter.')
      return
    }
    if (password !== confirm) {
      setError('Konfirmasi password tidak cocok.')
      return
    }
    try {
      const user = await libraryApi.register({ name, nim, email, password })
      setError('')
      setSuccess('Pendaftaran anggota berhasil! Mengarahkan ke Dashboard...')
      setTimeout(() => {
        onLogin(user)
        onNavigate('/')
      }, 600)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="auth-shell">
      <div className="card auth-card">
        <div className="eyebrow">
          <UserPlus size={14} /> Registrasi Anggota
        </div>
        <h1 className="page-title" style={{ fontSize: '1.6rem', marginBottom: '6px' }}>
          Daftar Anggota Perpustakaan
        </h1>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
          Buat akun baru untuk meminjam buku pada sistem PustakaCloud.
        </p>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success">
            <CheckCircle2 size={16} /> {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nama Lengkap</label>
            <input
              className="input"
              type="text"
              placeholder="Contoh: Najwa Mahira"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">NIM</label>
            <input
              className="input"
              type="text"
              placeholder="Contoh: 103112400091"
              value={nim}
              onChange={(e) => setNim(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="input"
              type="email"
              placeholder="nama@student.telkomuniversity.ac.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="input"
              type="password"
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Konfirmasi Password</label>
            <input
              className="input"
              type="password"
              placeholder="Ulangi password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '6px' }}>
            <UserPlus size={16} /> Daftar Sekarang
          </button>
        </form>

        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '18px' }}>
          Sudah punya akun?{' '}
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            style={{ background: 'none', border: 'none', color: '#a5b4fc', fontWeight: 600, cursor: 'pointer' }}
          >
            Masuk di sini
          </button>
        </p>
      </div>
    </div>
  )
}
