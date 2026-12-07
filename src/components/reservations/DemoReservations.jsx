import ReservationCard from './ReservationCard'

const examples = [
  { _id: 'example-1', materiel: { nom: 'Perceuse industrielle' }, magasin: { nom: 'Magasin Safi' }, statut: 'CONFIRMEE', dateDebut: '2027-01-12T09:00:00+01:00', dateFin: '2027-01-12T12:00:00+01:00', dureeHeures: 3 },
  { _id: 'example-2', materiel: { nom: 'Multimètre numérique' }, magasin: { nom: 'Magasin Safi' }, statut: 'TERMINEE', dateDebut: '2026-11-20T09:00:00+01:00', dateFin: '2026-11-20T11:00:00+01:00', dureeHeures: 2 },
  { _id: 'example-3', materiel: { nom: 'Compresseur' }, magasin: { nom: 'Magasin Jorf Lasfar' }, statut: 'ANNULEE', dateDebut: '2026-11-24T09:00:00+01:00', dateFin: '2026-11-24T13:00:00+01:00', dureeHeures: 4 },
  { _id: 'example-4', materiel: { nom: 'Poste à souder' }, magasin: { nom: 'Magasin Jorf Lasfar' }, statut: 'EN_COURS', dateDebut: '2026-12-07T09:00:00+01:00', dateFin: '2026-12-07T17:00:00+01:00', dureeHeures: 8 },
]

export default function DemoReservations() {
  return <section className="mt-8 space-y-4" aria-label="Exemples de démonstration">
    <h2 className="text-xl font-bold">Exemples de réservations (fictifs)</h2>
    <p className="text-sm text-slate-600">Ces exemples illustrent les statuts possibles. Ils ne sont pas enregistrés dans la base et ne sont pas concernés par les filtres ci-dessus.</p>
    {examples.map(reservation => <ReservationCard key={reservation._id} reservation={reservation} />)}
  </section>
}
