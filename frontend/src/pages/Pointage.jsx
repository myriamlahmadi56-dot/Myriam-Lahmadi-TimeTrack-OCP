import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import Icon from '../components/Icon'
import { calcHeures, errMsg } from '../utils/helpers'

const today = () => new Date().toISOString().split('T')[0]

export default function Pointage() {
  const navigate = useNavigate()
  const [projets, setProjets] = useState([])
  const [horaires, setHoraires] = useState([])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(null)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    projetId: '', tacheId: '', tacheNom: '',
    heureDebut: '08:00', heureFin: '17:00',
    date: today(), horaire: 'Administratif', description: ''
  })

  useEffect(() => {
    api.get('/projets?statut=actif').then(r => setProjets(r.data.data))
    api.get('/horaires').then(r => setHoraires(r.data.data))
  }, [])

  const selectedProjet = projets.find(p => p._id === form.projetId)
  const taches = selectedProjet?.taches || []
  const heures = calcHeures(form.heureDebut, form.heureFin)

  const f = (k, v) => setForm(p => ({
    ...p, [k]: v,
    ...(k === 'projetId' ? { tacheId: '', tacheNom: '' } : {}),
    ...(k === 'tacheId' ? { tacheNom: taches.find(t => t._id === v)?.nom || '' } : {}),
  }))

  const save = async (statut) => {
    if (!form.projetId || !form.tacheId || !form.heureDebut || !form.heureFin || !form.date) {
      setError('Veuillez remplir tous les champs obligatoires.'); return
    }
    if (heures <= 0) { setError('La plage horaire est invalide.'); return }
    setLoading(true); setError('')
    try {
      await api.post('/pointages', {
        projet: form.projetId,
        tacheId: form.tacheId,
        tacheNom: form.tacheNom,
        heureDebut: form.heureDebut,
        heureFin: form.heureFin,
        date: form.date,
        horaire: form.horaire,
        description: form.description,
        statut,
      })
      setSuccess(statut)
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
      <div className="card-body" style={{ textAlign: 'center', padding: '40px 24px' }}>
        <div style={{ width: 64, height: 64, background: 'var(--ocp-green-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--ocp-green-dark)' }}>
          <Icon name="check" size={28} />
        </div>
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
          {success === 'soumis' ? 'Feuille soumise !' : 'Brouillon enregistré'}
        </h3>
        <p style={{ color: 'var(--ocp-muted)', marginBottom: 24 }}>
          {success === 'soumis'
            ? 'Votre feuille de temps a été envoyée au responsable pour validation.'
            : 'Votre brouillon a été sauvegardé. Vous pouvez le soumettre plus tard.'}
        </p>
        <div className="flex gap-2" style={{ justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => {
            setSuccess(null)
            setForm({ projetId: '', tacheId: '', tacheNom: '', heureDebut: '08:00', heureFin: '17:00', date: today(), horaire: 'Administratif', description: '' })
          }}>
            <Icon name="plus" size={14} /> Nouveau pointage
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/historique')}>
            Mes feuilles
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div className="card">
        <div className="card-header">
          <div className="card-title">Nouvelle feuille de temps</div>
        </div>
        <div className="card-body">
          {error && <div className="alert alert-danger"><Icon name="alert" size={14} /> {error}</div>}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input type="date" className="form-control" value={form.date}
                onChange={e => f('date', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Type d'horaire *</label>
              <select className="form-control" value={form.horaire} onChange={e => f('horaire', e.target.value)}>
                {horaires.length > 0
                  ? horaires.map(h => <option key={h._id} value={h.type}>{h.type} — {h.plage}</option>)
                  : ['Administratif', 'Continu', 'Shift'].map(h => <option key={h} value={h}>{h}</option>)
                }
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Heure début *</label>
              <input type="time" className="form-control" value={form.heureDebut}
                onChange={e => f('heureDebut', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Heure fin *</label>
              <input type="time" className="form-control" value={form.heureFin}
                onChange={e => f('heureFin', e.target.value)} />
            </div>
          </div>

          <div className="alert alert-info mb-3">
            <Icon name="time" size={14} />
            Durée calculée : <strong>{heures}h</strong>
          </div>

          <div className="form-group">
            <label className="form-label">Projet *</label>
            <select className="form-control" value={form.projetId} onChange={e => f('projetId', e.target.value)}>
              <option value="">— Sélectionner un projet —</option>
              {projets.map(p => <option key={p._id} value={p._id}>{p.nom}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Tâche *</label>
            <select className="form-control" value={form.tacheId}
              onChange={e => f('tacheId', e.target.value)} disabled={!form.projetId}>
              <option value="">{form.projetId ? '— Sélectionner une tâche —' : "Choisissez d'abord un projet"}</option>
              {taches.map(t => <option key={t._id} value={t._id}>{t.nom}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Description des activités</label>
            <textarea className="form-control" rows={3}
              placeholder="Décrivez les activités réalisées..."
              value={form.description} onChange={e => f('description', e.target.value)}
              style={{ resize: 'vertical' }} />
          </div>
        </div>

        <div className="card-footer">
          <button className="btn btn-secondary" onClick={() => save('brouillon')} disabled={loading}>
            <Icon name="edit" size={14} /> Sauvegarder brouillon
          </button>
          <button className="btn btn-primary" onClick={() => save('soumis')} disabled={loading}>
            <Icon name="send" size={14} /> {loading ? 'Envoi...' : 'Soumettre au responsable'}
          </button>
        </div>
      </div>
    </div>
  )
}
