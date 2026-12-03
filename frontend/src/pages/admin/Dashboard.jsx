import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  LinearProgress,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  ArrowRight,
  BedDouble,
  Building2,
  CalendarCheck,
  CreditCard,
  RefreshCw,
  Users,
} from 'lucide-react';
import api from '../../api/api';

function formatShortDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const BOOKING_BADGE = {
  confirmed: { label: 'Confirmed', bg: '#EAF2FA', color: '#235789' },
  paid: { label: 'Paid', bg: '#EAF7F1', color: '#1E7E5A' },
  completed: { label: 'Completed', bg: '#F2EFE9', color: '#182228' },
  cancelled: { label: 'Cancelled', bg: '#FDECEC', color: '#C0392B' },
};

const QUICK_MODULES = [
  {
    title: 'Hotels Portfolio',
    description: 'Add properties, edit addresses, cities, and descriptions.',
    to: '/admin/hotels',
    icon: Building2,
    cta: 'Manage Hotels',
  },
  {
    title: 'Rooms & Rates',
    description: 'Configure room inventory, nightly rates, capacity, and status.',
    to: '/admin/rooms',
    icon: BedDouble,
    cta: 'Manage Rooms',
  },
  {
    title: 'Reservations Desk',
    description: 'Process checkouts, payments, cancellations, and booking records.',
    to: '/admin/bookings',
    icon: CalendarCheck,
    cta: 'Manage Bookings',
  },
  {
    title: 'User Directory',
    description: 'Manage customer and administrator account access roles.',
    to: '/admin/users',
    icon: Users,
    cta: 'Manage Users',
  },
];

