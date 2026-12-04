import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));

// Admin Pages
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Hotels = lazy(() => import('./pages/admin/Hotels'));
const Rooms = lazy(() => import('./pages/admin/Rooms'));
const Bookings = lazy(() => import('./pages/admin/Bookings'));
const Users = lazy(() => import('./pages/admin/Users'));

// Customer Pages
const Home = lazy(() => import('./pages/customer/Home'));
const HotelListing = lazy(() => import('./pages/customer/HotelListing'));
const HotelDetails = lazy(() => import('./pages/customer/HotelDetails'));
const Booking = lazy(() => import('./pages/customer/Booking'));
const MyBookings = lazy(() => import('./pages/customer/MyBookings'));
const Profile = lazy(() => import('./pages/customer/Profile'));

// Auth
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  return null;
}

function RouteFallback() {
  return (
    <Box
      sx={{
        flex: 1,
        minHeight: '55vh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'background.default',
      }}
    >
      <CircularProgress size={36} color="secondary" />
    </Box>
  );
}

function AppRoutesShell() {
  const location = useLocation();
  const isAdminWorkspace =
    location.pathname === '/admin' ||
    (location.pathname.startsWith('/admin/') && location.pathname !== '/admin/login');

  return (
    <>
      <ScrollToTop />
      {!isAdminWorkspace && <Navbar />}
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/" element={<Home />} />
          <Route path="/hotels" element={<HotelListing />} />
          <Route path="/hotel/:id" element={<HotelDetails />} />

          {/* Protected Customer */}
          <Route
            path="/booking/:roomId"
            element={
              <ProtectedRoute>
                <Booking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Workspace */}
          <Route
            element={
              <ProtectedRoute role="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/hotels" element={<Hotels />} />
            <Route path="/admin/rooms" element={<Rooms />} />
            <Route path="/admin/bookings" element={<Bookings />} />
            <Route path="/admin/users" element={<Users />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Suspense>
      {!isAdminWorkspace && <Footer />}
    </>
  );
}

function App() {
  return (
    <Router>
      <AppRoutesShell />
    </Router>
  );
}

export default App;
