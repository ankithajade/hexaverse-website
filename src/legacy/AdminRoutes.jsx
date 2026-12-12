import { Routes, Route } from 'react-router-dom';
import LegacyShell from './LegacyShell';
import AdminAuthGate from './admin/AdminAuthGate';
import AdminLayout from './admin/AdminLayout';
import AdminHome from './admin/AdminHome';
import AdminDepartmentPage from './admin/AdminDepartmentPage';
import AdminMegaEventPage from './admin/AdminMegaEventPage';

/** HexaVerse registrations admin console, unchanged, at /ops/console. */
export default function AdminRoutes() {
  return (
    <LegacyShell>
      <Routes>
        <Route element={<AdminAuthGate><AdminLayout /></AdminAuthGate>}>
          <Route index element={<AdminHome />} />
          <Route path="departments/:deptId" element={<AdminDepartmentPage />} />
          <Route path="events/:eventId" element={<AdminMegaEventPage />} />
        </Route>
      </Routes>
    </LegacyShell>
  );
}
