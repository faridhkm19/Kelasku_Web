import { Routes, Route } from 'react-router-dom';
import LoginPage from '../features/auth/components/LoginPage';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardPage from '../features/dashboard/components/DashboardPage';
import KelasPage from '../features/kelas/components/KelasPage';
import TugasMateriPage from '../features/tugas-materi/components/TugasMateriPage';
import KelompokPage from '../features/kelompok/components/KelompokPage';
import KasPage from '../features/kas/components/KasPage';

function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/kelas" element={<KelasPage />} />
        <Route path="/tugas-materi" element={<TugasMateriPage />} />
        <Route path="/kelompok" element={<KelompokPage />} />
        <Route path="/kas" element={<KasPage />} />
      </Route>
    </Routes>
  );
}

export default AppRouter;
