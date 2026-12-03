import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';

// Admin Pages
import Dashboard from './pages/admin/Dashboard';
import Hotels from './pages/admin/Hotels';
import Rooms from './pages/admin/Rooms';
import Bookings from './pages/admin/Bookings';
import Users from './pages/admin/Users';

// Customer Pages
import Home from './pages/customer/Home';
import HotelListing from './pages/customer/HotelListing';
import HotelDetails from './pages/customer/HotelDetails';
import Booking from './pages/customer/Booking';
import MyBookings from './pages/customer/MyBookings';
import Profile from './pages/customer/Profile';

// Auth
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/admin/AdminLogin';

function AppRoutesShell() {
  const location = useLocation();
  const isAdminWorkspace =
    location.pathname === '/admin' ||
    (location.pathname.startsWith('/admin/') && location.pathname !== '/admin/login');

  return (
    <>
      {!isAdminWorkspace && <Navbar />}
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
