import { Link } from 'react-router-dom'

export default function ButtonLink({ to, children }) {
  return <Link className="inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700" to={to}>{children}</Link>
}
