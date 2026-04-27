import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import Icon from '../components/Icon'
import { fmtDate, statusBadge, errMsg } from '../utils/helpers'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

/* ─── EMPLOYÉ ─── */
function DashboardEmploye() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/employe').then(r => setData(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>
  if (!data) return null

  const chartData = {
    labels: data.days.map(d => d.label),
    datasets: [{
      label: 'Heures',
      data: data.days.map(d => d.heures),
      backgroundColor: '#d5f5e3',
      borderColor: '#2ECC71',
      borderWidth: 1.5,
      borderRadius: 5,
    }]
  }
  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, max: 14, grid: { color: '#f0f0f0' }, ticks: { font: { size: 11 } } },
      x: { grid: { display: false }, ticks: { font: { size: 11 } } }
    }
  }

  return (
    <>
      <div className="stats-grid">
        {[
          { label: 'Heures ce mois', value: data.totalHeures, sub: 'Heures enregistrées', icon: 'clock', color: 'stat-green' },
          { label: 'Validés', value: data.statuts.valide, sub: 'Feuilles approuvées', icon: 'check', color: 'stat-green' },
          { label: 'En attente', value: data.statuts.soumis, sub: 'Soumis au responsable', icon: 'send', color: 'stat-blue' },
          { label: 'Rejetés', value: data.statuts.rejete, sub: 'À corriger', icon: 'alert', color: 'stat-orange' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
            <div className={`stat-icon ${s.color}`}><Icon name={s.icon} size={18} /></div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><div className="card-title">Heures cette semaine</div></div>
          <div className="card-body">
            <div style={{ height: 240 }}>
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div className="card-title">Activité récente</div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/historique')}>Voir tout</button>
          </div>
          <div className="card-body" style={{ paddingTop: 0 }}>
            {data.recent.length === 0
              ? <div className="empty-state"><p>Aucun pointage</p></div>
              : <div className="timeline">
                  {data.recent.map(p => (
                    <div key={p._id} className="tl-item">
                      <div className={`tl-dot ${p.statut === 'valide' ? 'filled' : ''}`} />
                      <div className="tl-time">{fmtDate(p.date)}</div>
                      <div style={{ fontSize: 13 }}>{p.projet?.nom || '—'} — <strong>{p.heures}h</strong></div>
                      <div className="mt-2">{statusBadge(p.statut)}</div>
                    </div>
                  ))}
                </div>
            }
          </div>
        </div>
      </div>

      {data.statuts.rejete > 0 && (
        <div className="alert alert-danger mt-4" style={{ cursor: 'pointer' }} onClick={() => navigate('/historique')}>
          <Icon name="alert" size={15} />
          {`${data.statuts.rejete} feuille(s) rejetée(s) — cliquez pour les consulter et corriger`}
        </div>
      )}
    </>
  )
}

/* ─── RESPONSABLE ─── */
function DashboardResponsable() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/responsable').then(r => setData(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>
  if (!data) return null

  const chartData = {
    labels: Object.keys(data.byProjet),
    datasets: [{
      label: 'Heures',
      data: Object.values(data.byProjet),
      backgroundColor: '#d5f5e3', borderColor: '#2ECC71', borderWidth: 1.5, borderRadius: 5,
    }]
  }
  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, grid: { color: '#f0f0f0' }, ticks: { font: { size: 11 } } },
      x: { grid: { display: false }, ticks: { font: { size: 11 } } }
    }
  }

  return (
    <>
      <div className="stats-grid">
        {[
          { label: 'En attente', value: data.pending, sub: 'Feuilles à valider', icon: 'bell', color: data.pending > 0 ? 'stat-orange' : 'stat-green' },
          { label: 'Total heures', value: data.totalHeures, sub: `${data.valH}h validées`, icon: 'clock', color: 'stat-green' },
          { label: 'Employés', value: data.empCount, sub: 'Actifs ce mois', icon: 'users', color: 'stat-blue' },
          { label: 'Projets', value: Object.keys(data.byProjet).length, sub: 'Avec pointages', icon: 'folder', color: 'stat-purple' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={s.label === 'En attente' && data.pending > 0 ? { color: '#e67e22' } : {}}>
              {s.value}
            </div>
            <div className="stat-sub">{s.sub}</div>
            <div className={`stat-icon ${s.color}`}><Icon name={s.icon} size={18} /></div>
          </div>
        ))}
      </div>

      {data.pending > 0 && (
        <div className="alert alert-info mb-4" style={{ cursor: 'pointer' }} onClick={() => navigate('/validation')}>
          <Icon name="bell" size={15} />
          {`${data.pending} feuille(s) en attente de validation — Cliquez pour traiter`}
        </div>
      )}

      <div className="card">
        <div className="card-header" style={{ marginBottom: 8 }}>
          <div className="card-title">Heures par projet</div>
        </div>
        <div className="card-body" style={{ paddingTop: 4 }}>
          <div style={{ height: 260 }}>
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>
      </div>
    </>
  )
}

/* ─── ROUTER ─── */
export default function Dashboard() {
  const { user } = useAuth()
  return user?.role === 'employe' ? <DashboardEmploye /> : <DashboardResponsable />
}
