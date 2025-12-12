import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Reservations from './pages/Reservations';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import Checkout from './pages/Checkout';
import WorkWithUs from './pages/WorkWithUs';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { DeliveryProvider } from './contexts/DeliveryContext';
import ProtectedRoute from './components/ProtectedRoute';
import MenuAdmin from './pages/admin/MenuAdmin';
import ReservationsAdmin from './pages/admin/ReservationsAdmin';
import AdminSettingsPage from './pages/admin/Settings';
import AdminLogs from './pages/admin/Logs';
import AdminLayout from './components/admin/AdminLayout';
import MainLayout from './components/layouts/MainLayout';
import DriverApp from './deli-integration/DriverApp';
import DriverOrderPage from './deli-integration/pages/DriverOrderPage';
import ClientTracking from './deli-integration/pages/ClientTracking';
import ReservationForm from './pages/ReservationForm';
import { ClientAuthProvider } from './contexts/ClientAuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/auth/Profile';

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ClientAuthProvider>
          <DeliveryProvider>
          <Router>
            <div className="min-h-screen bg-neutral-50">
              <Routes>
                {/* Public Routes with Main Layout */}
                <Route element={<MainLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/menu" element={<Menu />} />
                  <Route path="/reservations" element={<Reservations />} />
                  <Route path="/reservation-form" element={<ReservationForm />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/work-with-us" element={<WorkWithUs />} />
                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route path="/tracking" element={<ClientTracking />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/profile" element={<Profile />} />
                </Route>
                
                {/* Admin Routes */}
                <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="menu" element={<MenuAdmin />} />
                  <Route path="reservations" element={<ReservationsAdmin />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route path="logs" element={<AdminLogs />} />
                </Route>
                
                {/* Delivery App Routes */}
                <Route path="/driver" element={<DriverApp />} />
                <Route path="/driver/order/:orderId" element={<DriverOrderPage />} />
              </Routes>
            </div>
          </Router>
          </DeliveryProvider>
        </ClientAuthProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
