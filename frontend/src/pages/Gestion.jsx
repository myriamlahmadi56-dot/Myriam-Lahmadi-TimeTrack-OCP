import { useState, useEffect } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Icon from '../components/Icon'
import { errMsg } from '../utils/helpers'

const DEPARTEMENTS = ['Extraction', 'Chimie', 'Logistique', 'IT', 'Direction', 'Maintenance', 'Qualité']

export default function Gestion() {
  const [tab, setTab] = useState('users')
  const [users, setUsers] = useState([])
  const [projets, setProjets] = useState([])
  const [horaires, setHoraires] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/users'),
      api.get('/projets'),
      api.get('/horaires'),
    ]).then(([u, p, h]) => {
      setUsers(u.data.data)
      setProjets(p.data.data)
      setHoraires(h.data.data)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const openAdd = (type) => {
    const defaults = {
      users: { nom: '', email: '', password: '123456', role: 'employe', departement: 'Extraction' },
      projets: { nom: '', description: '', statut: 'actif', taches: [] },
    }
    setForm(defaults[type]); setModal({ type, mode: 'add' }); setError('')
  }

  const openEdit = (type, item) => {
    setForm({ ...item }); setModal({ type, mode: 'edit', item }); setError('')
  }

  const save = async () => {
    setSaving(true); setError('')
    try {
      if (modal.type === 'users') {
        if (!form.nom || !form.email) { setError('Nom et email requis'); setSaving(false); return }
        if (modal.mode === 'add') {
          const { data } = await api.post('/users', form)
          setUsers(prev => [data.data, ...prev])
        } else {
          const { data } = await api.put(`/users/${form._id}`, form)
          setUsers(prev => prev.map(u => u._id === form._id ? data.data : u))
        }
      }
      if (modal.type === 'projets') {
        if (!form.nom) { setError('Nom requis'); setSaving(false); return }
        if (modal.mode === 'add') {
          const { data } = await api.post('/projets', form)
          setProjets(prev => [data.data, ...prev])
        } else {
          const { data } = await api.put(`/projets/${form._id}`, form)
          setProjets(prev => prev.map(p => p._id === form._id ? data.data : p))
        }
      }
      setModal(null)
    } catch (err) { setError(errMsg(err)) }
    finally { setSaving(false) }
  }

  const del = async (type, id) => {
    if (!window.confirm('Supprimer cet élément ?')) return
    try {
      if (type === 'users') { await api.delete(`/users/${id}`); setUsers(prev => prev.filter(u => u._id !== id)) }
      if (type === 'projets') { await api.delete(`/projets/${id}`); setProjets(prev => prev.filter(p => p._id !== id)) }
    } catch (err) { alert(errMsg(err)) }
  }

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>

  return (
    <>
      <div className="tab-nav">
        {[['users', 'Utilisateurs'], ['projets', 'Projets'], ['horaires', 'Horaires']].map(([id, label]) => (
          <button key={id} className={`tab-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {/* USERS */}
      {tab === 'users' && (
        <div className="card">
          <div className="card-header" style={{ marginBottom: 4 }}>
            <div className="card-title">Utilisateurs ({users.length})</div>
            <button className="btn btn-primary btn-sm" onClick={() => openAdd('users')}>
              <Icon name="plus" size={13} /> Ajouter
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Département</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="avatar avatar-sm">{u.avatar}</div>
                        {u.nom}
                      </div>
                    </td>
                    <td className="td-muted">{u.email}</td>
                    <td><span className={`badge ${u.role === 'responsable' ? 'badge-blue' : 'badge-green'}`}>{u.role === 'responsable' ? 'Responsable' : 'Employé'}</span></td>
                    <td className="td-muted">{u.departement}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn-icon" onClick={() => openEdit('users', u)}><Icon name="edit" size={13} /></button>
                        <button className="btn-icon" style={{ color: 'var(--ocp-danger)' }} onClick={() => del('users', u._id)}><Icon name="trash" size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROJETS */}
      {tab === 'projets' && (
        <div className="card">
          <div className="card-header" style={{ marginBottom: 4 }}>
            <div className="card-title">Projets ({projets.length})</div>
            <button className="btn btn-primary btn-sm" onClick={() => openAdd('projets')}>
              <Icon name="plus" size={13} /> Ajouter
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Nom</th><th>Description</th><th>Tâches</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {projets.map(p => (
                  <tr key={p._id}>
                    <td><strong>{p.nom}</strong></td>
                    <td className="td-muted" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.description}</td>
                    <td>{p.taches?.length || 0} tâche(s)</td>
                    <td><span className={`badge ${p.statut === 'actif' ? 'badge-green' : 'badge-gray'}`}>{p.statut}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn-icon" onClick={() => openEdit('projets', p)}><Icon name="edit" size={13} /></button>
                        <button className="btn-icon" style={{ color: 'var(--ocp-danger)' }} onClick={() => del('projets', p._id)}><Icon name="trash" size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* HORAIRES */}
      {tab === 'horaires' && (
        <div className="card">
          <div className="card-header" style={{ marginBottom: 4 }}>
            <div className="card-title">Types d'horaires</div>
          </div>
          <div className="card-body">
            {horaires.map(h => (
              <div key={h._id} style={{ display: 'flex', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}>
                <span className={`horaire-${h.type.toLowerCase()}`} style={{ marginRight: 14 }}>{h.type}</span>
                <span style={{ flex: 1, fontSize: 13, color: 'var(--ocp-muted)' }}>{h.plage}</span>
                <strong>{h.heuresParJour}h/jour</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL */}
      {modal && (
        <Modal
          title={modal.mode === 'add'
            ? (modal.type === 'users' ? 'Ajouter un utilisateur' : 'Ajouter un projet')
            : 'Modifier'}
          onClose={() => setModal(null)}
          footer={
            <div className="flex gap-2">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          }
        >
          {error && <div className="alert alert-danger mb-3"><Icon name="alert" size={13} /> {error}</div>}

          {modal.type === 'users' && (
            <>
              <div className="form-group">
                <label className="form-label">Nom complet *</label>
                <input className="form-control" value={form.nom || ''} onChange={e => f('nom', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input type="email" className="form-control" value={form.email || ''} onChange={e => f('email', e.target.value)} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Rôle</label>
                  <select className="form-control" value={form.role || 'employe'} onChange={e => f('role', e.target.value)}>
                    <option value="employe">Employé</option>
                    <option value="responsable">Responsable</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Département</label>
                  <select className="form-control" value={form.departement || 'Extraction'} onChange={e => f('departement', e.target.value)}>
                    {DEPARTEMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              {modal.mode === 'add' && (
                <div className="form-group">
                  <label className="form-label">Mot de passe</label>
                  <input type="password" className="form-control" value={form.password || ''} onChange={e => f('password', e.target.value)} placeholder="••••••" />
                </div>
              )}
            </>
          )}

          {modal.type === 'projets' && (
            <>
              <div className="form-group">
                <label className="form-label">Nom du projet *</label>
                <input className="form-control" value={form.nom || ''} onChange={e => f('nom', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={3} value={form.description || ''} onChange={e => f('description', e.target.value)} style={{ resize: 'vertical' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Statut</label>
                <select className="form-control" value={form.statut || 'actif'} onChange={e => f('statut', e.target.value)}>
                  <option value="actif">Actif</option>
                  <option value="archive">Archivé</option>
                  <option value="termine">Terminé</option>
                </select>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  )
}
