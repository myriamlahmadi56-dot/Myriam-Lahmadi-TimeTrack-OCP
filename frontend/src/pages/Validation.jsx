import { useState, useEffect } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Icon from '../components/Icon'
import { fmtDate, horaireTag, errMsg } from '../utils/helpers'

export default function Validation() {
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [commentaire, setCommentaire] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/pointages?statut=soumis')
      setPending(data.data)
    } catch (err) { setError(errMsg(err)) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const act = async (id, action) => {
    if (action === 'rejeter' && !commentaire.trim()) {
      alert('Un commentaire est obligatoire pour le rejet'); return
    }
    setActionLoading(true)
    try {
      if (action === 'valider') {
        await api.patch(`/pointages/${id}/valider`)
      } else {
        await api.patch(`/pointages/${id}/rejeter`, { commentaire })
      }
      setPending(prev => prev.filter(p => p._id !== id))
      setSelected(null)
      setCommentaire('')
    } catch (err) { alert(errMsg(err)) }
    finally { setActionLoading(false) }
  }

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>

  return (
    <>
      {error && <div className="alert alert-danger"><Icon name="alert" size={14} /> {error}</div>}

      {pending.length === 0
        ? <div className="card">
            <div className="empty-state">
              <div style={{ color: 'var(--ocp-green)', marginBottom: 12 }}><Icon name="check" size={48} /></div>
              <p>Toutes les feuilles ont été traitées ✓</p>
            </div>
          </div>
        : <div className="card">
            <div className="card-header" style={{ marginBottom: 4 }}>
              <div className="card-title">{pending.length} feuille(s) en attente de validation</div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Employé</th>
                    <th>Date</th>
                    <th>Projet</th>
                    <th>Tâche</th>
                    <th>Heures</th>
                    <th>Horaire</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map(p => (
                    <tr key={p._id}>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="avatar avatar-sm">{p.user?.avatar || '?'}</div>
                          <div>
                            <div style={{ fontWeight: 500 }}>{p.user?.nom}</div>
                            <div style={{ fontSize: 11, color: 'var(--ocp-muted)' }}>{p.user?.departement}</div>
                          </div>
                        </div>
                      </td>
                      <td>{fmtDate(p.date)}</td>
                      <td>{p.projet?.nom || '—'}</td>
                      <td className="td-muted">{p.tacheNom || '—'}</td>
                      <td><strong>{p.heures}h</strong></td>
                      <td>{horaireTag(p.horaire)}</td>
                      <td>
                        <div className="flex gap-2">
                          <button className="btn btn-secondary btn-sm" onClick={() => { setSelected(p); setCommentaire('') }}>
                            <Icon name="eye" size={13} /> Examiner
                          </button>
                          <button className="btn btn-primary btn-sm" onClick={() => act(p._id, 'valider')} disabled={actionLoading}>
                            <Icon name="check" size={13} /> Valider
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
      }

      {selected && (
        <Modal
          title="Examiner la feuille de temps"
          onClose={() => { setSelected(null); setCommentaire('') }}
          footer={
            <div className="flex gap-2">
              <button className="btn btn-secondary" onClick={() => { setSelected(null); setCommentaire('') }}>Annuler</button>
              <button className="btn btn-danger" onClick={() => act(selected._id, 'rejeter')} disabled={actionLoading}>
                <Icon name="x" size={13} /> Rejeter
              </button>
              <button className="btn btn-primary" onClick={() => act(selected._id, 'valider')} disabled={actionLoading}>
                <Icon name="check" size={13} /> Valider
              </button>
            </div>
          }
        >
          <div>
            <div style={{ background: '#f9f9f9', borderRadius: 8, padding: '14px 16px', marginBottom: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  ['Employé', selected.user?.nom],
                  ['Date', fmtDate(selected.date)],
                  ['Plage horaire', `${selected.heureDebut} – ${selected.heureFin} (${selected.heures}h)`],
                  ['Projet', selected.projet?.nom],
                  ['Tâche', selected.tacheNom],
                  ['Horaire', selected.horaire],
                ].map(([label, val]) => (
                  <div key={label}>
                    <div style={{ fontSize: 11, color: 'var(--ocp-muted)', marginBottom: 3 }}>{label}</div>
                    <strong style={{ fontSize: 13 }}>{val || '—'}</strong>
                  </div>
                ))}
              </div>
            </div>
            {selected.description && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: 'var(--ocp-muted)', marginBottom: 4, textTransform: 'uppercase' }}>Description</div>
                <p style={{ fontSize: 13 }}>{selected.description}</p>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Commentaire (obligatoire si rejet)</label>
              <textarea className="form-control" rows={3}
                placeholder="Motif du rejet ou remarque..."
                value={commentaire} onChange={e => setCommentaire(e.target.value)}
                style={{ resize: 'vertical' }} />
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
