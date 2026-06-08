import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'

const DEPARTEMENTS = ['Extraction', 'Chimie', 'Logistique', 'IT', 'Direction', 'Maintenance', 'Qualité']

export default function Login() {
  const { login, register, loading } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    nom: '', email: '', password: '', role: 'employe', departement: 'Extraction'
  })

  const f = (k, v) => { setForm(p => ({ ...p, [k]: v })); setError('') }

  const handleSubmit = async () => {
    setError('')
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
      } else {
        if (!form.nom.trim()) { setError('Le nom est requis'); return }
        await register(form)
      }
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  const fillDemo = (type) => {
    if (type === 'employe') setForm(p => ({ ...p, email: 'ahmed@ocp.ma', password: 'password123' }))
    else setForm(p => ({ ...p, email: 'resp@ocp.ma', password: 'password123' }))
  }

  return (
    <div className="auth-wrap">
      <div className="auth-bg" />
      <div className="auth-circles">
        <span /><span /><span />
      </div>

      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <svg viewBox="0 0 24 24" fill="white" width="24" height="24">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div>
            <div className="auth-logo-text">TimeTrack OCP</div>
            <div className="auth-logo-sub">Gestion & Analyse des Heures</div>
          </div>
        </div>

        <h1 className="auth-title">{mode === 'login' ? 'Connexion' : 'Inscription'}</h1>
        <p className="auth-subtitle">
          {mode === 'login' ? 'Accédez à votre espace de travail' : 'Créez votre compte'}
        </p>

        {error && (
          <div className="alert alert-danger">
            <Icon name="alert" size={15} /> {error}
          </div>
        )}

        {mode === 'register' && (
          <div className="form-group">
            <label className="auth-form-label">Nom complet</label>
            <input className="auth-input" placeholder="Votre nom complet" value={form.nom}
              onChange={e => f('nom', e.target.value)} />
          </div>
        )}

        <div className="form-group">
          <label className="auth-form-label">Email</label>
          <input className="auth-input" type="email" placeholder="vous@ocp.ma"
            value={form.email} onChange={e => f('email', e.target.value)} />
        </div>

        <div className="form-group">
          <label className="auth-form-label">Mot de passe</label>
          <input className="auth-input" type="password" placeholder="••••••"
            value={form.password} onChange={e => f('password', e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
        </div>

        {mode === 'register' && (
          <div className="form-row" style={{ gap: 10 }}>
            <div className="form-group">
              <label className="auth-form-label">Rôle</label>
              <select className="auth-input" value={form.role} onChange={e => f('role', e.target.value)}>
                <option value="employe">Employé</option>
                <option value="responsable">Responsable</option>
              </select>
            </div>
            <div className="form-group">
              <label className="auth-form-label">Département</label>
              <select className="auth-input" value={form.departement} onChange={e => f('departement', e.target.value)}>
                {DEPARTEMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        )}

        <button className="auth-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Chargement...' : mode === 'login' ? 'Se connecter' : "S'inscrire"}
        </button>

        <p className="auth-switch">
          {mode === 'login' ? "Pas de compte ? " : 'Déjà un compte ? '}
          <a onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
            {mode === 'login' ? "S'inscrire" : 'Se connecter'}
          </a>
        </p>

        {mode === 'login' && (
          <div className="auth-demo">
            <p>Comptes de démonstration</p>
            <div className="auth-demo-btns">
              <button className="auth-demo-btn" onClick={() => fillDemo('employe')}>👤 Employé</button>
              <button className="auth-demo-btn" onClick={() => fillDemo('responsable')}>👔 Responsable</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
