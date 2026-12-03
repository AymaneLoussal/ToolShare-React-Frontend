import { BrowserRouter, Route, Routes } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import ClientLayout from '../layouts/ClientLayout'
import ManagerLayout from '../layouts/ManagerLayout'
import AdminLayout from '../layouts/AdminLayout'
import HomePage from '../pages/HomePage'
import LoginPage from '../pages/auth/LoginPage'
import ClientPage from '../pages/client/ClientPage'
import StoresPage from '../pages/client/StoresPage'
import StoreDetailsPage from '../pages/client/StoreDetailsPage'
import CataloguePage from '../pages/client/CataloguePage'
import MaterialDetailsPage from '../pages/client/MaterialDetailsPage'
import ReservationsPage from '../pages/client/ReservationsPage'
import ManagerPage from '../pages/manager/ManagerPage'
import ManagerMaterialsPage from '../pages/manager/ManagerMaterialsPage'
import ManagerReservationsPage from '../pages/manager/ManagerReservationsPage'
import ManagerIssuesPage from '../pages/manager/ManagerIssuesPage'
import AdminPage from '../pages/admin/AdminPage'
import AdminStoresPage from '../pages/admin/AdminStoresPage'
import AdminUsersPage from '../pages/admin/AdminUsersPage'
import AdminAssignmentsPage from '../pages/admin/AdminAssignmentsPage'
import AdminReservationsPage from '../pages/admin/AdminReservationsPage'
import ForbiddenPage from '../pages/errors/ForbiddenPage'
import NotFoundPage from '../pages/errors/NotFoundPage'
import ProtectedRoute from './ProtectedRoute'

export default function AppRoutes() {
  return <BrowserRouter><Routes>
    <Route element={<PublicLayout />}><Route index element={<HomePage />} /><Route path="connexion" element={<LoginPage />} /><Route path="403" element={<ForbiddenPage />} /><Route path="*" element={<NotFoundPage />} /></Route>
    <Route element={<ProtectedRoute role="UTILISATEUR" />}><Route path="client" element={<ClientLayout />}><Route index element={<ClientPage />} /><Route path="magasins" element={<StoresPage />} /><Route path="magasins/:id" element={<StoreDetailsPage />} /><Route path="materiels" element={<CataloguePage />} /><Route path="materiels/:id" element={<MaterialDetailsPage />} /><Route path="reservations" element={<ReservationsPage />} /></Route></Route>
    <Route element={<ProtectedRoute role="GESTIONNAIRE" />}><Route path="gestionnaire" element={<ManagerLayout />}><Route index element={<ManagerPage />} /><Route path="materiels" element={<ManagerMaterialsPage />} /><Route path="reservations" element={<ManagerReservationsPage />} /><Route path="retards" element={<ManagerIssuesPage />} /></Route></Route>
    <Route element={<ProtectedRoute role="ADMIN" />}><Route path="administrateur" element={<AdminLayout />}><Route index element={<AdminPage />} /><Route path="magasins" element={<AdminStoresPage />} /><Route path="utilisateurs" element={<AdminUsersPage />} /><Route path="affectations" element={<AdminAssignmentsPage />} /><Route path="reservations" element={<AdminReservationsPage />} /></Route></Route>
  </Routes></BrowserRouter>
}
