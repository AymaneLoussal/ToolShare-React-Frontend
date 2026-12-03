import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from '../components/common/Header'
import Sidebar from '../components/common/Sidebar'

export default function RoleLayout({ title, path }) {
  const [open, setOpen] = useState(false)
  return <div className="min-h-screen bg-background"><Sidebar title={title} path={path} open={open} onClose={() => setOpen(false)} /><div className="lg:pl-64"><Header title={title} open={open} onOpen={() => setOpen(true)} /><main className="mx-auto max-w-6xl p-4 sm:p-8"><Outlet /></main></div></div>
}
