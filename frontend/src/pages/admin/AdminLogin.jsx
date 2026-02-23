import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './AdminLogin.css'

export default function AdminLogin() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const res = await login(form.email, form.password)
    if (res.ok) {
      navigate('/admin/dashboard')
    } else {
      setError(res.message)
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-brand">
        <span className="brand-logo">🦷</span>
        <h1>DentaFlow</h1>
        <p>Panel de administración</p>
      </div>

      <div className="admin-login-card card">
        <h2>Iniciar sesión</h2>
        <p className="login-subtitle">Ingresá tus credenciales para acceder al sistema</p>

        {error && (
          <div className="login-error">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="form-control"
              placeholder="admin@dentaflow.com"
              autoComplete="email"
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className="form-control"
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={loading || !form.email || !form.password}
          >
            {loading ? '⏳ Ingresando...' : 'Ingresar al panel'}
          </button>
        </form>

        <p className="login-back">
          <a href="/" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>← Volver al sitio público</a>
        </p>
      </div>
    </div>
  )
}
