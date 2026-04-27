import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal'
import Icon from '../components/Icon'
import { fmtDate, statusBadge, horaireTag, errMsg } from '../utils/helpers'

const TABS = [
  { id: '', label: 'Tous' },
  { id: 'brouillon', label: 'Brouillons' },
  { id: 'soumis', label: 'Soumis' },
  { id: 'valide', label: 'Validés' },
  { id: 'rejete', label: 'Rejetés' },
]

export default function Historique() {
  const { user } = useAuth()
  const isResp = user?.role !== 'employe'
  const [pointages, setPointages] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('')
  const [detail, setDetail] = useState(null)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const params = tab ? `?statut=${tab}` : ''
      const { data } = await api.get(`/pointages${params}`)
      setPointages(data.data)
    } catch (err) { setError(errMsg(err)) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [tab])

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce pointage ?')) return
    try {
      await api.delete(`/pointages/${id}`)
      setPointages(prev => prev.filter(p => p._id !== id))
    } catch (err) { alert(errMsg(err)) }
  }

  const countByTab = (id) => {
    if (!id) return pointages.length
    // we count from current loaded data only when not filtered
    return pointages.filter(p => p.statut === id).length
  }

  return (
    <>
      <div className="tab-nav">
        {TABS.map(t => (
          <button key={t.id} className={`tab-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-danger mb-3"><Icon name="alert" size={14} /> {error}</div>}

      <div className="card">
        {loading
          ? <div className="spinner-wrap"><div className="spinner" /></div>
          : <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    {isResp && <th>Employé</th>}
                    <th>Projet</th>
                    <th>Tâche</th>
                    <th>Horaire</th>
                    <th>Heures</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pointages.length === 0
                    ? <tr><td colSpan={isResp ? 8 : 7} style={{ textAlign: 'center', padding: 32, color: 'var(--ocp-muted)' }}>
                        Aucun pointage trouvé
                      </td></tr>
                    : pointages.map(p => (
                        <tr key={p._id}>
                          <td>{fmtDate(p.date)}</td>
                          {isResp && (
                            <td>
                              <div className="flex items-center gap-2">
                                <div className="avatar avatar-xs">{p.user?.avatar || '?'}</div>
                                <span>{p.user?.nom}</span>
                              </div>
                            </td>
                          )}
                          <td>{p.projet?.nom || '—'}</td>
                          <td className="td-muted">{p.tacheNom || '—'}</td>
                          <td>{horaireTag(p.horaire)}</td>
                          <td><strong>{p.heures}h</strong></td>
                          <td>{statusBadge(p.statut)}</td>
                          <td>
                            <div className="flex gap-2">
                              <button className="btn-icon" onClick={() => setDetail(p)} title="Voir détails">
                                <Icon name="eye" size={14} />
                              </button>
                              {!isResp && (p.statut === 'brouillon' || p.statut === 'rejete') && (
                                <button className="btn-icon" style={{ color: 'var(--ocp-danger)' }}
                                  onClick={() => handleDelete(p._id)} title="Supprimer">
                                  <Icon name="trash" size={14} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                  }
                </tbody>
              </table>
            </div>
        }
      </div>

      {detail && (
        <Modal title="Détails du pointage" onClose={() => setDetail(null)}
          footer={<button className="btn btn-secondary" onClick={() => setDetail(null)}>Fermer</button>}>
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
              {[
                ['Date', fmtDate(detail.date)],
                ['Heures', `${detail.heures}h (${detail.heureDebut} – ${detail.heureFin})`],
                ['Projet', detail.projet?.nom],
                ['Horaire', detail.horaire],
              ].map(([label, val]) => (
                <div key={label}>
                  <div style={{ fontSize: 11, color: 'var(--ocp-muted)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '.3px' }}>{label}</div>
                  <strong style={{ fontSize: 13 }}>{val}</strong>
                </div>
              ))}
            </div>
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: 'var(--ocp-muted)', marginBottom: 4, textTransform: 'uppercase' }}>Description</div>
              <p style={{ fontSize: 13, background: '#f9f9f9', padding: '10px 12px', borderRadius: 7, border: '1px solid var(--ocp-border)' }}>
                {detail.description || 'Aucune description'}
              </p>
            </div>
            <div className="mb-3">{statusBadge(detail.statut)}</div>
            {detail.commentaireRejet && (
              <div className="alert alert-danger">
                <Icon name="alert" size={14} />
                <div><strong>Motif du rejet : </strong>{detail.commentaireRejet}</div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  )
}
