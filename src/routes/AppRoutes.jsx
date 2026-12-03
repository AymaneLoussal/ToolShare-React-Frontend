import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import ClientLayout from '../layouts/ClientLayout'
import ManagerLayout from '../layouts/ManagerLayout'
import AdminLayout from '../layouts/AdminLayout'
import HomePage from '../pages/HomePage'
import LoginPage from '../pages/auth/LoginPage'
const ClientPage = lazy(() => import('../pages/client/ClientPage'))
const StoresPage = lazy(() => import('../pages/client/StoresPage'))
const StoreDetailsPage = lazy(() => import('../pages/client/StoreDetailsPage'))
const CataloguePage = lazy(() => import('../pages/client/CataloguePage'))
const MaterialDetailsPage = lazy(() => import('../pages/client/MaterialDetailsPage'))
const ReservationsPage = lazy(() => import('../pages/client/ReservationsPage'))
const ManagerPage = lazy(() => import('../pages/manager/ManagerPage'))
const ManagerMaterialsPage = lazy(() => import('../pages/manager/ManagerMaterialsPage'))
const ManagerReservationsPage = lazy(() => import('../pages/manager/ManagerReservationsPage'))
const ManagerIssuesPage = lazy(() => import('../pages/manager/ManagerIssuesPage'))
const AdminPage = lazy(() => import('../pages/admin/AdminPage'))
const AdminStoresPage = lazy(() => import('../pages/admin/AdminStoresPage'))
const AdminUsersPage = lazy(() => import('../pages/admin/AdminUsersPage'))
const AdminAssignmentsPage = lazy(() => import('../pages/admin/AdminAssignmentsPage'))
const AdminReservationsPage = lazy(() => import('../pages/admin/AdminReservationsPage'))
import ForbiddenPage from '../pages/errors/ForbiddenPage'
import NotFoundPage from '../pages/errors/NotFoundPage'
import ProtectedRoute from './ProtectedRoute'

export default function AppRoutes() {
  return <BrowserRouter><Suspense fallback={<p role="status">Chargement de la page…</p>}><Routes>
    <Route element={<PublicLayout />}><Route index element={<HomePage />} /><Route path="connexion" element={<LoginPage />} /><Route path="403" element={<ForbiddenPage />} /><Route path="*" element={<NotFoundPage />} /></Route>
    <Route element={<ProtectedRoute role="UTILISATEUR" />}><Route path="client" element={<ClientLayout />}><Route index element={<ClientPage />} /><Route path="magasins" element={<StoresPage />} /><Route path="magasins/:id" element={<StoreDetailsPage />} /><Route path="materiels" element={<CataloguePage />} /><Route path="materiels/:id" element={<MaterialDetailsPage />} /><Route path="reservations" element={<ReservationsPage />} /></Route></Route>
    <Route element={<ProtectedRoute role="GESTIONNAIRE" />}><Route path="gestionnaire" element={<ManagerLayout />}><Route index element={<ManagerPage />} /><Route path="materiels" element={<ManagerMaterialsPage />} /><Route path="reservations" element={<ManagerReservationsPage />} /><Route path="retards" element={<ManagerIssuesPage />} /></Route></Route>
    <Route element={<ProtectedRoute role="ADMIN" />}><Route path="administrateur" element={<AdminLayout />}><Route index element={<AdminPage />} /><Route path="magasins" element={<AdminStoresPage />} /><Route path="utilisateurs" element={<AdminUsersPage />} /><Route path="affectations" element={<AdminAssignmentsPage />} /><Route path="reservations" element={<AdminReservationsPage />} /></Route></Route>
  </Routes></Suspense></BrowserRouter>
}