export default function Dashboard() {
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mounted = useRef(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [hotelsRes, roomsRes, bookingsRes, usersRes] = await Promise.all([
        api.get('/hotels'),
        api.get('/rooms'),
        api.get('/bookings'),
        api.get('/auth/users'),
      ]);
      if (!mounted.current) return;
      const h = hotelsRes?.data?.data ?? hotelsRes?.data ?? [];
      const r = roomsRes?.data?.data ?? roomsRes?.data ?? [];
      const b = bookingsRes?.data?.data ?? bookingsRes?.data ?? [];
      const u = usersRes?.data?.data ?? usersRes?.data ?? [];
      setHotels(Array.isArray(h) ? h : []);
      setRooms(Array.isArray(r) ? r : []);
      setBookings(Array.isArray(b) ? b : []);
      setUsers(Array.isArray(u) ? u : []);
    } catch (err) {
      console.error('fetch dashboard stats', err);
      if (mounted.current) {
        setError('Unable to load admin metrics. Please ensure the backend server is reachable.');
        setHotels([]);
        setRooms([]);
        setBookings([]);
        setUsers([]);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    loadDashboard();
    return () => {
      mounted.current = false;
    };
  }, [loadDashboard]);

  const metrics = useMemo(() => {
    const cityCount = new Set(hotels.map((h) => (h.city || '').trim()).filter(Boolean)).size;
    const availRooms = rooms.filter((r) => r.status === 'available').length;
    const occRooms = rooms.filter((r) => r.status === 'occupied').length;
    const maintRooms = rooms.filter((r) => r.status === 'maintenance').length;
    const occupancyPct = rooms.length > 0 ? Math.round((occRooms / rooms.length) * 100) : 0;

    const settledBookings = bookings.filter((b) => b.status === 'paid' || b.status === 'completed');
    const revenue = settledBookings.reduce((sum, b) => sum + (Number(b.total_price) || 0), 0);
    const activeBookings = bookings.filter((b) => b.status === 'confirmed' || b.status === 'paid').length;
    const adminCount = users.filter((u) => u.role === 'admin').length;

    return {
      cityCount,
      availRooms,
      occRooms,
      maintRooms,
      occupancyPct,
      revenue,
      activeBookings,
      adminCount,
    };
  }, [hotels, rooms, bookings, users]);

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort((a, b) => Number(b.id) - Number(a.id))
      .slice(0, 6);
  }, [bookings]);

  return (
    <Box>
      {/* Top Action Strip */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h3" sx={{ fontSize: { xs: '1.75rem', md: '2.25rem' } }}>
            Hospitality Operations Overview
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Live metrics across hotels, rooms, reservations, and registered guest accounts.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<RefreshCw size={15} />}
          onClick={loadDashboard}
          disabled={loading}
        >
          Refresh Metrics
        </Button>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 4, borderRadius: 3 }}
          action={
            <Button color="inherit" size="small" onClick={loadDashboard}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* KPI Cards */}
      {loading ? (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[1, 2, 3, 4].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, xl: 3 }}>
              <Skeleton variant="rounded" height={140} sx={{ borderRadius: 4 }} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[
            {
              label: 'Total Properties',
              value: hotels.length,
              sub: `Across ${metrics.cityCount} ${metrics.cityCount === 1 ? 'city' : 'cities'}`,
              icon: Building2,
              accentBg: 'var(--color-brass-100)',
              accentColor: 'secondary.dark',
            },
            {
              label: 'Room Inventory',
              value: rooms.length,
              sub: `${metrics.availRooms} available · ${metrics.occupancyPct}% occupied`,
              icon: BedDouble,
              accentBg: 'success.light',
              accentColor: 'success.main',
            },
            {
              label: 'Total Bookings',
              value: bookings.length,
              sub: `${metrics.activeBookings} active reservations`,
              icon: CalendarCheck,
              accentBg: 'info.light',
              accentColor: 'info.main',
            },
            {
              label: 'Settled Revenue',
              value: `$${metrics.revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
              sub: `${users.length} users (${metrics.adminCount} admin)`,
              icon: CreditCard,
              accentBg: 'rgba(19, 38, 47, 0.08)',
              accentColor: 'primary.main',
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Grid key={kpi.label} size={{ xs: 12, sm: 6, xl: 3 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {kpi.label}
                      </Typography>
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: 2.5,
                          bgcolor: kpi.accentBg,
                          color: kpi.accentColor,
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <Icon size={18} />
                      </Box>
                    </Box>
                    <Typography variant="h3" className="tabular-nums" sx={{ fontSize: '2rem', mb: 0.75 }}>
                      {kpi.value}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {kpi.sub}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Room Occupancy Health & Recent Bookings */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Inventory Health */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ fontSize: '1.35rem', fontFamily: 'var(--font-display)', mb: 0.5 }}>
                Room Inventory Status
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Real-time distribution across all listed rooms.
              </Typography>

              <Stack spacing={2.25}>
                {[
                  {
                    label: 'Available',
                    count: metrics.availRooms,
                    color: 'success',
                    pct: rooms.length ? (metrics.availRooms / rooms.length) * 100 : 0,
                  },
                  {
                    label: 'Occupied',
                    count: metrics.occRooms,
                    color: 'warning',
                    pct: rooms.length ? (metrics.occRooms / rooms.length) * 100 : 0,
                  },
                  {
                    label: 'Maintenance',
                    count: metrics.maintRooms,
                    color: 'error',
                    pct: rooms.length ? (metrics.maintRooms / rooms.length) * 100 : 0,
                  },
                ].map((item) => (
                  <Box key={item.label}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.label}
                      </Typography>
                      <Typography variant="body2" className="tabular-nums" color="text.secondary">
                        {item.count} ({Math.round(item.pct)}%)
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={item.pct}
                      color={item.color}
                      sx={{ height: 8, borderRadius: 9999, bgcolor: 'var(--color-limestone)' }}
                    />
                  </Box>
                ))}
              </Stack>

              <Button
                component={Link}
                to="/admin/rooms"
                fullWidth
                variant="outlined"
                endIcon={<ArrowRight size={15} />}
                sx={{ mt: 3 }}
              >
                Open Rooms Inventory
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Bookings Preview */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 2 }}>
                <Box>
                  <Typography variant="h5" sx={{ fontSize: '1.35rem', fontFamily: 'var(--font-display)' }}>
                    Recent Reservations
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Latest guest bookings submitted across properties.
                  </Typography>
                </Box>
                <Button component={Link} to="/admin/bookings" size="small" endIcon={<ArrowRight size={15} />}>
                  View All
                </Button>
              </Box>

              {loading ? (
                <Skeleton variant="rounded" height={220} />
              ) : recentBookings.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 5, bgcolor: 'var(--color-limestone)', borderRadius: 3 }}>
                  <CalendarCheck size={32} color="#9A6C39" style={{ margin: '0 auto 8px' }} />
                  <Typography variant="body2" color="text.secondary">
                    No bookings have been placed yet.
                  </Typography>
                </Box>
              ) : (
                <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Guest</TableCell>
                        <TableCell>Hotel / Room</TableCell>
                        <TableCell>Dates</TableCell>
                        <TableCell>Total</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recentBookings.map((b) => {
                        const badge = BOOKING_BADGE[(b.status || '').toLowerCase()] || BOOKING_BADGE.confirmed;
                        return (
                          <TableRow key={b.id} hover>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {b.guest_name}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{b.hotel_name}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                Room {b.room_number}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="caption" className="tabular-nums">
                                {formatShortDate(b.check_in)} → {formatShortDate(b.check_out)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700 }}>
                                ${Number(b.total_price || 0).toFixed(2)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={badge.label}
                                sx={{ bgcolor: badge.bg, color: badge.color, fontWeight: 700, fontSize: '0.72rem' }}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Management Shortcuts */}
      <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', mb: 2 }}>
        Management Modules
      </Typography>
      <Grid container spacing={2.5}>
        {QUICK_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Grid key={mod.title} size={{ xs: 12, sm: 6, xl: 3 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2.5,
                      bgcolor: 'var(--color-brass-100)',
                      color: 'secondary.dark',
                      display: 'grid',
                      placeItems: 'center',
                      mb: 2,
                    }}
                  >
                    <Icon size={20} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.75 }}>
                    {mod.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.6 }}>
                    {mod.description}
                  </Typography>
                  <Button
                    component={Link}
                    to={mod.to}
                    variant="contained"
                    color="primary"
                    endIcon={<ArrowRight size={15} />}
                    sx={{ mt: 'auto' }}
                  >
                    {mod.cta}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
