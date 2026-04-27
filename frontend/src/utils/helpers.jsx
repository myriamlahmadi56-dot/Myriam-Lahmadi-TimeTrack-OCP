export const fmtDate = d => {
  if (!d) return '—'
  const date = new Date(d)
  return date.toLocaleDateString('fr-FR')
}

export const statusBadge = s => {
  const map = {
    valide:    ['badge-green',  'Validé'],
    soumis:    ['badge-blue',   'Soumis'],
    brouillon: ['badge-gray',   'Brouillon'],
    rejete:    ['badge-red',    'Rejeté'],
  }
  const [cls, label] = map[s] || ['badge-gray', s]
  return <span className={`badge ${cls}`}>{label}</span>
}

export const horaireTag = h => {
  const cls = { Administratif: 'horaire-admin', Continu: 'horaire-continu', Shift: 'horaire-shift' }
  return <span className={cls[h] || ''}>{h}</span>
}

export const calcHeures = (debut, fin) => {
  try {
    const [h1, m1] = debut.split(':').map(Number)
    const [h2, m2] = fin.split(':').map(Number)
    return Math.max(0, parseFloat(((h2 * 60 + m2 - h1 * 60 - m1) / 60).toFixed(1)))
  } catch { return 0 }
}

export const errMsg = err =>
  err?.response?.data?.message || err?.message || 'Une erreur est survenue'
