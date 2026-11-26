import { Routes, Route } from 'react-router-dom';
import LoginPage from '../features/auth/components/LoginPage';
import App from '../App';

function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<App />} />
    </Routes>
  );
}

export default AppRouter;
