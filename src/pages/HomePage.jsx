import ButtonLink from '../components/ui/ButtonLink'

export default function HomePage() {
  return <section className="max-w-2xl py-10"><p className="mb-4 text-sm font-semibold uppercase tracking-widest text-primary">Bienvenue sur ToolShare</p><h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Partageons les outils, simplement.</h1><p className="mt-6 text-lg leading-8 text-slate-600">Une plateforme pensée pour faciliter le partage et la gestion des outils.</p><div className="mt-8"><ButtonLink to="/connexion">Accéder à mon espace</ButtonLink></div></section>
}
