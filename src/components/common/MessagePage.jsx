import ButtonLink from '../ui/ButtonLink'
import Card from '../ui/Card'

export default function MessagePage({ title, children }) {
  return <div className="mx-auto max-w-lg"><Card><h1 className="text-2xl font-bold">{title}</h1><p className="mt-4 text-slate-600">{children}</p><div className="mt-6"><ButtonLink to="/">Retour à l’accueil</ButtonLink></div></Card></div>
}
