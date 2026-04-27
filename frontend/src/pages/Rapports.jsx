import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import api from '../services/api';
import Icon from '../components/Icon';
import { errMsg } from '../utils/helpers';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const COLORS = ['#2ECC71', '#3498db', '#e67e22', '#9b59b6', '#e74c3c', '#1abc9c', '#f39c12']

export default function Rapports() {
  const [data, setData] = useState(null)
  const [pointages, setPointages] = useState([])
  const [projets, setProjets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/responsable'),
      api.get('/pointages'),
      api.get('/projets'),
    ]).then(([dash, pts, projs]) => {
      setData(dash.data.data)
      setPointages(pts.data.data)
      setProjets(projs.data.data)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>
  if (!data) return null

  const totalH = pointages.reduce((s, p) => s + p.heures, 0)
  const valH = pointages.filter(p => p.statut === 'valide').reduce((s, p) => s + p.heures, 0)
  const activeEmps = new Set(pointages.map(p => p.user?._id)).size

  const projLabels = Object.keys(data.byProjet)
  const projValues = Object.values(data.byProjet)

  const empLabels = Object.keys(data.byEmploye)
  const empValues = Object.values(data.byEmploye)

  const doughnutData = {
    labels: projLabels,
    datasets: [{ data: projValues, backgroundColor: COLORS, borderWidth: 0 }]
  }
  const doughnutOpts = {
    responsive: true, maintainAspectRatio: false, cutout: '65%',
    plugins: { legend: { position: 'bottom', labels: { font: { size: 11 }, padding: 12 } } }
  }
  const barEmpData = {
    labels: empLabels,
    datasets: [{ label: 'Heures', data: empValues, backgroundColor: '#d5f5e3', borderColor: '#2ECC71', borderWidth: 1.5, borderRadius: 5 }]
  }
  const barEmpOpts = {
    responsive: true, maintainAspectRatio: false, indexAxis: 'y',
    plugins: { legend: { display: false } },
    scales: {
      x: { beginAtZero: true, grid: { color: '#f0f0f0' }, ticks: { font: { size: 11 } } },
      y: { grid: { display: false }, ticks: { font: { size: 11 } } }
    }
  }
  const weekData = {
    labels: data.weeks.map(w => w.label),
    datasets: [{ label: 'Heures', data: data.weeks.map(w => w.heures), backgroundColor: '#d5f5e3', borderColor: '#2ECC71', borderWidth: 1.5, borderRadius: 5 }]
  }

  return (
    <>
      <div className="stats-grid">
        {[
          { label: 'Total heures', value: totalH, sub: 'Toutes feuilles confondues', icon: 'clock', color: 'stat-green' },
          { label: 'Heures validées', value: valH, sub: `${totalH > 0 ? Math.round(valH / totalH * 100) : 0}% du total`, icon: 'check', color: 'stat-green' },
          { label: 'Employés actifs', value: activeEmps, sub: 'Avec des pointages', icon: 'users', color: 'stat-blue' },
          { label: 'Projets suivis', value: projLabels.length, sub: 'Avec des heures', icon: 'folder', color: 'stat-purple' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
            <div className={`stat-icon ${s.color}`}><Icon name={s.icon} size={18} /></div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-4">
        <div className="card">
          <div className="card-header" style={{ marginBottom: 8 }}>
            <div className="card-title">Répartition par projet</div>
          </div>
          <div className="card-body" style={{ paddingTop: 4 }}>
            <div style={{ height: 260 }}><Doughnut data={doughnutData} options={doughnutOpts} /></div>
          </div>
        </div>
        <div className="card">
          <div className="card-header" style={{ marginBottom: 8 }}>
            <div className="card-title">Heures par employé</div>
          </div>
          <div className="card-body" style={{ paddingTop: 4 }}>
            <div style={{ height: 260 }}><Bar data={barEmpData} options={barEmpOpts} /></div>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header" style={{ marginBottom: 8 }}>
          <div className="card-title">Tendance hebdomadaire</div>
        </div>
        <div className="card-body" style={{ paddingTop: 4 }}>
          <div style={{ height: 200 }}>
            <Bar data={weekData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: '#f0f0f0' }, ticks: { font: { size: 11 } } }, x: { grid: { display: false }, ticks: { font: { size: 11 } } } } }} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header" style={{ marginBottom: 4 }}>
          <div className="card-title">Détail par projet</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Projet</th>
                <th>Total heures</th>
                <th>Validées</th>
                <th>Taux validation</th>
                <th>Employés</th>
              </tr>
            </thead>
            <tbody>
              {projets.filter(p => p.statut === 'actif').map(proj => {
                const pts = pointages.filter(p => p.projet?._id === proj._id || p.projet === proj._id)
                const total = pts.reduce((s, p) => s + p.heures, 0)
                const val = pts.filter(p => p.statut === 'valide').reduce((s, p) => s + p.heures, 0)
                const emps = new Set(pts.map(p => p.user?._id)).size
                const pct = total > 0 ? Math.round(val / total * 100) : 0
                return (
                  <tr key={proj._id}>
                    <td><strong>{proj.nom}</strong></td>
                    <td>{total}h</td>
                    <td>{val}h</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--ocp-muted)', minWidth: 28 }}>{pct}%</span>
                      </div>
                    </td>
                    <td>{emps}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
