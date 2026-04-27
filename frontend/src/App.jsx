import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Pointage from './pages/Pointage'
import Historique from './pages/Historique'
import Validation from './pages/Validation'
import Rapports from './pages/Rapports'
import Gestion from './pages/Gestion'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function RoleRoute({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="pointage" element={
          <RoleRoute roles={['employe']}><Pointage /></RoleRoute>
        } />
        <Route path="historique" element={
          <PrivateRoute><Historique /></PrivateRoute>
        } />
        <Route path="validation" element={
          <RoleRoute roles={['responsable', 'admin']}><Validation /></RoleRoute>
        } />
        <Route path="rapports" element={
          <RoleRoute roles={['responsable', 'admin']}><Rapports /></RoleRoute>
        } />
        <Route path="gestion" element={
          <RoleRoute roles={['responsable', 'admin']}><Gestion /></RoleRoute>
        } />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
