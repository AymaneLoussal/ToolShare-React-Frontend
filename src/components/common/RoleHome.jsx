import Card from '../ui/Card'

export default function RoleHome({ title }) {
  return <section><p className="text-sm font-semibold text-primary">Votre espace</p><h1 className="mt-2 text-3xl font-bold">{title}</h1><div className="mt-8"><Card>Cet espace sera enrichi prochainement.</Card></div></section>
}
